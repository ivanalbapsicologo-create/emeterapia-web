/* eslint-disable no-console */
/**
 * Separa `public/logo-full.png` en dos PNGs por color:
 *   - public/logo-turquoise.png  (solo los píxeles verde-turquesa)
 *   - public/logo-lilac.png      (solo los píxeles lila-magenta)
 *
 * Esto permite animar el logo en dos fases (primero verde, luego lila)
 * sin redibujar el logo en SVG. Mantenemos el original intacto.
 *
 * Uso:
 *   pnpm tsx scripts/split-logo-colors.ts
 */

import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const inputPath = path.resolve(__dirname, '..', 'public', 'logo-full.png');
const outTurquoise = path.resolve(__dirname, '..', 'public', 'logo-turquoise.png');
const outLilac = path.resolve(__dirname, '..', 'public', 'logo-lilac.png');

interface Channel {
  r: number;
  g: number;
  b: number;
  a: number;
}

function isWhitishOrTransparent(p: Channel): boolean {
  // Píxeles muy claros o ya transparentes → fuera de ambas capas.
  if (p.a < 30) return true;
  if (p.r > 230 && p.g > 230 && p.b > 230) return true;
  return false;
}

function isTurquoise(p: Channel): boolean {
  // Turquesa del logo: G alto, B alto, R bajo. Tonos cyan/teal.
  // Discriminante: green-blue dominan claramente sobre red.
  return p.g > p.r + 20 && p.b > p.r + 10 && p.g > 80;
}

function isLilac(p: Channel): boolean {
  // Lila/magenta del logo: R alto, B alto, G bajo. Tonos púrpura/rosa.
  // Discriminante: red-blue dominan claramente sobre green.
  return p.r > p.g + 20 && p.b > p.g + 10 && p.r > 100;
}

async function run() {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  if (channels !== 4) throw new Error(`expected RGBA (4 channels), got ${channels}`);

  const turquoiseBuf = Buffer.alloc(width * height * 4);
  const lilacBuf = Buffer.alloc(width * height * 4);

  const counts = { white: 0, turquoise: 0, lilac: 0, other: 0 };

  for (let i = 0; i < data.length; i += 4) {
    const p: Channel = {
      r: data[i] ?? 0,
      g: data[i + 1] ?? 0,
      b: data[i + 2] ?? 0,
      a: data[i + 3] ?? 0,
    };

    if (isWhitishOrTransparent(p)) {
      // Ambos canales: transparente
      counts.white += 1;
      continue;
    }

    if (isTurquoise(p)) {
      counts.turquoise += 1;
      turquoiseBuf[i] = p.r;
      turquoiseBuf[i + 1] = p.g;
      turquoiseBuf[i + 2] = p.b;
      turquoiseBuf[i + 3] = p.a;
    } else if (isLilac(p)) {
      counts.lilac += 1;
      lilacBuf[i] = p.r;
      lilacBuf[i + 1] = p.g;
      lilacBuf[i + 2] = p.b;
      lilacBuf[i + 3] = p.a;
    } else {
      // Píxeles ambiguos: los repartimos por proximidad al canal dominante.
      counts.other += 1;
      const greenness = p.g + p.b - p.r;
      const lilacness = p.r + p.b - p.g;
      if (greenness > lilacness) {
        turquoiseBuf[i] = p.r;
        turquoiseBuf[i + 1] = p.g;
        turquoiseBuf[i + 2] = p.b;
        turquoiseBuf[i + 3] = p.a;
      } else {
        lilacBuf[i] = p.r;
        lilacBuf[i + 1] = p.g;
        lilacBuf[i + 2] = p.b;
        lilacBuf[i + 3] = p.a;
      }
    }
  }

  await sharp(turquoiseBuf, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(outTurquoise);
  await sharp(lilacBuf, { raw: { width, height, channels: 4 } })
    .png()
    .toFile(outLilac);

  console.log(
    `Pixels: white=${counts.white}, turquoise=${counts.turquoise}, lilac=${counts.lilac}, other=${counts.other}`,
  );
  console.log(`✓ ${path.relative(process.cwd(), outTurquoise)}`);
  console.log(`✓ ${path.relative(process.cwd(), outLilac)}`);
}

run().catch((err: unknown) => {
  console.error('✖ split failed:');
  console.error(err);
  process.exit(1);
});
