// Small, self-contained diagrams of the givens. All questions also work as plain text.
export type QuizFigure = { svg: string; alt: string };
const ink = '#264761', blue = '#19678a', teal = '#157561', rust = '#ad482a';
const sky = '#e4f2fb', mint = '#dcf3ea';
const fmt = (n: number) => String(n).replace('.', ',').replace('-', '−');
const pos = (n: number) => Math.round(n * 10) / 10;
const escapeText = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function picture(height: number, alt: string, content: string): QuizFigure {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="${height}" viewBox="0 0 360 ${height}" fill="none" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  return {svg, alt};
}
const path = (d: string, color = ink, width = 2, fill = 'none') =>
  `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
const label = (x: number, y: number, text: string, color = ink, size = 18) => !text ? '' :
  `<text x="${pos(x)}" y="${pos(y)}" fill="${color}" font-family="Arial, sans-serif" font-weight="600" font-size="${size}" text-anchor="middle">${escapeText(text)}</text>`;
const dot = (x: number, y: number, color = ink) =>
  `<circle cx="${x}" cy="${y}" r="3.5" fill="${color}"/>`;

// Each row is a directed segment on the same number line. Blank names hide a label.
type Arrow = [from: number, to: number, startLabel: string, endLabel: string];
export function arrows(...rows: Arrow[]) {
  const ends = rows.flatMap(([a,b]) => [a,b]);
  const min = Math.min(...ends), max = Math.max(...ends);
  const x = (n: number) => pos(32 + 296 * (n - min) / (max - min));
  const baseline = 60 * rows.length + 8;
  let content = path(`M18 ${baseline} H342`,'#90a9bb',1.5);
  for (let n = min; n <= max; n++) {
    const named = ends.includes(n);
    const tick = named ? 6 : 3;
    content += path(`M${x(n)} ${baseline-tick} v${tick*2}`,'#7794a9',1.5);
    if (named) content += label(x(n), baseline+25, fmt(n));
  }
  rows.forEach(([a,b,start,end],i) => {
    const color = i ? teal : blue;
    const y = 40 + i * 60, head = 11 * Math.sign(b - a);
    content += `<path d="M${x(a)} ${y} V${baseline} M${x(b)} ${y} V${baseline}" stroke="${color}" opacity=".45" stroke-dasharray="3 4"/>`;
    content += label(x(a), y-14, start,color) + label(x(b), y-14,end,color);
    content += dot(x(a),y,color) + path(`M${x(a)} ${y} H${x(b)-head}`,color,3);
    content += path(`M${x(b)} ${y} l${-head} -6 v12 Z`,color,1,color);
  });
  return picture(baseline+34,rows.map(([a,b,start,end]) => `${start}(${fmt(a)}) → ${end}(${fmt(b)})`).join('. '),content);
}

export function rightTriangle(base: number, height: number, labels: [string,string,string], mark30 = false) {
  const scale = Math.min(196 / base, 148 / height);
  const w = pos(scale * base), h = pos(scale * height);
  const x = pos(190 - w/2), y = pos(35+h);
  const [a,b,c] = labels;
  const r = Math.min(13,Math.round(h/3),Math.round(w/3));
  let content = path(`M${x} 35 V${y} h${w} Z`,blue,2.5,sky);
  content += path(`M${x} ${y-r} h${r} v${r}`,teal);
  content += label(x+w/2,y+26,a) + label(x-43,y-h/2+6,b);
  content += label(x+w/2+35,y-h/2-17,c,c.includes('?')?rust:ink);
  if (mark30) {
    content += path(`M${x+w-34} ${y} a34 34 0 0 1 4.56 -17`,rust,2);
    content += label(x+w-66,y-10,'30°',rust);
  }
  return picture(y+36,`Statusis trikampis. Statiniai ${a || 'nepažymėta'} ir ${b || 'nepažymėta'}, įžambinė ${c || 'nepažymėta'}.${mark30?' Dešinėje 30° kampas.':''}`,content);
}

export function roundSolid(type: 'cone'|'cylinder'|'sphere', radius: string, height = '') {
  const sphere = type === 'sphere', cone = type === 'cone';
  const y = sphere ? 99 : 157, x = 155, r = 83;
  const ellipse = (cy: number, fill: string) =>
    `<ellipse cx="${x}" cy="${cy}" rx="${r}" ry="23" stroke="${blue}" stroke-width="2.2" fill="${fill}"/>`;
  let content = sphere
    ? `<circle cx="${x}" cy="${y}" r="${r}" stroke="${blue}" stroke-width="2.4" fill="${sky}"/>`
    : path(cone ? 'M72 157 L155 18 L238 157' : 'M72 157 V36 H238 V157',blue,2.4,sky);
  if (!sphere && !cone) content += ellipse(36,mint);
  content += path(`M72 ${y} a83 23 0 0 0 166 0`,blue,2.3,sphere?'none':sky);
  content += `<path d="M72 ${y} a83 23 0 0 1 166 0" stroke="${blue}" stroke-width="1.7" stroke-dasharray="5 5"/>`;
  if (!sphere) {
    const top = cone ? 18 : 36;
    content += `<path d="M155 ${top} V157" stroke="${teal}" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    content += path('M155 147 h10 v10',teal,1.5) + dot(x,top,teal);
    if (height) content += path('M34 93 H149',teal,1.2) + label(cone ? 61 : 34,84,height,teal);
  }
  content += path(`M155 ${y} h83`,rust,3) + dot(x,y) + dot(238,y,rust);
  content += label(296,y+5,radius,rust);
  const kind = {sphere:'Rutulys',cone:'Kūgis',cylinder:'Ritinys'}[type];
  return picture(199, [kind,radius,height].filter(Boolean).join('. '),content);
}

export function boxPlot(values: [number,number,number,number,number], unit = '') {
  const [min,q1,median,q3,max] = values;
  const x = (n: number) => pos(32 + 296 * (n-min) / (max-min));
  let content = path('M32 29 V65 M32 47 H328 M328 29 V65',blue,2.5);
  content += path(`M${x(q1)} 19 H${x(q3)} V75 H${x(q1)} Z`,blue,2.5,sky);
  content += path(`M${x(median)} 19 V75`,rust,3.5);
  let prev = -100, stagger = false;
  for (const n of values) {
    stagger = x(n) - prev < 44 && !stagger;
    const bottom = stagger ? 110 : 88;
    content += path(`M${x(n)} 78 V${bottom}`,'#90a9bb',1.5);
    content += label(x(n),bottom+18,fmt(n));
    prev = x(n);
  }
  content += label(180,151,unit,teal);
  return picture(unit ? 162 : 138,`Stačiakampė diagrama su „ūsais“. Iš kairės į dešinę ${values.map(fmt).join(', ')} ${unit}.`,content);
}

function columns(edges: number[], heights: number[], unit: string, density: boolean) {
  const axis = density ? 'Dažnio tankis' : 'Dažnis';
  const max = Math.max(...heights);
  const x = (n: number, i: number) => pos(28 + 304 * (density ?
    (n-edges[0])/(edges[edges.length-1]-edges[0]) : i/heights.length));
  const points = edges.map(x);
  let content = label(85,19,axis,ink,17);
  content += path('M28 34 V158 H338','#90a9bb',1.6);
  heights.forEach((value,i) => {
    const gap = density ? 0 : 6;
    const lo = points[i]+gap, hi = points[i+1]-gap, y = pos(158-104*value/max);
    const color = i%2 ? teal : blue;
    content += path(`M${lo} 158 V${y} H${hi} V158 Z`,color,2,i%2 ? mint : sky);
    content += label((lo+hi)/2,y-7,fmt(value),color);
    if (!density) content += label((lo+hi)/2,182,`[${fmt(edges[i])};${fmt(edges[i+1])})`,ink,edges[i]>=100?14:16);
  });
  if (density) points.forEach((p,i) => {
    content += path(`M${p} 158 v6`,ink,1.5) + label(p,182,fmt(edges[i]));
  });
  content += label(180,206,unit,teal,17);
  const readings = heights.map((v,i)=> `[${fmt(edges[i])}; ${fmt(edges[i+1])}) ${unit} – ${fmt(v)}`);
  return picture(unit ? 216 : 193,axis + '. ' + readings.join('. '),content);
}
export const histogram = (edges: number[], heights: number[], unit = '') => columns(edges,heights,unit,true);
export const bars = (edges: number[], counts: number[], unit = '') => columns(edges,counts,unit,false);
