import grade7 from './grade7-layout.json';
import grade8 from './grade8-layout.json';
import vectors from './grade8-art/vektoriai.json';
import plane from './grade8-art/plokstumos.json';
import space from './grade8-art/erdviniai.json';
import data from './grade8-art/duomenys.json';
import numbers from './grade7-art/numbers.json';
import geometry from './grade7-art/geometry.json';
import measurements from './grade7-art/measurements.json';
import solids from './grade7-art/solids.json';

// Store drawing IDs in the layout and in new releases. Each key denotes one
// original image slot, including related drawings compared side by side.
type Artwork = {alt: string; width: number; height: number; svg: string};
const drawings: Record<string, Artwork> = {...numbers, ...geometry, ...measurements, ...solids, ...vectors, ...plane, ...space, ...data};
const layouts = {...grade7, ...grade8};
type Layout = {lines: number; sections: [string, number, ...string[]][]};
type Section = {heading: string; text: string; figures: (string | null)[]};
export type OriginalImage = {slot: number; width: number; removed: number; replaced: number};
export type Edition = {
  slug: string; private: boolean; sections: Section[];
};
export type Draft = {
  text: string; reference: string; example: string; source: string; pages: number;
};

export function buildEdition(slug: string, id: string, draft: Draft): Edition {
  const layout = (layouts as unknown as Record<string, Layout>)[id];
  const lines: string[] = [];
  for (const line of draft.text.split(/\r?\n/)) {
    if (line.trim()) lines.push(line);
    else if (lines.length) lines[lines.length - 1] += '\n';
  }
  // An older flat-editor revision can have a different number of lines.
  // Never drop or duplicate the teacher's paragraphs.
  const start = (offset: number) => Math.round(lines.length * offset / layout.lines);
  const sections: Section[] = layout.sections.map(([heading, offset, ...figures], i) => ({
    heading,
    text: lines.slice(start(offset), start(layout.sections[i+1]?.[1] ?? layout.lines)).join('\n').trim(),
    figures,
  }));
  if (draft.example) sections.push({heading:'Užduoties pavyzdys', text:draft.example, figures:[]});
  return {slug, private:true, sections};
}

function escape(value: string) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

function figure(slug: string, key: string | null, slot: number, saved?: OriginalImage) {
  // A removed image or a pre-redraw release still reserves its slot. Never
  // substitute a drawing for a teacher's upload, even before the editor loads.
  const art = key && Object.hasOwn(drawings, key) ? drawings[key] : undefined;
  if (saved?.replaced && !saved.removed) {
    return '<img class="diagram lesson-original-replacement" data-replacement src="/api/lesson-images/inline7-' +
      escape(slug) + '/original/' + slot + '" alt="' + escape(art?.alt ?? '') +
      '" style="display:block;max-width:' + saved.width + '%;height:auto">';
  }
  if (!art || saved?.removed) return '<div class="diagram" style="display:none" hidden></div>';
  // The lesson column is 766px when fully expanded. Let small screens use
  // the available width until the teacher explicitly chooses a percentage.
  const width = saved?.width ?? Math.round(100 * art.width / 766);
  const limit = saved ? width+'%' : 'min(100%,' + art.width + 'px)';
  // A separate SVG image document isolates the lettering and gradient IDs
  // from page styles and other diagrams. No public asset URL or page fetch.
  return '<img class="diagram" data-width="' + width + '" width="' + art.width +
    '" height="' + art.height + '" alt="' + escape(art.alt) +
    '" style="display:block;width:100%;max-width:' + limit + ';height:auto"' +
    ' src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art.svg) + '">';
}

export function renderEdition(edition: Edition, originals: OriginalImage[] = []) {
  let slot = 0;
  return edition.sections.map(({heading,text,figures},i) =>
    `<section style="overflow-wrap:anywhere"><h2 data-lesson-text="${2*i+1}">${escape(heading)}</h2>` +
    `<p data-lesson-text="${2*i+2}">${escape(text).replace(/^(Užuomina|Sprendimas|Atsakymas)\./gm,'<strong>$1.</strong>')}</p>` +
    figures.map(key => {
      slot++;
      return figure(edition.slug, key, slot, originals.find(image => image.slot === slot));
    }).join('') + '</section>'
  ).join('\n');
}

export function referenceView(slug: string, draft: Draft, grade = 7) {
  return `<!doctype html><html lang="lt"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Vadovėlis · Matematika be streso</title>
  <link rel="stylesheet" href="/bandymai/temu-pamokos.css"></head>
  <body><main><a href="/pamokos/${slug}">← Grįžti į pamoką</a>
  <section><h2>${escape(draft.source)}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(draft.reference)}</p></section>
  ${Array.from({length:draft.pages}, (_,i) =>
    `<img style="width:100%" loading="lazy" src="/api/grade${grade}-drafts/${slug}/page/${i}" alt="Vadovėlio iliustracija ${i+1}">`).join('')}
  </main></body></html>`;
}
