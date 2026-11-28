import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

// Reuse the existing QazaqTrip wheel/sun mark, not a new brand.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#1e4839"/>
<g transform="translate(76 76) scale(9)">
<circle cx="20" cy="20" r="18" fill="#1e4839"/>
<circle cx="20" cy="20" r="11" fill="none" stroke="#d5a454" stroke-width="2"/>
<path d="M9 20h22M20 9v22M12.2 12.2l15.6 15.6M27.8 12.2 12.2 27.8" stroke="#d5a454" stroke-width="1.6"/>
<circle cx="20" cy="20" r="4" fill="#1e4839" stroke="#d5a454" stroke-width="2"/>
</g></svg>`;
const dir = new URL("../public/icons/", import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL("app-icon.svg", dir), svg);
for (const [file, size] of [
  ["icon-192.png", 192], ["icon-512.png", 512],
  ["icon-maskable-512.png", 512], ["apple-touch-icon.png", 180],
]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(new URL(file, dir).pathname);
}
// Portrait launch screens for common iPhone displays. Other displays use the
// browser/OS launch behavior; these are decoration, never a cached user screen.
for (const [width, height] of [
  [750, 1334], [1125, 2436], [1170, 2532], [1179, 2556],
  [1290, 2796], [1206, 2622], [1320, 2868],
]) {
  const logo = await sharp(Buffer.from(svg)).resize(300, 300).png().toBuffer();
  await sharp({ create: { width, height, channels: 4, background: "#1e4839" } })
    .composite([{ input: logo, gravity: "centre" }]).png()
    .toFile(new URL(`launch-${width}x${height}.png`, dir).pathname);
}
