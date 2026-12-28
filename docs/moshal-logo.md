# MOŞAAL logo

The four PNGs in `public/brand` have transparent backgrounds. Use the black lettering and rays on a light surface.

| File              | Use              | Size in pixels |
| ----------------- | ---------------- | -------------- |
| `moshal-en.png`   | English masthead | 2888 × 580     |
| `moshal-bn.png`   | Bangla masthead  | 1829 × 580     |
| `moshal-logo.png` | Torch with rays  | 1536 × 1536    |
| `torch.png`       | Torch alone      | 1024 × 1536    |

On the site, `src/components/shared/TorchMark.tsx` combines the torch with rays that inherit the text color. This keeps them visible on both the cream masthead and the dark footer. `torchFlame.ts` in the same folder animates the flame in `torch.png` and adds the smoke; `SPEED` sets how fast it burns. The header sets the name in Playfair Display for English and Hind Siliguri for Bangla.

The browser icon in `src/app/favicon.ico` uses fewer, thicker rays at 16, 32 and 48 pixels. The home screen icon in `src/app/apple-icon.png` uses the full emblem at 180 × 180 pixels.

## Background removal

The built-in imagegen tool used the supplied photograph and this prompt.

> Remove the entire dark background and surrounding haze from the supplied photograph. Isolate only this exact burning torch on real transparency. Preserve the twisting orange and gold flame, its fine translucent edges, bright core, charred wood and visible length of handle. Keep the original photographic detail and silhouette, with a clean edge on cream or black. No black fringe, added elements or text.
