import { topics } from './lesson-offers';

const escape = (value: string) => value.replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);

export function catalogRoute(pathname: string) {
  let path: string;
  try { path = decodeURIComponent(pathname); } catch { return; }
  path = path.replace(/\/+$/, '').replace(/(?:\/index\.html|\.html)$/, '');
  if (path === '/pamokos') return 'catalog';
  return topics.find(topic => path === '/' + topic.id + '-tema')?.id;
}

export function renderCatalog(route: string, teacher: boolean, active: Set<string>, purchased: Set<string>) {
  const visible = (path: string) => teacher || active.has(path) || purchased.has(path);
  const listed = topics.filter(topic => topic.lessons.some(lesson => visible(lesson.path)));
  const topic = topics.find(topic => topic.id === route);
  if (topic && !listed.includes(topic)) {
    return new Response('Tema nerasta.', { status: 404, headers: { 'Cache-Control': 'private, no-store' } });
  }
  const title = topic?.title ?? (teacher ? 'Pamokų valdymas' : 'Matematikos pamokos ir testai');
  const grades = [...new Set(listed.map(topic => topic.grade))].sort();
  const count = (items: {path: string}[]) => items.filter(lesson => active.has(lesson.path)).length;
  const status = (items: {path: string}[]) => teacher
    ? `${count(items)} iš ${items.length} paskelbta`
    : `Pamokų su testais: ${items.filter(lesson => visible(lesson.path)).length}`;
  const listLessons = (group: (typeof topics)[number]) => `<ul class="lessons">${group.lessons.map((lesson, index) => {
    if (!visible(lesson.path)) return '';
    const path = escape(lesson.path);
    const published = active.has(lesson.path);
    const action = teacher
      ? `<a class="action secondary" href="${path}">Peržiūrėti pamoką</a>
         <span data-publication-status>${published ? 'Paskelbta' : 'Nepaskelbta'}</span>
         <button class="action secondary" type="button" data-publication-path="${path}" aria-pressed="${published}">${published ? 'Paslėpti' : 'Paskelbti'}</button>`
      : lesson.free || purchased.has(lesson.path)
        ? `<a class="action free" href="${path}">Atidaryti pamoką</a>`
        : `<a class="action secondary" href="/prieiga?tema=${group.id}&amp;pamoka=${index + 1}">1 € · 72 val.</a>`;
    return `<li><span>${escape(lesson.title)}</span><span class="lesson-actions">${action}</span></li>`;
  }).join('')}</ul>`;
  const topicCards = (grade: number) => listed.filter(topic => topic.grade === grade).map(topic => {
    const forSale = topic.lessons.some(lesson => !lesson.free && active.has(lesson.path));
    return `<article class="card topic"><div class="topic-summary"><div><h3>${escape(topic.title)}</h3>
      <p>${status(topic.lessons)}</p></div>${!teacher && forSale ? '<p class="topic-price"><span>Paskelbtos temos pamokos</span><strong>5 € / 7 dienoms</strong></p>' : ''}</div>
      <a class="action secondary" href="/${topic.id}-tema">Pamokų sąrašas</a></article>`;
  }).join('');
  const body = topic
    ? `<a href="/pamokos#${topic.grade}-klase">← ${topic.grade} klasės temos</a><h1>${escape(title)}</h1>
       <div class="columns"><section class="card"><h2>Pamokos ir testai</h2>
       ${listLessons(topic)}</section>
       ${!teacher && topic.lessons.some(lesson => !lesson.free && active.has(lesson.path))
         ? `<section class="card offer"><h2>Paskelbtos temos pamokos</h2><strong class="price">5 € · 7 dienos</strong>
            <a class="action" href="/prieiga?tema=${topic.id}&amp;planas=tema">Peržiūrėti pasiūlymą</a></section>` : ''}</div>`
    : `<section class="intro"><h1>${escape(title)}</h1>${teacher ? '' : '<p>Trumpi paaiškinimai, pavyzdžiai ir testai su patarimais.</p>'}</section>
       <div class="grades" aria-label="Klasės">${grades.map(grade => `<a class="card" href="#${grade}-klase"><strong>${grade} klasė</strong></a>`).join('')}</div>
       ${grades.map(grade => `<section class="catalog-grade" id="${grade}-klase"><h2>${grade} klasės temos</h2><div class="topic-grid">${topicCards(grade)}</div></section>`).join('')}
       ${!grades.length ? '<p>Pamokos dar nepaskelbtos.</p>' : ''}
       ${!teacher && topics.some(topic => topic.lessons.some(lesson => !lesson.free && active.has(lesson.path)))
         ? '<div class="purchase-row catalogue-purchase"><a class="action" href="/prieiga">Įsigyti prieigą</a></div>' : ''}`;
  return new Response(`<!doctype html><html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)} · Matematika be streso</title><link rel="stylesheet" href="/pamoku-katalogas.css"></head>
    <body><header><nav aria-label="Pagrindinė navigacija"><a href="/" class="brand"><img src="/logo.webp" alt="Matematika be streso"></a>
    <a href="/pamokos">Pamokos ir testai</a><a class="action secondary" href="/prieiga#kodas">Įvesti kodą</a>
    ${teacher ? '<a href="/?area=teacher">Mokytojo erdvė</a>' : ''}</nav></header>
    <main>${teacher ? '<p id="publication-message" role="status"></p>' : ''}${body}</main>
    ${teacher ? '<script type="module" src="/lesson-publication.js"></script>' : ''}</body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  });
}
