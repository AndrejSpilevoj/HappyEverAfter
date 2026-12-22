import { partTwoLessons, partTwoTitles } from './astunta/lessons';
import { renderEdition, type Edition, type OriginalImage } from './grade7-sections';
import equalExponents from './laipsniai/vienodi-rodikliai.json';
import { diagrams } from './septinta/diagrams';
import procentai from './septinta/procentai';
import nelygybes from './septinta/nelygybes';
import priklausomybes from './septinta/priklausomybes';
import tieses from './septinta/tieses';
import daugiakampiai from './septinta/daugiakampiai';
import plotai from './septinta/plotai';
import apskritimai from './septinta/apskritimai';
import briaunainiai from './septinta/briaunainiai';
import sukiniai from './septinta/sukiniai';
import statistika from './septinta/statistika';
import lesson1 from './laipsniai/kvadratas-ir-kubas.json';
import lesson2 from './laipsniai/laipsnio-pagrindas.json';
import lesson3 from './laipsniai/laipsniu-daugyba.json';
import lesson4 from './laipsniai/laipsniu-dalyba.json';
import lesson5 from './laipsniai/laipsnio-kelimas.json';
import lesson6 from './laipsniai/nulinis-neigiamas-rodiklis.json';
import lesson7 from './laipsniai/sveikieji-rodikliai.json';
import lesson8 from './laipsniai/standartine-israiska.json';

const topicTitles: Record<string, string> = {
  ...partTwoTitles,
  "procentai": "Procentai",
  "nelygybes": "Nelygybės",
  "priklausomybes": "Atvirkštinis proporcingumas",
  "tieses": "Tiesės",
  "daugiakampiai": "Trikampiai ir keturkampiai",
  "plotai": "Daugiakampių plotai",
  "apskritimai": "Apskritimas ir skritulys",
  "briaunainiai": "Prizmės ir piramidės",
  "sukiniai": "Ritinys ir kūgis",
  "statistika": "Statistinis tyrimas"
};

export const powersLessons = {
  ...partTwoLessons,
  ...procentai,
  ...nelygybes,
  ...priklausomybes,
  ...tieses,
  ...daugiakampiai,
  ...plotai,
  ...apskritimai,
  ...briaunainiai,
  ...sukiniai,
  ...statistika,
  'kvadratas-ir-kubas': lesson1,
  'laipsnio-pagrindas': lesson2,
  'laipsniu-daugyba': lesson3,
  'laipsniu-dalyba': lesson4,
  'vienodi-rodikliai': equalExponents,
  'laipsnio-kelimas': lesson5,
  'nulinis-neigiamas-rodiklis': lesson6,
  'sveikieji-rodikliai': lesson7,
  'standartine-israiska': lesson8,
};

export function renderPowersLesson(slug: keyof typeof powersLessons, edition?: Edition, originals?: OriginalImage[]) {
  const lesson = powersLessons[slug];
  const title = lesson.title.replace(/^\d+(?:\.\d+)*\.\s+/, '');
  const prefix = slug.split("-")[0];
  const topicId = Object.hasOwn(topicTitles, prefix) ? prefix : "laipsniu";
  const grade = Object.hasOwn(partTwoTitles, topicId) ? 8 : 7;
  const topicTitle = topicTitles[topicId] || "Laipsniai";
  const workedQuiz = Object.hasOwn(partTwoLessons, slug);
  const grid = '<div class="diagram" role="img" aria-label="Trys eilės po tris plyteles"><span class="grid" style="--n:3;--size:108px">' + '<i></i>'.repeat(9) + '</span></div>';
  const sections = edition ? renderEdition(edition, originals) : lesson.blocks.map((text, index) => {
    const heading = index % 2 === 0;
    const tag = heading ? 'h2' : 'p';
    const visual = slug === 'kvadratas-ir-kubas' && index === 1 ? grid : index === 1 ? (diagrams[slug] || '') : '';
    return (heading ? '<section>' : '') + `<${tag} data-lesson-text="${index+1}">${text}</${tag}>` + visual + (heading ? '' : '</section>');
  }).join('\n');
  return `<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title} · Matematika be streso</title>
<link rel="stylesheet" href="/bandymai/temu-pamokos.css${workedQuiz ? '?v=worked-v2' : ''}"><link rel="stylesheet" href="/bandymai/lesson-navigation.css"></head>
<body><header class="lesson-site-header"><nav aria-label="Pagrindinė navigacija"><a class="lesson-brand" href="/"><img src="/logo.webp" alt="Matematika be streso"></a><a href="/pamokos">Pamokos ir testai</a><a href="/prieiga#kodas">Įvesti kodą</a><a href="/?area=teacher" data-teacher-link hidden>Mokytojo erdvė</a></nav></header><main><header><a href="/${topicId}-tema">← ${topicTitle}</a><p><small>${grade} klasė · ${topicTitle}</small></p><h1>${title}</h1></header>
${sections}<button id="start" class="primary">PASITIKRINK</button>
<div id="history"></div><section id="quiz" hidden><h2 id="heading" tabindex="-1"></h2><div id="exercise"><p id="prompt"></p><p class="math" id="expression"></p><form id="form"><label for="answer">Tavo atsakymas</label><span class="answer-box"><input id="answer" type="text" required autocomplete="off" maxlength="32"><span id="confetti" aria-hidden="true"></span></span> <button class="primary" id="check">Tikrinti</button></form></div><div id="attempts"></div><p id="feedback" role="status"></p><div class="actions"><button id="solution" hidden>Rodyti sprendimą</button><button id="next" hidden>Toliau</button><button id="retry" hidden>Pakartoti klaidas</button><button id="again" hidden>Naujas testas</button></div></section></main><script src="/bandymai/temu-testas.js?v=${workedQuiz ? 'worked-v2' : 'bank-v1'}" defer></script><script src="/lesson-preview.js" defer></script><script src="/lesson-editor.js?v=${grade === 8 ? 'inline8-v1' : edition ? 'inline7-v2' : 'bank-v1'}" data-grade="${grade}" data-lesson="${slug}"${workedQuiz ? ' data-worked-quiz="true"' : ''}${edition ? ` data-edition="inline7-${slug}"` : ''} defer></script></body></html>`;
}
