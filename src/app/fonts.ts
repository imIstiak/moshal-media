import { Hind_Siliguri, Inter, Playfair_Display, Source_Serif_4 } from "next/font/google";

// "latin-ext" has the Ş in the site name.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "latin-ext"], style: ["normal", "italic"] });
const sourceSerif = Source_Serif_4({ variable: "--font-source", subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

// Not preloaded, so English pages only fetch what the language link needs.
const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

export const fonts = [playfair, sourceSerif, inter, hindSiliguri].map(({ variable }) => variable).join(" ");
