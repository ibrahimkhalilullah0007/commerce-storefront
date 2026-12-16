import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles.css";

export const metadata: Metadata = {
  title: "Commerce Storefront by Ibrahim Khalil Ullah",
  description:
    "A sample online shop with clear taka prices, a saved cart and wishlist, and payment on delivery at checkout. No real payment is taken.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
