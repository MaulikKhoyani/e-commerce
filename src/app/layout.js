import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" });

export const metadata = {
  title: "Aura Fashion | Premium Women's Ethnic & Modern Wear",
  description: "Discover the best price and highest quality women's dresses, sarees, and more at Aura Fashion. Top-rated fashion for the modern woman.",
  keywords: ["women's wear", "ethnic wear", "fashion store", "best price dresses", "quality fashion"],
  metadataBase: new URL("https://aura-fashion.vercel.app"),
  openGraph: {
    title: "Aura Fashion | Premium Women's Wear",
    description: "Shop the latest in women's fashion with top quality and best prices.",
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable}`}>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
