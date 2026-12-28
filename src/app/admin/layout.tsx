import type { Metadata } from "next";
import { fonts } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { title: { default: "MOŞAAL admin", template: "%s | MOŞAAL admin" }, robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${fonts} antialiased`}>
      {/* "!" because globals.css gives every body the newspaper look. */}
      <body className="min-h-dvh bg-[#f4f3ef]! bg-none! font-sans!">{children}</body>
    </html>
  );
}
