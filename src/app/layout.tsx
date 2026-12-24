import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "@/components/ThemeProvider";
import { KickstarterTopBar } from "@/components/KickstarterTopBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ChatAgent } from "@/components/ChatAgent";
import HeroOctopusCard from "@/components/HeroOctopusCard";
import MetaPixel from "@/components/MetaPixel";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Tech / futuristic display face used for the header wordmark & nav
const spaceGrotesk = Space_Grotesk({
  variable: "--font-tech",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pieeg.com"),
  title: "PiEEG — Low-Cost Brain-Computer Interface Hardware for Research",
  description:
    "PiEEG offers affordable, research-grade BCI hardware for EEG, EMG, ECG, and EOG. High-quality biosignal acquisition on Raspberry Pi, Arduino, STM32, and more. For research purposes only.",
  openGraph: {
    title: "PiEEG — Low-Cost Brain-Computer Interface Hardware for Research",
    description: "High-quality, research-grade BCI hardware. Easy setup. For researchers and engineers.",
    siteName: "PiEEG",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} light`}
      style={{ colorScheme: "light" }}
      suppressHydrationWarning
    >
      <head>
        <Script id="theme-script" strategy="afterInteractive">
          {`(function(){try{var p=window.location&&window.location.pathname?window.location.pathname.replace(/\\/+$/,''):'';var t=p==='/store'?'light':localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='light';}var e=document.documentElement;e.classList.remove('light','dark');e.classList.add(t);e.style.colorScheme=t;}catch(_){}})();`}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-6E5NEF184J"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-6E5NEF184J');
            gtag('config', 'G-R2MG7QJ28E');
            gtag('config', 'AW-18467963184');

            if (!window.__pieegElecrowConversion) {
              window.__pieegElecrowConversion = true;
              document.addEventListener('click', function (event) {
                var node = event.target;
                if (!node || !node.closest) return;
                var link = node.closest('a[href*="elecrow.com"]');
                if (!link) return;
                var href = link.href;
                var newTab = link.target === '_blank' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1;
                var payload = {
                  send_to: 'AW-18467963184/NK-nCKfm5oIdELCCm-ZE',
                  transport_type: 'beacon'
                };
                if (newTab) {
                  gtag('event', 'conversion', payload);
                  return;
                }
                event.preventDefault();
                var done = false;
                var go = function () {
                  if (done) return;
                  done = true;
                  window.location.href = href;
                };
                gtag('event', 'conversion', Object.assign({ event_callback: go }, payload));
                setTimeout(go, 1000);
              });
            }

            if (!window.__pieegKickstarterConversion) {
              window.__pieegKickstarterConversion = true;
              document.addEventListener('click', function (event) {
                var node = event.target;
                if (!node || !node.closest) return;
                var link = node.closest('a[href*="kickstarter.com"]');
                if (!link) return;
                gtag('event', 'kickstarter_click', {
                  event_category: 'outbound',
                  event_label: link.href,
                  transport_type: 'beacon'
                });
              });
            }
          `}
        </Script>
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
          `}
        </Script>
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <MetaPixel />
        <ThemeProvider>
          <KickstarterTopBar />
          <Navbar />
          {children}
          <Footer />
          <ChatAgent />
          <HeroOctopusCard />
        </ThemeProvider>
      </body>
    </html>
  );
}
