import { publicLessonUrl, topics } from './lesson-offers';
import { siteOrigin } from './site-seo';
import { draftSlug } from './grade7-drafts';

const escape = (value: string) => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

const topicDescriptions: Record<string, string> = {
  saknu: 'Kaip apskaičiuoti kvadratinę ar kubinę šaknį? 8 klasės pamokose rasi skaičiavimo pavyzdžių, veiksmų su šaknimis ir užduočių žinioms pasitikrinti.',
  aibiu: '8 klasės pamokose mokomės atskirti natūraliuosius, sveikuosius, racionaliuosius ir iracionaliuosius skaičius bei suprasti, kaip susijusios jų aibės.',
  laipsniu: '8 klasės laipsnių pamokose keliame skaičius kvadratu ir kubu, dauginame bei dalijame laipsnius ir užrašome skaičius standartine išraiška.',
  procentai: 'Kaip apskaičiuoti procentinį kainos pokytį? 7 klasės pamokose nagrinėjame procentus, paprastąsias ir sudėtines palūkanas.',
  nelygybes: '7 klasėje mokomės palyginti skaičius, užrašyti intervalus ir spręsti nelygybes žingsnis po žingsnio. Pažiūrėk, kada reikia apversti nelygybės ženklą.',
  priklausomybes: '7 klasėje mokomės atpažinti atvirkščiai proporcingus dydžius, skaityti jų grafikus ir spręsti tekstinius uždavinius.',
  tieses: '7 klasės geometrijos pamokose nagrinėjame susikertančiąsias ir lygiagrečiąsias tieses, jų požymius bei kirstinės sudaromus kampus.',
  daugiakampiai: '7 klasės pamokose aptariame trikampių rūšis, aukštines ir pusiaukampines bei lygiagretainio, rombo ir trapecijos savybes.',
  plotai: '7 klasės geometrijos pamokose nagrinėjame, kaip apskaičiuoti figūrų plotą ir pritaikyti ploto formules sprendžiant uždavinius.',
  apskritimai: '7 klasės pamokose aiškinamės spindulio ir skersmens ryšį, skaičiuojame apskritimo bei lanko ilgį ir skritulio plotą.',
  briaunainiai: '7 klasės erdvinės geometrijos pamokose nagrinėjame prizmių ir piramidžių sandarą, stačiosios prizmės paviršių ir tūrį.',
  sukiniai: '7 klasės geometrijos pamokose mokomės apskaičiuoti ritinio ir kūgio paviršiaus plotą bei tūrį.',
  statistika: '7 klasės statistikos pamokose mokomės kelti tyrimo klausimą, atskirti populiaciją nuo imties ir pasirinkti duomenų atrankos būdą.',
};

export function catalogRoute(pathname: string) {
  let path: string;
  try { path = decodeURIComponent(pathname); } catch { return; }
  path = path.replace(/\/+$/, '').replace(/(?:\/index\.html|\.html)$/, '');
  if (path === '/pamokos') return 'catalog';
  return topics.find(topic => path === '/' + topic.id + '-tema')?.id;
}

export function renderCatalog(route: string, teacher: boolean, active: Set<string>, purchased: Set<string>, reader=false, inClass=false) {
  const visible = (path: string) => teacher || reader || active.has(path) || purchased.has(path);
  const listed = topics.filter(topic => topic.lessons.some(lesson => visible(lesson.path)));
  const topic = topics.find(topic => topic.id === route);
  if (topic && !listed.includes(topic)) {
    return new Response('Tema nerasta.', { status: 404, headers: { 'Cache-Control': 'private, no-store' } });
  }
  const title = topic?.title ?? (teacher ? 'Pamokų valdymas' : 'Matematikos pamokos ir testai');
  const description = topic
    ? (topicDescriptions[topic.id] ?? `${topic.title} – ${topic.grade} klasės matematikos pamokos su pavyzdžiais ir testais.`)
    : 'Matematikos pamokos ir testai 6, 7 ir 8 klasėms. Pasirink klasę ir temą, kurią nori pasikartoti.';
  const canonical = siteOrigin + (topic ? `/${topic.id}-tema` : '/pamokos');
  const publicPage = !inClass && !reader && !teacher && (!topic || topic.lessons.some(lesson => active.has(lesson.path)));
  const grades = [...new Set(listed.map(topic => topic.grade))].sort();
  const count = (items: {path: string}[]) => items.filter(lesson => active.has(lesson.path)).length;
  const status = (items: {path: string}[]) => teacher
    ? `${count(items)} iš ${items.length} paskelbta`
    : `Pamokų su testais: ${items.filter(lesson => visible(lesson.path)).length}`;
  const listLessons = (group: (typeof topics)[number]) => `<ul class="lessons${teacher ? ' teacher-lessons' : ''}">${group.lessons.map((lesson, index) => {
    if (!visible(lesson.path)) return '';
    const path = escape(publicLessonUrl(lesson.path));
    const lessonTitle = escape(lesson.title);
    if (teacher) {
      const published = active.has(lesson.path);
      const draft = !published && draftSlug(lesson.path);
      const titleId = `lesson-title-${index + 1}`;
      return `<li><strong class="lesson-title" id="${titleId}">${lessonTitle}</strong>
        <div class="lesson-actions">
          <span class="lesson-status" data-publication-status>${published ? 'Paskelbta' : 'Nepaskelbta'}</span>
          <a class="action secondary" href="${path}" aria-describedby="${titleId}">${draft ? 'Redaguoti pamoką' : 'Peržiūrėti pamoką'}</a>
          <a class="action secondary" href="${path}#uzduociu-bankas" aria-describedby="${titleId}">Testo užduotys</a>
          ${draft ? `<a class="action secondary" href="/api/grade${group.grade}-drafts/${draft}/reference" aria-describedby="${titleId}">Vadovėlis</a>`
            : `<button class="action publication-action" type="button" data-publication-path="${escape(lesson.path)}"
            aria-describedby="${titleId}" aria-pressed="${published}">${published ? 'Paslėpti' : 'Paskelbti'}</button>`}
        </div></li>`;
    }
    const action = inClass || reader || lesson.free || purchased.has(lesson.path)
      ? `<a class="action free" href="${path}">Atidaryti pamoką</a>`
      : `<a class="action secondary" href="${path}">Peržiūrėti pamoką</a>`;
    return `<li><span>${lessonTitle}</span><span class="lesson-actions">${action}</span></li>`;
  }).join('')}</ul>`;
  const topicCards = (grade: number) => listed.filter(topic => topic.grade === grade).map(topic => {
    return `<article class="card topic"><div class="topic-summary"><div><h3>${escape(topic.title)}</h3>
      <p>${status(topic.lessons)}</p></div></div>
      <a class="action secondary" href="/${topic.id}-tema">Pamokų sąrašas</a></article>`;
  }).join('');
  const showPurchase = !inClass && !reader && !teacher && (topic ? [topic] : listed).some(group =>
    group.lessons.some(lesson => !lesson.free && active.has(lesson.path)));
  const purchase = showPurchase ? `<aside class="card offer inline-purchase" aria-labelledby="access-price-title">
    <h2 id="access-price-title">Prieigos kainos</h2>
    <p>Pamoką, temą ar klasę pasirinksi aktyvuodamas kodą.</p>
    <div data-code-purchase><a class="action" href="/prieiga">Įsigyti kodą</a></div>
  </aside>` : '';
  const columnClass = showPurchase ? 'columns purchase-columns' : '';
  const body = topic
    ? `<a href="/pamokos#${topic.grade}-klase">← ${topic.grade} klasės temos</a><h1>${escape(title)}</h1>
       <div class="${teacher ? 'columns teacher-topic-columns' : columnClass || 'columns'}"><section class="card"><h2>Pamokos ir testai</h2>
       ${listLessons(topic)}</section>${purchase}</div>`
    : `<section class="intro"><h1>${escape(title)}</h1>${teacher || reader || inClass ? '' : `<p>${escape(description)}</p>`}</section>
       <div class="${columnClass}"><div>
         <div class="grades" aria-label="Klasės">${grades.map(grade => `<a class="card" href="#${grade}-klase"><strong>${grade} klasė</strong></a>`).join('')}</div>
         ${grades.map(grade => `<section class="catalog-grade" id="${grade}-klase"><h2>${grade} klasės temos</h2><div class="topic-grid">${topicCards(grade)}</div></section>`).join('')}
         ${!grades.length ? '<p>Pamokos dar nepaskelbtos.</p>' : ''}
       </div>${purchase}</div>`;
  return new Response(`<!doctype html><html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)}${topic ? ` | ${topic.grade} klasės matematika` : teacher ? '' : ' | 6, 7 ir 8 klasės'} · Matematika be streso</title>
    ${publicPage ? `<meta name="description" content="${escape(description)}"><link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}<link rel="stylesheet" href="/pamoku-katalogas.css?v=inline-prices"></head>
    <body><header class="catalog-header"><nav aria-label="Pagrindinė navigacija"><a href="/" class="brand"><img src="/logo.webp" alt="Matematika be streso"></a>
    <div class="catalog-menu">
      <a class="action secondary" href="/pamokos">Pamokos ir testai</a>
      ${teacher || reader || inClass ? `<a class="action secondary" href="/api/mokausi${inClass?'/klase':''}">9 klasė</a>` : '' }
      ${reader || inClass ? `<button class="action secondary" id="${inClass?'leave-class':'leave'}">Atsijungti</button><script defer src="/mokausi.js?v=class9-2"></script>` : '<a class="action secondary" href="/prieiga#kodas">Įvesti kodą</a>'}
      ${teacher ? '<a class="action secondary" href="/?area=teacher">Mokytojo erdvė</a>' : ''}
    </div></nav></header>
    <main>${teacher ? '<p id="publication-message" role="status"></p>' : ''}${body}</main>
    <div class="page-analytics-controls"></div>
    ${showPurchase ? '<script src="/pamoku-prieiga.js?v=chapter-prices" defer></script>' : ''}
    ${teacher ? '<script type="module" src="/lesson-publication.js"></script>' : ''}</body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', ...(reader||teacher||inClass?{'X-Robots-Tag':'noindex, nofollow'}:{}) },
  });
}
