import {topics} from './lesson-offers';
import {powersLessons} from './laipsniu-pamokos';
import numberSetLessons from './aibiu-pamokos.json';
import staticSamples from './static-lesson-samples.json';

type Question = {expression: string; answer: string};
type Sample = {lines: string[]; tasks: string[][]};

function plain(text: string) {
  return text.replace(/<[^>]*>/g, '').replace(/&(?:lt|gt|amp|nbsp);/g,
    entity => ({'&lt;':'<','&gt;':'>','&amp;':'&','&nbsp;':' '})[entity] ?? entity);
}

function sampleFor(path: string): Sample | undefined {
  const slug = path.split('/').at(-1) ?? '';
  if (path.startsWith('/bandymai/') && Object.hasOwn(staticSamples, slug)) {
    return staticSamples[slug as keyof typeof staticSamples];
  }
  if (path.startsWith('/api/laipsniu-pamoka/') && Object.hasOwn(powersLessons, slug)) {
    const lesson = powersLessons[slug as keyof typeof powersLessons];
    return {lines:lesson.blocks.slice(0,2).map(plain),
      tasks:lesson.questions.slice(0,5).map(({expression,answer}) => [expression,answer])};
  }
  if (path.startsWith('/api/aibiu-pamoka/') && Object.hasOwn(numberSetLessons, slug)) {
    const page = numberSetLessons[slug as keyof typeof numberSetLessons];
    const lines = [...page.matchAll(/data-lesson-text="[12]"[^>]*>([\s\S]*?)<\/\w+>/g)]
      .slice(0,2).map(([,line]) => plain(line));
    const payload = page.match(/<script[^>]*id="questions"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    if (payload) {
      const questions: Question[] = JSON.parse(payload);
      return {lines,tasks:questions.slice(0,5).map(({expression,answer}) => [expression,answer])};
    }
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
    .filter(line => line.trim());
  const escape = (value: string) => value.replace(/[&<>"']/g, character =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]!);
  return new Response(`<!doctype html><html lang="lt"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(lesson.title)} · Matematika be streso</title>
    <link rel="stylesheet" href="/pamoku-katalogas.css"></head>
    <body><header><nav aria-label="Pagrindinė navigacija"><a class="brand" href="/"><img src="/logo.webp" alt="Matematika be streso"></a>
      <a href="/${topic.id}-tema">${topic.grade} klasė · ${escape(topic.title)}</a></nav></header>
    <main id="locked-lesson" data-lesson="${escape(path)}"><h1>${escape(lesson.title)}</h1>
      <div class="locked-grid"><div>
        <section class="card locked-sample" aria-label="Pamokos ištrauka">${lines.map(line=>`<p>${escape(line)}</p>`).join('')}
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
        <form id="lesson-self-check">${sample.tasks.map(([expression,answer],i) =>
          `<label><span>${escape(expression)}</span><input type="text" aria-label="${i+1} užduotis · ${escape(expression)}" autocomplete="off" maxlength="32" required data-answer="${escape(answer)}"></label>`).join('')}
          <button class="action" type="submit">Patikrinti atsakymus</button>
        </form><p class="locked-message" id="lesson-score" role="status"></p>
      </section></div>
    </main><script type="module" src="/locked-lesson.js"></script></body></html>`,{
    headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'},
  });
}
