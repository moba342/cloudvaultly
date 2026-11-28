import fs from "node:fs";
import sharp from "sharp";

for (const name of ["header", "footer", "wordmark"]) {
  await sharp(`public/assets/branding/cloudvaultly-${name}.svg`)
    .resize({ width: 1200 })
    .png()
    .toFile(`public/assets/branding/cloudvaultly-${name}.png`);
}
await sharp("public/assets/branding/cloudvaultly-compact.svg")
  .resize(512, 512)
  .png()
  .toFile("public/assets/branding/cloudvaultly-compact.png");
const source = "public/assets/icons/cloudvaultly-icon.svg";
for (const size of [16, 32, 48, 180, 192, 512])
  await sharp(source)
    .resize(size, size)
    .png()
    .toFile(`public/assets/icons/cloudvaultly-icon-${size}.png`);
const images = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    data: await sharp(source).resize(size, size).png().toBuffer(),
  })),
);
const header = Buffer.alloc(6 + images.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
images.forEach(({ size, data }, i) => {
  const entry = 6 + i * 16;
  header[entry] = size;
  header[entry + 1] = size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(data.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += data.length;
});
fs.writeFileSync(
  "public/assets/icons/favicon.ico",
  Buffer.concat([header, ...images.map((i) => i.data)]),
);
fs.copyFileSync("public/assets/icons/favicon.ico", "public/favicon.ico");
await sharp("docs/branding/concepts.svg")
  .png()
  .toFile("docs/branding/concepts.png");
console.log(
  "Transparent PNGs, multi-resolution favicon, and review board exported.",
);
