import {topics} from './lesson-offers';
import {powersLessons} from './laipsniu-pamokos';
import numberSetLessons from './aibiu-pamokos.json';
import staticSamples from './static-lesson-samples.json';
import { samplePreview } from './lesson-question-bank';
import { answerTools } from './answer-tools';

function shorten(line: string, limit: number) {
  if (line.length<=limit) return line;
  return line.slice(0,limit).replace(/\s+\S*$/u,'').trimEnd()+'…';
}

function plain(text: string) {
  return text.replace(/<[^>]*>/g, '').replace(/&(?:lt|gt|amp|nbsp);/g,
    entity => ({'&lt;':'<','&gt;':'>','&amp;':'&','&nbsp;':' '})[entity] ?? entity);
}

function sampleFor(path: string) {
  const slug = path.split('/').at(-1) ?? '';
  const tasks = samplePreview(slug);
  if (path.startsWith('/bandymai/') && Object.hasOwn(staticSamples, slug)) {
    return {lines:staticSamples[slug as keyof typeof staticSamples].lines, tasks};
  }
  if (path.startsWith('/api/laipsniu-pamoka/') && Object.hasOwn(powersLessons, slug)) {
    const lesson = powersLessons[slug as keyof typeof powersLessons];
    return {lines:lesson.blocks.slice(0,2).map(plain),tasks};
  }
  if (path.startsWith('/api/aibiu-pamoka/') && Object.hasOwn(numberSetLessons, slug)) {
    const page = numberSetLessons[slug as keyof typeof numberSetLessons];
    const lines = [...page.matchAll(/data-lesson-text="[12]"[^>]*>([\s\S]*?)<\/\w+>/g)]
      .slice(0,2).map(([,line]) => plain(line));
    return {lines,tasks};
  }
}

export function renderLockedLesson(path: string, excerpt: Record<string,string> = {}) {
  const topic = topics.find(topic => topic.lessons.some(lesson => lesson.path === path));
  const lesson = topic?.lessons.find(lesson => lesson.path === path);
  const sample = sampleFor(path);
  if (!topic || !lesson || !sample || sample.lines.length!==2 || sample.tasks.length!==5) {
    return new Response('Pamoka nerasta.',{status:404,headers:{'Cache-Control':'private, no-store'}});
  }
  const lines = sample.lines.map((line,index) => (excerpt[String(index+1)] ?? line)
    .replace(/\[\[(-?\d{1,12}\/\d{1,12}|(?:\d{1,12}|\p{L})\^-?\d{1,4})\]\]/gu,'$1'))
    .filter(line => line.trim())
    .map((line,index) => shorten(line.trim(),index===0?520:360));
  const escape = (value: string) => value.replace(/[&<>"']/g, character =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]!);
  return new Response(`<!doctype html><html lang="lt"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(lesson.title)} · Matematika be streso</title>
    <link rel="stylesheet" href="/pamoku-katalogas.css?v=practice-v3"></head>
    <body><header><nav aria-label="Pagrindinė navigacija"><a class="brand" href="/"><img src="/logo.webp" alt="Matematika be streso"></a>
      <a href="/${topic.id}-tema">${topic.grade} klasė · ${escape(topic.title)}</a></nav></header>
    <main id="locked-lesson" data-lesson="${escape(path)}"><h1>${escape(lesson.title)}</h1>
      <div class="locked-grid"><div>
        <section class="card locked-sample" aria-label="Pamokos ištrauka"><div class="locked-excerpt">${lines.map(line=>`<p>${escape(line)}</p>`).join('')}</div>
          <div class="locked-fade" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        </section>
        <section class="card locked-unlock">
          <form id="lesson-unlock"><label for="lesson-code">Įveskite kodą</label>
            <div class="locked-actions"><input id="lesson-code" autocomplete="off" maxlength="32" spellcheck="false" required placeholder="Prieigos kodas">
            <button class="action" type="submit">Atidaryti pamoką</button></div>
            <p class="locked-message" id="lesson-code-status" role="status"></p>
          </form>
          <a class="action secondary" href="/prieiga">Įsigyti kodą</a>
        </section>
      </div><section class="card" aria-labelledby="self-check-title">
        <h2 id="self-check-title">Pasitikrink žinias</h2><p>5 nemokamos užduotys</p>
        <form id="lesson-self-check">${sample.tasks.map(({expression,answer,solution},i) =>
          `<div class="locked-question">
            <label for="locked-answer-${i}">${escape(expression)}</label>
            <input id="locked-answer-${i}" type="text" aria-describedby="locked-result-${i}" autocomplete="off" maxlength="32" required data-answer="${escape(answer)}">
            ${answerTools(answer) ? `<div class="quiz-keys" data-pad="${escape(JSON.stringify(answerTools(answer)))}"></div>` : ''}
            <span class="locked-result" aria-live="polite" id="locked-result-${i}" data-steps="${escape(solution)}"></span>
          </div>`).join('')}
          <button class="action" type="submit">Patikrinti atsakymus</button>
        </form>
        <button class="action secondary" id="lesson-retry" type="button" hidden>Pabandyk dar kartą!</button>
      </section></div>
    </main><div class="page-analytics-controls locked-analytics-controls"></div><script type="module" src="/locked-lesson.js?v=practice-v3"></script></body></html>`,{
    headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'},
  });
}
