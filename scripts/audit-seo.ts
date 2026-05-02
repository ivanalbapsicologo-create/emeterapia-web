/* eslint-disable no-console */
/**
 * Auditoría SEO técnica por página: para cada URL recoge title,
 * meta description, canonical, h1, conteo h2/h3, número de JSON-LD blocks
 * y tipos detectados. Imprime tabla markdown.
 *
 * Uso:
 *   pnpm tsx scripts/audit-seo.ts
 */

interface PageAudit {
  label: string;
  url: string;
  title: string;
  description: string;
  canonical: string;
  h1: string;
  h2Count: number;
  h3Count: number;
  jsonLdCount: number;
  jsonLdTypes: string[];
  ogImage: string;
  imgWithoutAlt: number;
  totalImgs: number;
  wordCount: number;
}

const TARGETS: Array<{ label: string; url: string }> = [
  // Piloto
  { label: 'pilot — home', url: 'http://localhost:4321/' },
  { label: 'pilot — /servicios', url: 'http://localhost:4321/servicios' },
  {
    label: 'pilot — /servicios/terapia-individual',
    url: 'http://localhost:4321/servicios/terapia-individual',
  },
  { label: 'pilot — /servicios/emdr', url: 'http://localhost:4321/servicios/emdr' },
  { label: 'pilot — /equipo', url: 'http://localhost:4321/equipo' },
  {
    label: 'pilot — /equipo/macarena-espigares',
    url: 'http://localhost:4321/equipo/macarena-espigares',
  },
  { label: 'pilot — /blog', url: 'http://localhost:4321/blog' },
  { label: 'pilot — /psicologo-bormujos', url: 'http://localhost:4321/psicologo-bormujos' },
  { label: 'pilot — /psicologo-aljarafe', url: 'http://localhost:4321/psicologo-aljarafe' },
  {
    label: 'pilot — /terapia-online-sevilla',
    url: 'http://localhost:4321/terapia-online-sevilla',
  },
  {
    label: 'pilot — /peritaje-psicologico-sevilla',
    url: 'http://localhost:4321/peritaje-psicologico-sevilla',
  },
  { label: 'pilot — /agenda-tu-cita', url: 'http://localhost:4321/agenda-tu-cita' },
  { label: 'pilot — /encajamos', url: 'http://localhost:4321/encajamos' },

  // Viejo
  { label: 'old — home', url: 'https://emeterapia.es/' },
  { label: 'old — /equipo_eme/', url: 'https://emeterapia.es/equipo_eme/' },
  { label: 'old — /peritaje/', url: 'https://emeterapia.es/peritaje/' },
  { label: 'old — /servicios/', url: 'https://emeterapia.es/servicios/' },
  {
    label: 'old — /programas-para-colectivos/',
    url: 'https://emeterapia.es/programas-para-colectivos/',
  },
  { label: 'old — /agenda-tu-cita/', url: 'https://emeterapia.es/agenda-tu-cita/' },
];

function extractTag(html: string, regex: RegExp, group = 1): string {
  const m = regex.exec(html);
  return m?.[group]?.trim() ?? '';
}

function extractAll(html: string, regex: RegExp): string[] {
  const out: string[] = [];
  let m: RegExpExecArray | null;
  // Reset state
  regex.lastIndex = 0;
  while ((m = regex.exec(html))) {
    if (m[1]) out.push(m[1]);
  }
  return out;
}

function countTag(html: string, tag: string): number {
  const r = new RegExp(`<${tag}\\b`, 'gi');
  return (html.match(r) ?? []).length;
}

function stripTags(s: string): string {
  return s
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function audit(target: { label: string; url: string }): Promise<PageAudit> {
  let html = '';
  try {
    const res = await fetch(target.url, { headers: { 'User-Agent': 'eme-seo-audit/1.0' } });
    html = await res.text();
  } catch (err) {
    console.error(`✖ ${target.url}: ${(err as Error).message}`);
    html = '';
  }

  const title = extractTag(html, /<title[^>]*>([^<]+)<\/title>/i);
  const description = extractTag(
    html,
    /<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i,
  );
  const canonical = extractTag(html, /<link\s+rel=["']canonical["']\s+href=["']([^"']*)["']/i);
  const h1Raw = extractTag(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = stripTags(h1Raw).slice(0, 120);
  const h2Count = countTag(html, 'h2');
  const h3Count = countTag(html, 'h3');
  const ogImage = extractTag(html, /<meta\s+property=["']og:image["']\s+content=["']([^"']*)["']/i);

  const jsonLdBlocks = extractAll(
    html,
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g,
  );
  const jsonLdTypes = new Set<string>();
  for (const block of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(block) as { '@type'?: unknown };
      const t = parsed['@type'];
      if (Array.isArray(t)) for (const x of t) jsonLdTypes.add(String(x));
      else if (typeof t === 'string') jsonLdTypes.add(t);
    } catch {
      jsonLdTypes.add('(unparseable)');
    }
  }

  // Imágenes
  const imgs = extractAll(html, /<img\b([^>]*)>/g);
  let imgWithoutAlt = 0;
  for (const attrs of imgs) {
    if (!/\balt\s*=\s*["'][^"']+["']/i.test(attrs)) imgWithoutAlt += 1;
  }

  // Word count del body
  const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  const text = stripTags(bodyMatch?.[1] ?? '');
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return {
    label: target.label,
    url: target.url,
    title,
    description,
    canonical,
    h1,
    h2Count,
    h3Count,
    jsonLdCount: jsonLdBlocks.length,
    jsonLdTypes: Array.from(jsonLdTypes),
    ogImage,
    imgWithoutAlt,
    totalImgs: imgs.length,
    wordCount,
  };
}

const audits = await Promise.all(TARGETS.map(audit));

console.log('# Auditoría SEO por página\n');
console.log('## Tabla resumen\n');
console.log(
  '| Página | Title (chars) | Meta desc (chars) | H1 | H2 | H3 | JSON-LD | Imgs sin alt | Palabras |',
);
console.log('|---|---:|---:|---|---:|---:|---:|---:|---:|');
for (const a of audits) {
  const titleLen = a.title.length;
  const descLen = a.description.length;
  console.log(
    `| ${a.label} | ${titleLen} | ${descLen} | ${a.h1.slice(0, 60)} | ${a.h2Count} | ${a.h3Count} | ${a.jsonLdCount} (${a.jsonLdTypes.join('+') || '—'}) | ${a.imgWithoutAlt}/${a.totalImgs} | ${a.wordCount} |`,
  );
}

console.log('\n## Detalle por página\n');
for (const a of audits) {
  console.log(`### ${a.label}\n`);
  console.log(`- URL: ${a.url}`);
  console.log(`- Title (${a.title.length}): ${a.title}`);
  console.log(`- Meta description (${a.description.length}): ${a.description || '— (vacío)'}`);
  console.log(`- Canonical: ${a.canonical || '—'}`);
  console.log(`- H1: ${a.h1 || '—'}`);
  console.log(`- H2/H3: ${a.h2Count}/${a.h3Count}`);
  console.log(`- JSON-LD: ${a.jsonLdCount} bloque(s) — tipos: ${a.jsonLdTypes.join(', ') || '—'}`);
  console.log(`- OG image: ${a.ogImage || '—'}`);
  console.log(`- Imágenes sin alt: ${a.imgWithoutAlt} de ${a.totalImgs}`);
  console.log(`- Word count: ${a.wordCount}\n`);
}
