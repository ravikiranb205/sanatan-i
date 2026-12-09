import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const svg = resolve(root, "public/logo.svg");
const out = resolve(root, "public/icons");
await mkdir(out, { recursive: true });

const sizes = [
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
];

for (const [name, size] of sizes) {
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png()
    .toFile(resolve(out, name));
  console.log(name, size);
}

const inner = await sharp(svg, { density: 384 }).resize(400, 400).png().toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: "#6E1D2C" },
})
  .composite([{ input: inner, gravity: "centre" }])
  .png()
  .toFile(resolve(out, "icon-512-maskable.png"));

const inner192 = await sharp(svg, { density: 384 }).resize(150, 150).png().toBuffer();
await sharp({
  create: { width: 192, height: 192, channels: 4, background: "#6E1D2C" },
})
  .composite([{ input: inner192, gravity: "centre" }])
  .png()
  .toFile(resolve(out, "icon-192-maskable.png"));

console.log("maskable icons ready");
