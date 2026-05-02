/* eslint-disable no-console */
/**
 * Procesa los reportes de Lighthouse en `data/lighthouse/` y produce un
 * resumen tabular para inserción en el reporte de comparativa.
 *
 * Uso:
 *   pnpm tsx scripts/analyze-lighthouse.ts
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(__dirname, '..', 'data', 'lighthouse');

interface LhrShape {
  finalDisplayedUrl?: string;
  configSettings?: { formFactor?: 'mobile' | 'desktop' };
  categories: Record<string, { score: number | null }>;
  audits: Record<string, { numericValue?: number; displayValue?: string; score?: number | null }>;
}

function score(s: number | null | undefined): string {
  if (s === null || s === undefined) return '—';
  return String(Math.round(s * 100));
}

function ms(v: number | undefined): string {
  if (v === undefined) return '—';
  if (v >= 1000) return `${(v / 1000).toFixed(2)} s`;
  return `${Math.round(v)} ms`;
}

function bytes(v: number | undefined): string {
  if (v === undefined) return '—';
  const kb = v / 1024;
  if (kb < 1024) return `${Math.round(kb)} kB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

const files = (await readdir(dir)).filter((f) => f.endsWith('.report.json')).sort();

interface Row {
  file: string;
  url: string;
  formFactor: string;
  perf: string;
  a11y: string;
  bp: string;
  seo: string;
  lcp: string;
  cls: string;
  tbt: string;
  fcp: string;
  weight: string;
}

const rows: Row[] = [];

for (const f of files) {
  const raw = await readFile(path.join(dir, f), 'utf8');
  const lhr = JSON.parse(raw) as LhrShape;
  rows.push({
    file: f.replace('.report.json', ''),
    url: lhr.finalDisplayedUrl ?? '?',
    formFactor: lhr.configSettings?.formFactor ?? '?',
    perf: score(lhr.categories.performance?.score),
    a11y: score(lhr.categories.accessibility?.score),
    bp: score(lhr.categories['best-practices']?.score),
    seo: score(lhr.categories.seo?.score),
    lcp: ms(lhr.audits['largest-contentful-paint']?.numericValue),
    cls: lhr.audits['cumulative-layout-shift']?.displayValue ?? '—',
    tbt: ms(lhr.audits['total-blocking-time']?.numericValue),
    fcp: ms(lhr.audits['first-contentful-paint']?.numericValue),
    weight: bytes(lhr.audits['total-byte-weight']?.numericValue),
  });
}

console.log('| Reporte | Form | Perf | A11y | BP | SEO | FCP | LCP | CLS | TBT | Peso |');
console.log('|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const r of rows) {
  console.log(
    `| ${r.file} | ${r.formFactor} | ${r.perf} | ${r.a11y} | ${r.bp} | ${r.seo} | ${r.fcp} | ${r.lcp} | ${r.cls} | ${r.tbt} | ${r.weight} |`,
  );
}
