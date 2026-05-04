/* eslint-disable no-console */
/**
 * Segunda ronda de migración:
 *   - 5 servicios restantes (terapia-individual, pareja, familiar,
 *     infantojuvenil, emdr) extrayendo cada bloque de
 *     /servicios-psicologia-bormujos/.
 *   - 4 bios reales del equipo desde /equipo_eme/.
 *   - heroImage de los 2 posts migrados.
 *
 * Estrategia: como el WP de servicios mete TODO en una sola section,
 * usamos los headings (h2/h3) como cortes y agrupamos el contenido
 * entre ellos. Mismo truco para el equipo.
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import { chromium, type Page } from '@playwright/test';
import { parse, type HTMLElement as HTMLEl, type Node } from 'node-html-parser';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const token = process.env.SANITY_WRITE_TOKEN;
if (!projectId || !token) {
  console.error('✖ Falta PUBLIC_SANITY_PROJECT_ID o SANITY_WRITE_TOKEN');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset: process.env.PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01',
  token,
  useCdn: false,
});

// ===========================================================================
// HTML → PortableText (mismo helper que migrate-wp.ts, simplificado)
// ===========================================================================

function k(): string {
  return crypto.randomBytes(6).toString('hex');
}

interface PtSpan {
  _type: 'span';
  _key: string;
  text: string;
  marks?: string[];
}
interface PtMarkDef {
  _type: 'link';
  _key: string;
  href: string;
}
interface PtBlock {
  _type: 'block';
  _key: string;
  style: 'normal' | 'h2' | 'h3' | 'h4' | 'blockquote';
  children: PtSpan[];
  markDefs: PtMarkDef[];
  level?: number;
  listItem?: 'bullet' | 'number';
}

function inlineToSpans(node: HTMLEl, markDefs: PtMarkDef[]): PtSpan[] {
  const spans: PtSpan[] = [];
  function walk(n: Node, marks: string[]) {
    if (n.nodeType === 3) {
      const text =
        (n as unknown as { rawText?: string; text?: string }).rawText ??
        (n as unknown as { text?: string }).text ??
        '';
      if (!text.trim()) return;
      const decoded = text
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
      spans.push({
        _type: 'span',
        _key: k(),
        text: decoded,
        ...(marks.length > 0 ? { marks } : {}),
      });
      return;
    }
    if (n.nodeType !== 1) return;
    const el = n as HTMLEl;
    const tag = el.tagName?.toLowerCase();
    if (tag === 'br') {
      spans.push({ _type: 'span', _key: k(), text: '\n' });
      return;
    }
    const nextMarks = marks.slice();
    if (tag === 'strong' || tag === 'b') nextMarks.push('strong');
    if (tag === 'em' || tag === 'i') nextMarks.push('em');
    if (tag === 'a') {
      const href = el.getAttribute('href');
      if (href) {
        const _key = k();
        markDefs.push({ _type: 'link', _key, href });
        nextMarks.push(_key);
      }
    }
    for (const child of el.childNodes) walk(child as Node, nextMarks);
  }
  for (const child of node.childNodes) walk(child as Node, []);
  const merged: PtSpan[] = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && JSON.stringify(last.marks ?? []) === JSON.stringify(s.marks ?? [])) {
      last.text += s.text;
    } else {
      merged.push(s);
    }
  }
  return merged.filter((s) => s.text.length > 0);
}

function blockFrom(
  el: HTMLEl,
  style: PtBlock['style'],
  extras: { listItem?: 'bullet' | 'number'; level?: number } = {},
): PtBlock {
  const markDefs: PtMarkDef[] = [];
  const children = inlineToSpans(el, markDefs);
  return {
    _type: 'block',
    _key: k(),
    style,
    children: children.length > 0 ? children : [{ _type: 'span', _key: k(), text: '' }],
    markDefs,
    ...extras,
  };
}

function htmlToPortableText(html: string): PtBlock[] {
  const root = parse(html);
  const blocks: PtBlock[] = [];
  function walk(node: HTMLEl) {
    const tag = node.tagName?.toLowerCase();
    switch (tag) {
      case 'p':
        if (node.text.trim()) blocks.push(blockFrom(node, 'normal'));
        break;
      case 'h2':
        blocks.push(blockFrom(node, 'h2'));
        break;
      case 'h3':
        blocks.push(blockFrom(node, 'h3'));
        break;
      case 'h4':
      case 'h5':
      case 'h6':
        blocks.push(blockFrom(node, 'h4'));
        break;
      case 'blockquote':
        blocks.push(blockFrom(node, 'blockquote'));
        break;
      case 'ul':
      case 'ol': {
        const listItem = tag === 'ul' ? 'bullet' : 'number';
        for (const li of node.querySelectorAll(':scope > li')) {
          blocks.push(blockFrom(li, 'normal', { listItem, level: 1 }));
        }
        break;
      }
      case 'div':
      case 'section':
      case 'article':
      case 'main':
      case 'figure':
        for (const child of node.childNodes) {
          if (child.nodeType === 1) walk(child as HTMLEl);
        }
        break;
      default:
        break;
    }
  }
  for (const child of root.childNodes) {
    if (child.nodeType === 1) walk(child as HTMLEl);
  }
  return blocks;
}

// ===========================================================================
// Extractor: dado un nombre de heading, devuelve el HTML entre ese heading
// y el siguiente heading del mismo nivel o superior.
// ===========================================================================

const SECTION_BY_HEADING_SCRIPT = `
(function (headingText) {
  function levelOf(tag) {
    var m = /^H(\\d)$/.exec(tag);
    return m ? parseInt(m[1], 10) : 99;
  }
  var headings = Array.from(document.querySelectorAll('h1, h2, h3, h4'));
  var target = headings.find(function (h) {
    return h.textContent.trim().toLowerCase() === headingText.toLowerCase();
  });
  if (!target) return '';

  // Estrategia A: si el heading vive dentro de una "card" Elementor con
  // suficiente texto, devolvemos el innerHTML de la card.
  var card = target.closest('.elementor-column, .elementor-widget-wrap, .elementor-row');
  if (card && card.textContent.trim().length > 200) {
    var clone = card.cloneNode(true);
    var noise = clone.querySelectorAll('.elementor-widget-button, .elementor-widget-image, script, style, button');
    noise.forEach(function (n) { n.remove(); });
    return clone.innerHTML;
  }

  // Estrategia B (fallback): TreeWalker desde target hasta el siguiente
  // heading del mismo nivel o superior.
  var startLevel = levelOf(target.tagName);
  var collected = [];
  var endReached = false;
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
    acceptNode: function () { return NodeFilter.FILTER_ACCEPT; },
  });
  // Avanza walker hasta target
  while (walker.nextNode() && walker.currentNode !== target) { /* spin */ }
  // Salta el propio target
  walker.nextNode();
  while (walker.currentNode && !endReached) {
    var n = walker.currentNode;
    if (/^H\\d$/.test(n.tagName)) {
      var lv = levelOf(n.tagName);
      if (lv <= startLevel) { endReached = true; break; }
    }
    // Recoge p/h3/h4/ul/ol/blockquote (los que importan para el body)
    if (['P', 'H3', 'H4', 'UL', 'OL', 'BLOCKQUOTE'].indexOf(n.tagName) !== -1) {
      // Solo si el nodo no está YA contenido dentro de uno previamente recogido
      var alreadyInside = collected.some(function (c) { return c.contains(n); });
      if (!alreadyInside && n.textContent.trim().length > 5) {
        collected.push(n);
      }
    }
    walker.nextNode();
  }
  return collected.map(function (n) { return n.outerHTML; }).join('\\n');
})(%HEADING%)
`;

async function extractByHeading(page: Page, heading: string): Promise<string> {
  const expr = SECTION_BY_HEADING_SCRIPT.replace('%HEADING%', JSON.stringify(heading));
  return (await page.evaluate(expr)) as string;
}

// ===========================================================================
// Plan: SERVICIOS
// ===========================================================================

interface ServiceMig {
  heading: string;
  serviceId: string;
}

const SERVICE_MIGRATIONS: ServiceMig[] = [
  { heading: 'Terapia Individual', serviceId: 'service-terapia-individual' },
  { heading: 'Terapia EMDR', serviceId: 'service-emdr' },
  { heading: 'Terapia de pareja', serviceId: 'service-terapia-pareja' },
  { heading: 'Terapia familiar', serviceId: 'service-terapia-familiar' },
  { heading: 'Psicología infantojuvenil', serviceId: 'service-terapia-infantojuvenil' },
];

// ===========================================================================
// Plan: EQUIPO
// ===========================================================================

interface TeamMig {
  heading: string;
  therapistId: string;
  jobTitleOverride?: string;
}

const TEAM_MIGRATIONS: TeamMig[] = [
  {
    heading: 'Macarena Espigares',
    therapistId: 'therapist-macarena-espigares',
    // Mantenemos el jobTitle existente
  },
  {
    heading: 'Loli',
    therapistId: 'therapist-loli',
    jobTitleOverride: 'Psicoterapeuta humanista · Arteterapeuta · Terapia EMDR',
  },
  {
    heading: 'Virginia Fernández',
    therapistId: 'therapist-virginia',
    jobTitleOverride: 'Psicóloga sanitaria · Sexóloga clínica',
  },
  {
    heading: 'Iván',
    therapistId: 'therapist-ivan-alba',
    jobTitleOverride:
      'Psicólogo sanitario · Executive Coach · Enfoque integrador transpersonal · Psicología laboral',
  },
];

// ===========================================================================
// Imágenes hero de posts
// ===========================================================================

interface PostImage {
  postId: string;
  fileName: string;
  alt: string;
}

const POST_IMAGES: PostImage[] = [
  {
    postId: 'post-adiccion-a-las-pantallas-en-la-adolescencia',
    fileName: 'pexels-photo-9794727-1024x683.jpeg',
    alt: 'Adolescente con teléfono en la mano',
  },
];

const wpImagesDir = path.resolve(__dirname, '..', 'data', 'wp-images');

// ===========================================================================
// Run
// ===========================================================================

async function run() {
  console.log(`→ migración WP extra (project=${projectId})`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // ---- Servicios -------------------------------------------------------
  console.log('\n=== Servicios ===');
  await page.goto('https://emeterapia.es/servicios-psicologia-bormujos/', {
    waitUntil: 'networkidle',
  });
  await page.evaluate(`(async () => {
    const s = (ms) => new Promise(r => setTimeout(r, ms));
    const total = document.body.scrollHeight, step = window.innerHeight;
    for (let y = 0; y < total + step; y += step) { window.scrollTo(0, y); await s(120); }
    window.scrollTo(0, 0);
  })()`);
  await page.waitForTimeout(300);

  for (const m of SERVICE_MIGRATIONS) {
    const html = await extractByHeading(page, m.heading);
    if (!html || html.length < 60) {
      console.warn(`  ⚠ "${m.heading}" — no extraído (${html.length} chars), skip`);
      continue;
    }
    const body = htmlToPortableText(html);
    if (body.length < 1) {
      console.warn(`  ⚠ "${m.heading}" — 0 bloques, skip`);
      continue;
    }
    await client.patch(m.serviceId).set({ body }).commit();
    console.log(`  ✓ ${m.serviceId} ← "${m.heading}" (${body.length} bloques)`);
  }

  // ---- Equipo ----------------------------------------------------------
  console.log('\n=== Equipo ===');
  await page.goto('https://emeterapia.es/equipo_eme/', { waitUntil: 'networkidle' });
  await page.evaluate(`(async () => {
    const s = (ms) => new Promise(r => setTimeout(r, ms));
    const total = document.body.scrollHeight, step = window.innerHeight;
    for (let y = 0; y < total + step; y += step) { window.scrollTo(0, y); await s(120); }
    window.scrollTo(0, 0);
  })()`);
  await page.waitForTimeout(300);

  for (const m of TEAM_MIGRATIONS) {
    const html = await extractByHeading(page, m.heading);
    if (!html || html.length < 60) {
      console.warn(`  ⚠ "${m.heading}" — no extraído, skip`);
      continue;
    }
    const bio = htmlToPortableText(html);
    if (bio.length < 1) {
      console.warn(`  ⚠ "${m.heading}" — 0 bloques, skip`);
      continue;
    }
    const setOps: Record<string, unknown> = { bio };
    if (m.jobTitleOverride) setOps.jobTitle = m.jobTitleOverride;
    await client.patch(m.therapistId).set(setOps).commit();
    console.log(
      `  ✓ ${m.therapistId} bio (${bio.length} bloques)${m.jobTitleOverride ? ' + jobTitle' : ''}`,
    );
  }

  await browser.close();

  // ---- Imágenes hero de posts -----------------------------------------
  console.log('\n=== Hero images posts ===');
  for (const im of POST_IMAGES) {
    try {
      const buf = await readFile(path.join(wpImagesDir, im.fileName));
      const asset = await client.assets.upload('image', buf, {
        filename: im.fileName,
        title: im.alt,
      });
      await client
        .patch(im.postId)
        .set({
          heroImage: {
            _type: 'image',
            asset: { _type: 'reference', _ref: asset._id },
            alt: im.alt,
          },
        })
        .commit();
      console.log(`  ✓ ${im.postId} ← ${im.fileName}`);
    } catch (err) {
      console.warn(`  ⚠ ${im.postId}: ${(err as Error).message}`);
    }
  }

  console.log('\n✓ migración extra completada');
}

run().catch((err: unknown) => {
  console.error('✖', err);
  process.exit(1);
});
