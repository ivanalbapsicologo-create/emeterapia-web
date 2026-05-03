/* eslint-disable no-console */
/**
 * Carga páginas de emeterapia.es con browser real (Playwright) para
 * disparar lazy-load de Elementor, e imprime las imágenes del DOM final.
 *
 * Workaround: tsx puede romper page.evaluate(arrow fn) por el __name
 * inyectado, así que el script JS pasado a evaluate va como string.
 */

import { chromium } from '@playwright/test';

const PAGES = ['https://emeterapia.es/equipo_eme/', 'https://emeterapia.es/'];

const SCAN_SCRIPT = `
  (async function () {
    const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    const total = document.body.scrollHeight;
    const step = window.innerHeight;
    for (var y = 0; y < total + step; y += step) {
      window.scrollTo(0, y);
      await sleep(150);
    }
    window.scrollTo(0, 0);
    await sleep(300);

    var out = [];
    var imgs = document.querySelectorAll('img');
    imgs.forEach(function (img) {
      var src = img.currentSrc || img.src;
      if (!src) return;
      out.push({ src: src, alt: img.alt || '', kind: 'img' });
    });
    var bgs = document.querySelectorAll('*');
    bgs.forEach(function (el) {
      var bg = window.getComputedStyle(el).backgroundImage;
      if (bg && bg !== 'none' && bg.indexOf('http') !== -1) {
        var m = /url\\((['"]?)([^'")]+)\\1\\)/.exec(bg);
        if (m && m[2]) out.push({ src: m[2], alt: '', kind: 'bg' });
      }
    });
    return out;
  })()
`;

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const seen = new Set<string>();

  for (const url of PAGES) {
    console.log(`\n→ ${url}`);
    await page.goto(url, { waitUntil: 'networkidle' });
    const found = (await page.evaluate(SCAN_SCRIPT)) as Array<{
      src: string;
      alt: string;
      kind: string;
    }>;

    for (const img of found) {
      const lower = img.src.toLowerCase();
      if (lower.includes('eme.png') || lower.includes('favicon') || lower.includes('gravatar'))
        continue;
      if (lower.includes('cropped-whatsapp')) continue;
      if (seen.has(img.src)) continue;
      seen.add(img.src);
      console.log(`  [${img.kind}] alt="${img.alt}" → ${img.src}`);
    }
  }

  await browser.close();
}

run().catch((err: unknown) => {
  console.error('✖', err);
  process.exit(1);
});
