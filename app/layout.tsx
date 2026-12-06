import type { Metadata, Viewport } from "next";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/noto-nastaliq-urdu/400.css";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  metadataBase: new URL("https://divascura.vercel.app"),
  openGraph: { type: "website", siteName: "DiVascura", url: "/", images: [{ url: "/og.png", width: 1200, height: 627, alt: "DiVascura: diabetes + hypertension, one connected record" }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: "DiVascura · Connected diabetes & hypertension care (concept MVP)",
  description: "One shared record, two care modules (diabetes, heart & hypertension), three portals and a safety-first AI agent. Concept MVP with simulated data.",
};

export const viewport: Viewport = { themeColor: "#F3EFE4" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        <StoreProvider>
          <Nav />
          <main className="mx-auto max-w-7xl px-4 pb-28 pt-8 sm:px-6 md:pb-16">{children}</main>
          <footer className="no-print mx-auto max-w-7xl px-4 pb-24 text-sm text-stone sm:px-6 md:pb-10">
            <div className="border-t border-line pt-5">DiVascura is a concept MVP by Uzair Ahmad (Pharm.D candidate, FUUAST) for HealthaCon 2026. Simulated data only. Not a medical device and not for clinical use. No affiliation or endorsement is implied.</div>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
