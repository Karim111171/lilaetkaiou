import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "./context/CartContext";
import Footer from "../components/Footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://lilaetkaiou.com";
const title = "Lila & Kaiou";
const description = "La pâte à modeler naturelle de Lila & Kaiou";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  icons: {
    icon: "/lila_kaiou.png",        // pour favicon standard
    shortcut: "/poupeekaiou.png",    // pour raccourci
    apple: "/poupeekaiou.png",       // pour iOS (optionnel)
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: title,
    images: [{ url: "/lila_kaiou.png", width: 1024, height: 1024 }],
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/lila_kaiou.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <CartProvider>
          <main className="main-content">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}