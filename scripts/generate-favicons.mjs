import fs from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SVG_PATH = path.join(PUBLIC_DIR, 'favicon.svg');

function renderSvgToPngBuffer(svgString, size) {
  const resvg = new Resvg(svgString, {
    fitTo: {
      mode: 'width',
      value: size,
    },
  });
  return Buffer.from(resvg.render().asPng());
}

/**
 * Encodes one or more square RGBA PNG buffers into a multi-resolution
 * 32-bit BGRA BMP-DIB .ico file (universally compatible with Bing, Google,
 * Windows, and all browsers).
 */
async function buildIcoFromPngBuffers(entries) {
  const count = entries.length;
  const headerSize = 6 + count * 16;
  const dirEntries = [];
  const imagePayloads = [];
  let offset = headerSize;

  for (const { size, pngBuffer } of entries) {
    const { data, info } = await sharp(pngBuffer)
      .ensureAlpha()
      .resize(size, size, { fit: 'contain' })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const width = info.width;
    const height = info.height;
    const xorSize = width * height * 4;
    const andRowBytes = Math.ceil(width / 32) * 4;
    const andSize = andRowBytes * height;
    const bmpHeaderSize = 40;
    const totalImageSize = bmpHeaderSize + xorSize + andSize;

    const payload = Buffer.alloc(totalImageSize);

    // BITMAPINFOHEADER (40 bytes)
    payload.writeUInt32LE(bmpHeaderSize, 0);
    payload.writeInt32LE(width, 4);
    payload.writeInt32LE(height * 2, 8); // XOR + AND height
    payload.writeUInt16LE(1, 12); // biPlanes
    payload.writeUInt16LE(32, 14); // biBitCount (BGRA)
    payload.writeUInt32LE(0, 16); // biCompression = BI_RGB
    payload.writeUInt32LE(xorSize + andSize, 20); // biSizeImage

    // XOR mask: bottom-up BGRA
    let xorOffset = bmpHeaderSize;
    for (let y = height - 1; y >= 0; y -= 1) {
      for (let x = 0; x < width; x += 1) {
        const srcIdx = (y * width + x) * 4;
        payload[xorOffset] = data[srcIdx + 2]; // B
        payload[xorOffset + 1] = data[srcIdx + 1]; // G
        payload[xorOffset + 2] = data[srcIdx]; // R
        payload[xorOffset + 3] = data[srcIdx + 3]; // A
        xorOffset += 4;
      }
    }

    // AND mask: bottom-up 1-bit transparency mask (1 = transparent)
    const andBase = bmpHeaderSize + xorSize;
    for (let y = height - 1; y >= 0; y -= 1) {
      const destRow = height - 1 - y;
      for (let x = 0; x < width; x += 1) {
        const alpha = data[(y * width + x) * 4 + 3];
        if (alpha === 0) {
          const byteIndex = andBase + destRow * andRowBytes + (x >> 3);
          payload[byteIndex] |= 0x80 >> (x & 7);
        }
      }
    }

    const dirEntry = Buffer.alloc(16);
    dirEntry.writeUInt8(width >= 256 ? 0 : width, 0);
    dirEntry.writeUInt8(height >= 256 ? 0 : height, 1);
    dirEntry.writeUInt8(0, 2); // color palette count
    dirEntry.writeUInt8(0, 3); // reserved
    dirEntry.writeUInt16LE(1, 4); // color planes
    dirEntry.writeUInt16LE(32, 6); // bits per pixel
    dirEntry.writeUInt32LE(totalImageSize, 8);
    dirEntry.writeUInt32LE(offset, 12);

    dirEntries.push(dirEntry);
    imagePayloads.push(payload);
    offset += totalImageSize;
  }

  const iconDir = Buffer.alloc(6);
  iconDir.writeUInt16LE(0, 0); // reserved
  iconDir.writeUInt16LE(1, 2); // type = 1 (ICO)
  iconDir.writeUInt16LE(count, 4);

  return Buffer.concat([iconDir, ...dirEntries, ...imagePayloads]);
}

async function main() {
  const svgString = fs.readFileSync(SVG_PATH, 'utf8');

  const png16 = renderSvgToPngBuffer(svgString, 16);
  const png32 = renderSvgToPngBuffer(svgString, 32);
  const png48 = renderSvgToPngBuffer(svgString, 48);
  const png96 = renderSvgToPngBuffer(svgString, 96);

  // Optimize transparent PNG favicons
  const optimized48 = await sharp(png48).png({ compressionLevel: 9 }).toBuffer();
  const optimized96 = await sharp(png96).png({ compressionLevel: 9 }).toBuffer();

  // Apple touch icon: 180x180 with opaque dark brand background so iOS squircle mask has no dark fringes
  const applePngRaw = renderSvgToPngBuffer(svgString, 180);
  const appleTouchIcon = await sharp(applePngRaw)
    .flatten({ background: '#0b111f' })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const icoBuffer = await buildIcoFromPngBuffers([
    { size: 16, pngBuffer: png16 },
    { size: 32, pngBuffer: png32 },
    { size: 48, pngBuffer: png48 },
  ]);

  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuffer);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-48x48.png'), optimized48);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon-96x96.png'), optimized96);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'apple-touch-icon.png'), appleTouchIcon);

  console.log('Favicons generados en public/:');
  for (const name of [
    'favicon.ico',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'apple-touch-icon.png',
  ]) {
    const stat = fs.statSync(path.join(PUBLIC_DIR, name));
    console.log(`  - ${name} (${stat.size} bytes)`);
  }
}

main().catch((error) => {
  console.error('[ERROR] generate-favicons:', error);
  process.exit(1);
});
