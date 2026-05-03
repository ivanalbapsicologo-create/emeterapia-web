/* eslint-disable no-console */
/**
 * Migra contenido real de emeterapia.es al piloto en Sanity.
 *
 * Qué migra:
 *   - 3 servicios con su body PortableText (peritaje-psicologico,
 *     programas-colectivos, supervision-mentorizacion).
 *   - 3 posts con tráfico real en Search Console
 *     (aprendiendo-a-ser-psicologa, herramientas-para-calmar-la-ansiedad,
 *     adiccion-a-las-pantallas-en-la-adolescencia).
 *   - 1 página legal (privacidad).
 *
 * Cómo:
 *   1. Carga la URL con Playwright (browser real) — necesario porque
 *      Elementor lazy-loadea contenido.
 *   2. Extrae el contenedor principal con un selector candidato.
 *   3. Limpia ruido (botones share, related posts, comentarios).
 *   4. Convierte HTML → PortableText (blocks tipados de Sanity).
 *   5. Patchea/crea el doc en Sanity.
 *
 * Uso:
 *   pnpm tsx scripts/migrate-wp.ts
 *
 * Idempotente: rerun seguro. Para servicios usa `patch().set()` (no
 * sobreescribe título/lead/cta), solo el body. Para posts y page hace
 * createOrReplace con _id determinista.
 */

import { createClient } from '@sanity/client';
import { config as loadEnv } from 'dotenv';
import { chromium, type Page } from '@playwright/test';
import { parse, type HTMLElement as HTMLEl, type Node } from 'node-html-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '..', '.env.local') });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET ?? 'production';
const apiVersion = process.env.PUBLIC_SANITY_API_VERSION ?? '2024-10-01';
const token = process.env.SANITY_WRITE_TOKEN;

if (!projectId || !token) {
  console.error('✖ Falta PUBLIC_SANITY_PROJECT_ID o SANITY_WRITE_TOKEN');
  process.exit(1);
}

const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });

// ===========================================================================
// HTML → PortableText
// ===========================================================================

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

function k(): string {
  return crypto.randomBytes(6).toString('hex');
}

/** Aplana inline content (texts + <strong>/<em>/<a>) en spans con marks. */
function inlineToSpans(node: HTMLEl, markDefs: PtMarkDef[]): PtSpan[] {
  const spans: PtSpan[] = [];

  function walk(n: Node, marks: string[]) {
    if (n.nodeType === 3) {
      const text =
        (n as unknown as { rawText?: string; text?: string }).rawText ??
        (n as unknown as { text?: string }).text ??
        '';
      if (!text.trim()) return;
      // Decodifica entidades simples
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
    if (tag === 'code') nextMarks.push('code');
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

  // Fusiona spans contiguos con mismas marks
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
      case 'h1':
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
      case 'figure':
      case 'div':
      case 'section':
      case 'article':
      case 'main':
        // Contenedor: bajamos al contenido
        for (const child of node.childNodes) {
          if (child.nodeType === 1) walk(child as HTMLEl);
        }
        break;
      default:
        // Etiquetas desconocidas o scripts/styles: ignorar
        break;
    }
  }

  for (const child of root.childNodes) {
    if (child.nodeType === 1) walk(child as HTMLEl);
  }
  return blocks;
}

// ===========================================================================
// Extracción del contenido principal del WP
// ===========================================================================

async function extractMainHtml(page: Page, url: string): Promise<string> {
  await page.goto(url, { waitUntil: 'networkidle' });
  // Trigger lazy-load
  await page.evaluate(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const total = document.body.scrollHeight;
    const step = window.innerHeight;
    for (let y = 0; y < total + step; y += step) { window.scrollTo(0, y); await sleep(120); }
    window.scrollTo(0, 0);
  })()`);
  await page.waitForTimeout(300);

  // Selector candidato: el .entry-content de WordPress, o el primer
  // contenedor Elementor con texto. Limpiamos ruido (botones, share,
  // sliders, etc.).
  return (await page.evaluate(`(() => {
    function clean(el) {
      const noise = el.querySelectorAll(
        '.elementor-widget-share-buttons, .elementor-widget-button, .elementor-widget-icon-list, ' +
        'script, style, .wp-block-search, .post-comments, .comment-respond, ' +
        'nav, header, footer, ' +
        '.cli-bar-container, .cookie-law-info-bar, ' +
        '.sharedaddy, .yarpp-related, .post-navigation, .related-posts, ' +
        '.elementor-widget-author-box, .elementor-widget-post-info, .elementor-widget-post-navigation'
      );
      noise.forEach(function (n) { n.remove(); });
      return el;
    }

    function htmlSize(el) {
      var clone = el.cloneNode(true);
      clean(clone);
      return clone.textContent.replace(/\\s+/g, ' ').trim().length;
    }

    var candidates = [];

    // 1) Elementor text editors agrupados
    var editors = document.querySelectorAll(
      '.elementor-widget-text-editor .elementor-widget-container, ' +
      '.elementor-widget-html .elementor-widget-container'
    );
    if (editors.length > 0) {
      var wrap = document.createElement('div');
      editors.forEach(function (e) { wrap.appendChild(e.cloneNode(true)); });
      clean(wrap);
      candidates.push(wrap);
    }

    // 2) .entry-content de WP estándar
    var entry = document.querySelector('.entry-content, .post-content');
    if (entry) {
      var cloned = entry.cloneNode(true);
      clean(cloned);
      candidates.push(cloned);
    }

    // 3) <article> general
    var article = document.querySelector('main article, article');
    if (article) {
      var cl2 = article.cloneNode(true);
      clean(cl2);
      candidates.push(cl2);
    }

    // 4) Elementor section content combined (último recurso)
    var sections = document.querySelectorAll('.elementor-section .elementor-widget-text-editor, .elementor-section .elementor-widget-heading');
    if (sections.length > 0) {
      var wrap2 = document.createElement('div');
      sections.forEach(function (s) { wrap2.appendChild(s.cloneNode(true)); });
      clean(wrap2);
      candidates.push(wrap2);
    }

    // Devuelve el candidato con más texto útil
    candidates.sort(function (a, b) { return htmlSize(b) - htmlSize(a); });
    return candidates.length > 0 ? candidates[0].innerHTML : '';
  })()`)) as Promise<string>;
}

// ===========================================================================
// Migration plan
// ===========================================================================

interface Migration {
  url: string;
  // Acción Sanity
  kind: 'service-body' | 'post' | 'page';
  // Para 'service-body': el _id del servicio existente cuyo body se sobreescribe.
  // Para 'post' y 'page': el _id determinista del nuevo doc.
  targetId: string;
  // Sólo para post/page: campos que se ponen sobre el body.
  meta?: {
    title: string;
    slug: string;
    lead?: string;
    category?: string;
    datePublished?: string;
    authorRef?: string;
  };
}

const PLAN: Migration[] = [
  // Servicios: actualizamos el body de los seeds existentes con el texto real.
  {
    url: 'https://emeterapia.es/peritaje/',
    kind: 'service-body',
    targetId: 'service-peritaje-psicologico',
  },
  {
    url: 'https://emeterapia.es/programas-para-colectivos/',
    kind: 'service-body',
    targetId: 'service-programas-colectivos',
  },
  {
    url: 'https://emeterapia.es/servicios-para-psicologos/',
    kind: 'service-body',
    targetId: 'service-supervision-mentorizacion',
  },
  // Posts con tráfico real (3 con clicks o impresiones >50 en SC)
  {
    url: 'https://emeterapia.es/aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia/',
    kind: 'post',
    targetId: 'post-aprendiendo-a-ser-psicologa',
    meta: {
      title: 'Aprendiendo a ser psicóloga: mi experiencia en EME Psicología',
      slug: 'aprendiendo-a-ser-psicologa-mi-experiencia-en-eme-psicologia',
      lead: 'Reflexiones de una psicóloga en formación sobre el camino real desde la facultad hasta la consulta.',
      category: 'profesionales',
      datePublished: '2024-12-01T09:00:00.000Z',
    },
  },
  {
    url: 'https://emeterapia.es/herramientas-para-calmar-la-ansiedad/',
    kind: 'post',
    targetId: 'post-herramientas-para-calmar-la-ansiedad',
    meta: {
      title: 'Herramientas para calmar la ansiedad',
      slug: 'herramientas-para-calmar-la-ansiedad',
      lead: 'Estrategias prácticas que sí ayudan cuando la ansiedad aprieta. Sin recetas mágicas.',
      category: 'ansiedad',
      datePublished: '2025-01-15T09:00:00.000Z',
    },
  },
  {
    url: 'https://emeterapia.es/adiccion-a-las-pantallas-en-la-adolescencia/',
    kind: 'post',
    targetId: 'post-adiccion-a-las-pantallas-en-la-adolescencia',
    meta: {
      title: 'Adicción a las pantallas en la adolescencia',
      slug: 'adiccion-a-las-pantallas-en-la-adolescencia',
      lead: 'Cómo identificar el uso problemático de pantallas y qué pasos prácticos puede dar la familia.',
      category: 'infantojuvenil',
      datePublished: '2026-01-10T09:00:00.000Z',
    },
  },
  // Página legal
  {
    url: 'https://emeterapia.es/politica-privacidad/',
    kind: 'page',
    targetId: 'page-privacidad',
    meta: {
      title: 'Política de privacidad',
      slug: 'privacidad',
      lead: 'Cómo trata EME Psicología tus datos personales conforme al RGPD y la LOPDGDD.',
    },
  },
];

// ===========================================================================
// Run
// ===========================================================================

async function run() {
  console.log(`→ migración WP → Sanity (project=${projectId})`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  for (const m of PLAN) {
    console.log(`\n→ ${m.url}`);
    try {
      const html = await extractMainHtml(page, m.url);
      if (!html || html.length < 100) {
        console.warn(`  ⚠ contenido vacío o muy corto (${html.length} chars), skip`);
        continue;
      }
      const body = htmlToPortableText(html);
      console.log(`  ${body.length} bloques PortableText`);

      if (body.length < 2 && m.kind !== 'service-body') {
        console.warn(`  ⚠ body insuficiente — skipping (probablemente embed externo o post vacío)`);
        try {
          await client.delete(m.targetId);
          console.log(`  ✓ stub previo ${m.targetId} eliminado (si existía)`);
        } catch {
          /* ignora */
        }
        continue;
      }

      if (m.kind === 'service-body') {
        await client.patch(m.targetId).set({ body }).commit();
        console.log(`  ✓ ${m.targetId} body actualizado`);
      } else if (m.kind === 'post') {
        const meta = m.meta;
        if (!meta) throw new Error('post requiere meta');
        const macarena = 'therapist-macarena-espigares';
        await client.createOrReplace({
          _id: m.targetId,
          _type: 'post',
          title: meta.title,
          slug: { _type: 'slug', current: meta.slug },
          lead: meta.lead,
          body,
          category: meta.category,
          datePublished: meta.datePublished,
          author: { _type: 'reference', _ref: meta.authorRef ?? macarena },
        });
        console.log(`  ✓ post ${meta.slug} creado/actualizado`);
      } else if (m.kind === 'page') {
        const meta = m.meta;
        if (!meta) throw new Error('page requiere meta');
        await client.createOrReplace({
          _id: m.targetId,
          _type: 'page',
          title: meta.title,
          slug: { _type: 'slug', current: meta.slug },
          lead: meta.lead,
          body,
          updatedAt: new Date().toISOString().slice(0, 10),
        });
        console.log(`  ✓ page ${meta.slug} creado/actualizado`);
      }
    } catch (err) {
      console.error(`  ✖ ${m.url}: ${(err as Error).message}`);
    }
  }

  await browser.close();
  console.log('\n✓ migración completada');
}

run().catch((err: unknown) => {
  console.error('✖ migración falló:');
  console.error(err);
  process.exit(1);
});
