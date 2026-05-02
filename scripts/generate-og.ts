/* eslint-disable no-console */
/**
 * Genera imágenes Open Graph (1200x630 PNG) para cada categoría de página.
 * Construye un SVG en memoria, lo renderiza a PNG con `sharp` y lo escribe
 * en `public/og/`. Idempotente: cada ejecución sobrescribe los .png existentes.
 *
 * Uso:
 *   pnpm og:generate
 *
 * Ejecutar manualmente cuando cambien la paleta o el copy de las OG.
 * NO se ejecuta en cada build: el output (`public/og/*.png`) está commiteado.
 */

import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '..', 'public', 'og');

interface OgVariant {
  name: string;
  eyebrow: string;
  title: string;
  /** Tinte primario del fondo. */
  bgFrom: string;
  bgTo: string;
  /** Color del eyebrow. */
  accent: string;
}

const palette = {
  paper: '#fdfcfa',
  ink: '#1a1a1a',
  inkSoft: '#3a3a3a',
  brand200: '#a9e6e8',
  brand100: '#d4f3f4',
  brand500: '#1ea0a3',
  brand700: '#11696b',
  accent200: '#e6cfee',
  accent100: '#f3e7f6',
  accent500: '#a05ab2',
  accent700: '#6c357a',
  sun100: '#fcf3c8',
  sun200: '#f9e58a',
  sun400: '#efb921',
  coral100: '#fde2d8',
  coral200: '#fbc0ac',
  mint100: '#d8f3e3',
  mint200: '#b1e7c8',
};

const variants: OgVariant[] = [
  {
    name: 'default',
    eyebrow: 'EME Psicología · Bormujos',
    title: 'Psicología que se ajusta a ti.',
    bgFrom: palette.brand100,
    bgTo: palette.accent100,
    accent: palette.brand700,
  },
  {
    name: 'servicio',
    eyebrow: 'Servicio',
    title: 'Acompañamiento psicológico profesional.',
    bgFrom: palette.accent100,
    bgTo: palette.brand100,
    accent: palette.accent700,
  },
  {
    name: 'equipo',
    eyebrow: 'Equipo',
    title: 'Quienes te acompañamos.',
    bgFrom: palette.coral100,
    bgTo: palette.accent100,
    accent: palette.accent700,
  },
  {
    name: 'blog',
    eyebrow: 'Blog · EME Psicología',
    title: 'Pensar la mente sin tópicos.',
    bgFrom: palette.sun100,
    bgTo: palette.coral100,
    accent: palette.brand700,
  },
  {
    name: 'local',
    eyebrow: 'Aljarafe · Sevilla · Online',
    title: 'Psicología cerca de ti.',
    bgFrom: palette.mint100,
    bgTo: palette.brand100,
    accent: palette.brand700,
  },
];

function escapeXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSvg(v: OgVariant): string {
  const W = 1200;
  const H = 630;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${v.bgFrom}" />
      <stop offset="100%" stop-color="${v.bgTo}" />
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="${palette.paper}" />
  <rect width="${W}" height="${H}" fill="url(#bg)" />

  <!-- Blob orgánico decorativo -->
  <g transform="translate(950 510) scale(2.4)" opacity="0.55">
    <path fill="${v.accent}"
          d="M44.6,-66.5C57.1,-58.4,65.7,-43.8,71.4,-28.4C77,-13,79.6,3.2,75.7,17.7C71.8,32.2,61.4,45,48.5,55C35.7,65,20.4,72.3,3.7,68.5C-13,64.6,-31.2,49.7,-44.5,33.4C-57.9,17.1,-66.4,-0.5,-65.2,-17.5C-64.1,-34.6,-53.3,-51.1,-39,-59.7C-24.7,-68.3,-12.4,-69,-0.3,-68.5C11.7,-68,32.1,-74.7,44.6,-66.5Z" />
  </g>

  <!-- Marca EME (círculo turquesa con violeta interior + 'eme') -->
  <g transform="translate(120 110)">
    <circle cx="60" cy="60" r="58" fill="none" stroke="${palette.brand500}" stroke-width="6" />
    <circle cx="60" cy="60" r="36" fill="${palette.accent400 ?? '#b97ec9'}" />
    <text x="60" y="76" text-anchor="middle"
          font-family="Georgia, serif" font-style="italic" font-weight="700"
          font-size="44" fill="${palette.brand500}">eme</text>
  </g>
  <text x="220" y="170" font-family="Inter, system-ui, sans-serif"
        font-size="26" font-weight="600" fill="${palette.ink}">
    EME Psicología
  </text>

  <!-- Eyebrow -->
  <text x="120" y="320" font-family="Inter, system-ui, sans-serif"
        font-size="22" font-weight="700" letter-spacing="2" fill="${v.accent}"
        style="text-transform: uppercase">
    ${escapeXml(v.eyebrow)}
  </text>

  <!-- Título principal -->
  <text x="120" y="400" font-family="Georgia, serif"
        font-size="68" font-weight="700" fill="${palette.ink}">
    <tspan x="120" dy="0">${escapeXml(v.title)}</tspan>
  </text>

  <!-- URL footer -->
  <text x="120" y="560" font-family="Inter, system-ui, sans-serif"
        font-size="20" font-weight="500" fill="${palette.inkSoft}">
    psicologiaaljarafe.es
  </text>
</svg>`;
}

async function run() {
  await mkdir(outDir, { recursive: true });
  for (const v of variants) {
    const svg = buildSvg(v);
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    const outPath = path.join(outDir, `${v.name}.png`);
    await writeFile(outPath, png);
    console.log(`✓ ${path.relative(process.cwd(), outPath)} (${png.byteLength} bytes)`);
  }
  console.log(
    `\n${variants.length} OG images generadas en ${path.relative(process.cwd(), outDir)}`,
  );
}

run().catch((err: unknown) => {
  console.error('✖ Error generando OG:');
  console.error(err);
  process.exit(1);
});
