/* eslint-disable no-console */
/**
 * Imprime los bloques (heading + texto) de las dos páginas WP que vamos
 * a desgranar. Uso: ver la estructura antes de escribir el extractor real.
 */

import { chromium } from '@playwright/test';

const PAGES = [
  'https://emeterapia.es/servicios-psicologia-bormujos/',
  'https://emeterapia.es/equipo_eme/',
];

const SCRIPT = `
(() => {
  // Recolectamos TODOS los headings (h1-h4) con su contenido siguiente
  var headings = document.querySelectorAll('h1, h2, h3, h4');
  var out = [];
  headings.forEach(function (h) {
    var head = h.textContent.trim();
    if (!head || head.length < 3 || head.length > 80) return;
    // Busca el contenedor padre relevante (elementor-section o div padre)
    var parent = h.closest('.elementor-section, .elementor-widget-wrap, .elementor-column, article');
    if (!parent) return;
    var t = (parent.textContent || '').replace(/\\s+/g, ' ').trim();
    out.push({ tag: h.tagName, head: head, len: t.length, sample: t.slice(0, 250) });
  });
  return out;
})()
`;

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  for (const url of PAGES) {
    console.log('\n===', url, '===');
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(`(async () => {
      const s = (ms) => new Promise(r => setTimeout(r, ms));
      const total = document.body.scrollHeight, step = window.innerHeight;
      for (let y = 0; y < total + step; y += step) { window.scrollTo(0, y); await s(120); }
      window.scrollTo(0, 0);
    })()`);
    await page.waitForTimeout(300);

    const sections = (await page.evaluate(SCRIPT)) as Array<{
      head: string;
      len: number;
      sample: string;
    }>;
    sections.forEach((s, i) => {
      console.log(
        `${String(i).padStart(2)}: head="${s.head}" len=${s.len.toString().padStart(5)} ${s.sample.slice(0, 120)}`,
      );
    });
  }
  await browser.close();
}

run();
