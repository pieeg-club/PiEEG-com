export default function Link({ href, children, ...props }) {
  const [page, search] = href.split("?");
  const resolved =
    page === "/tutorials"
      ? "https://pieeg.com/tutorials"
      : page.startsWith("/academy")
        ? "?page=" + page.slice(9) + (search ? "&" + search : "")
        : href;
  return (
    <a href={resolved} {...props}>
      {children}
    </a>
  );
}
