import layouts from './grade7-layout.json';

// Only our headings, line offsets and percentage crop rectangles are in source
// control. Neither the lesson text nor the page images are bundled with the app.
type Crop = [number, number, number, number, string, number, [number,number,number,number]?];
type Figure = Crop | 'square' | 'cube' | null;
type Layout = {lines: number; page: number[] | null; sections: [string, number, ...Figure[]][]};
type Section = {heading: string; text: string; figures: Figure[]};
export type Edition = {
  slug: string; private: boolean; page: number[] | null; sections: Section[];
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
    figures: draft.pages ? figures : [],
  }));
  // This lesson has no scanned page. Its two worked examples use
  // a square and a cube, each with a side of four equal units.
  if (id === '2.1') {
    sections[0].figures = ['square'];
    sections[2].figures = ['cube'];
  }
  if (draft.example) sections.push({heading:'Užduoties pavyzdys', text:draft.example, figures:[]});
  return {slug, private:true, page:layout.page, sections};
}

function escape(value: string) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

function figure(edition: Edition, crop: Figure) {
  // Retain original slot numbers for user uploads even without a private page.
  if (!edition.private || !crop) return '<div class="diagram" style="display:none" hidden></div>';
  if (typeof crop === 'string') {
    const cube = crop === 'cube';
    const alt = cube ? 'Kubas, sudarytas iš 64 vienodų kubelių' : 'Kvadratas iš 16 vienodų kvadratėlių';
    const face = '<rect width="100" height="100"/><path d="M25 0v100 M50 0v100 M75 0v100 M0 25h100 M0 50h100 M0 75h100" fill="none"/>';
    const depth = cube ? '<g fill="#e1eff8" transform="translate(0 40) matrix(1 0 .55 -.4 0 0)">'+face+'</g>' +
      '<g fill="#a0c6df" transform="translate(100 40) matrix(.55 -.4 0 1 0 0)">'+face+'</g>' : '';
    return '<svg class="diagram" role="img" aria-label="'+alt+'" data-width="36" style="display:block;width:100%;max-width:36%;height:auto" viewBox="'+
      (cube ? '-2 -2 159 144' : '-12 28 124 124')+'"><g stroke="#345c80" stroke-width="1.3">'+depth+
      '<g fill="#cee4f3" transform="translate(0 40)">'+face+'</g></g></svg>';
  }
  if (!edition.page) return '';
  const [w,h] = edition.page;
  const [x,y,width,height,alt,size,mask] = crop;
  // A few adjacent diagrams touch the text or the figure below.
  const cover = mask ? `<rect x="${(x+width*mask[0]/100)*w/100}" y="${(y+height*mask[1]/100)*h/100}"
    width="${width*mask[2]*w/10000}" height="${height*mask[3]*h/10000}" fill="white"/>` : '';
  const view = [x*w, y*h, width*w, height*h].map(n => n/100).join(' ');
  return `<svg class="diagram" role="img" aria-label="${escape(alt)}" data-width="${size}"
    viewBox="${view}" style="display:block;width:100%;max-width:${size}%;height:auto;overflow:hidden">
    <image href="/api/grade7-drafts/${edition.slug}/page/0" width="${w}" height="${h}"/>${cover}
  </svg>`;
}

export function renderEdition(edition: Edition) {
  return edition.sections.map(({heading,text,figures},i) =>
    `<section style="overflow-wrap:anywhere"><h2 data-lesson-text="${2*i+1}">${escape(heading)}</h2>` +
    `<p data-lesson-text="${2*i+2}">${escape(text).replace(/^(Užuomina|Sprendimas|Atsakymas)\./gm,'<strong>$1.</strong>')}</p>` +
    figures.map(crop => figure(edition,crop)).join('') + '</section>'
  ).join('\n');
}

export function referenceView(slug: string, draft: Draft) {
  return `<!doctype html><html lang="lt"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Vadovėlis · Matematika be streso</title>
  <link rel="stylesheet" href="/bandymai/temu-pamokos.css"></head>
  <body><main><a href="/pamokos/${slug}">← Grįžti į pamoką</a>
  <section><h2>${escape(draft.source)}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${escape(draft.reference)}</p></section>
  ${Array.from({length:draft.pages}, (_,i) =>
    `<img style="width:100%" loading="lazy" src="/api/grade7-drafts/${slug}/page/${i}" alt="Vadovėlio iliustracija ${i+1}">`).join('')}
  </main></body></html>`;
}
