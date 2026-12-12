const esbuild = require("esbuild"),
  fs = require("fs"),
  path = require("path");
process.chdir(__dirname);
const modules = path.resolve("node_modules");
let result = esbuild.buildSync({
  nodePaths: [modules],
  entryPoints: ["preview.jsx"],
  bundle: true,
  write: false,
  format: "iife",
  jsx: "automatic",
  alias: { "next/link": path.resolve("Link.jsx"), "@": path.resolve("../src") },
  loader: { ".css": "empty" },
  metafile: true,
  legalComments: "inline",
  minify: true,
  target: "es2020",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_ACADEMY_PREVIEW": '"true"',
    "process.env.NEXT_PUBLIC_PYODIDE_URL": '""',
  },
});
const css = (
  fs.readFileSync("../src/components/academy/academy.css", "utf8") + fs.readFileSync("preview.css", "utf8")
).replaceAll("url('/academy/", "url('public/academy/");
const sample = fs.readFileSync("../public/academy/signal-processing/ironbci-8ch-sample.csv", "utf8");
let code = result.outputFiles[0].text.replace(
  /(["'`])\/academy\/(atlas\/|signal-processing\/(?:ironbci-8ch-sample|chapter-0-lecture|Chapter_0-Visualisation|(?=\$))|body-signals\/)/g,
  "$1public/academy/$2",
);
code = code.replace(/<\/script/gi, "<\\/script");
const embeddedCss = css.replaceAll('url("/academy/', 'url("public/academy/');
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PiEEG Academy</title><style>' +
  embeddedCss +
  '</style></head><body><div id="root"></div><script>const net=window.fetch.bind(window);window.fetch=(u,o)=>u==="public/academy/signal-processing/ironbci-8ch-sample.csv"?Promise.resolve(new Response(' +
  JSON.stringify(sample).replaceAll("<", "\\u003c") +
  ")):net(u,o);</script><script>" +
  code +
  "</script></body></html>";
fs.writeFileSync("../START.html", html);
const included = new Set(
  Object.keys(result.metafile.inputs)
    .filter((p) => p.startsWith("node_modules/"))
    .map((p) => p.split("/")[1]),
);
let attribution = [];
for (const lib of included) {
  const dir = path.resolve(modules, lib);
  const lic = fs.readdirSync(dir).find((s) => /^licen[cs]e(\.|$)/i.test(s));
  if (lic) attribution.push(lib + "\n" + fs.readFileSync(dir + "/" + lic, "utf8"));
}
fs.writeFileSync("../Preview-Licenses.txt", attribution.join("\n\n"));
