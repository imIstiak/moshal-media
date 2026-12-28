import type { Metadata } from "next";
import { fonts } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { title: "MOŞAL admin", robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${fonts} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
