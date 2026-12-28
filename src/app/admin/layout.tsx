import type { Metadata } from "next";
import { fonts } from "../fonts";
import "../globals.css";

export const metadata: Metadata = { title: { default: "MOŞAAL admin", template: "%s | MOŞAAL admin" }, robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${fonts} antialiased`}>
      {/* "!" because globals.css gives every body the newspaper look. No grays in here: small text is brown. */}
      <body className="min-h-dvh bg-amber-50! bg-none! font-sans! [--muted:#7a5a1c]">{children}</body>
    </html>
  );
}
