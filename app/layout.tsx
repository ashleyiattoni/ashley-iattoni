import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/footer";
import { MotionProvider } from "@/components/site/motion-provider";
import { site } from "@/content/site";
import "./globals.css";

const alteraSans = localFont({
  variable: "--font-altera-sans",
  display: "swap",
  src: [
    { path: "./fonts/PPAlteraSans-Thin.woff2", weight: "200", style: "normal" },
    { path: "./fonts/PPAlteraSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/PPAlteraSans-Extrabold.woff2", weight: "800", style: "normal" },
  ],
});
const alteraSerif = localFont({
  variable: "--font-altera-serif",
  display: "swap",
  src: [
    { path: "./fonts/PPAlteraSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/PPAlteraSerif-Extrabold.woff2", weight: "800", style: "normal" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name }],
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description, locale: "en_US" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#fafafa",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${alteraSans.variable} ${alteraSerif.variable} antialiased`}>
      <body className="flex min-h-svh flex-col bg-bg text-fg">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-fg focus:px-3 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Nav />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
