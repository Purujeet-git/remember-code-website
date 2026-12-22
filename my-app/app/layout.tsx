import type { Metadata } from "next";
import { Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import { CustomCursor } from "@/components/CustomCursor";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const SITE_URL = "https://remember-code-website.vercel.app";
const TITLE = "Remember Code — Local Memory Engine & MCP Server";
const DESCRIPTION =
  "Local-first procedural memory CLI and MCP server in Rust. Recall playbooks in ~7 ms with sqlite-vec and cut billed AI coding tokens by 94.5%.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s — Remember Code",
  },
  description: DESCRIPTION,
  keywords: [
    "remember-code",
    "MCP server",
    "Model Context Protocol",
    "AI coding agent memory",
    "sqlite-vec",
    "fastembed",
    "Claude Code memory",
    "Cursor MCP",
    "reduce LLM API cost",
    "Rust CLI",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "remember-code",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "remember-code",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Windows, macOS, Linux",
  softwareVersion: "0.2.2",
  license: "https://opensource.org/licenses/MIT",
  description: DESCRIPTION,
  url: SITE_URL,
  codeRepository: "https://github.com/Purujeet-git/Remember-Code",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('rc-theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${ibmPlexMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <CustomCursor />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 btn-primary"
        >
          skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
