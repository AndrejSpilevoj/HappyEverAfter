(() => {
'use strict';
const {lesson, workedQuiz} = document.querySelector('script[data-lesson]').dataset;
const explainOnMistake = workedQuiz !== 'false';
const endpoint = '/api/lesson-test/' + encodeURIComponent(lesson) + '/';
const rotationKey = 'quiz-bank-rotation:' + lesson;
let revision, preview = false, pending = false, lastAnswer;
const el=id=>document.getElementById(id);
let questions=[],index=0,missed=[];
const status = document.createElement('p');
status.setAttribute('role', 'status');
status.id = 'lesson-test-status';
el('start').after(status);
el('answer').maxLength = 32;

async function request(action, body, isPreview = preview) {
 const response = await fetch(endpoint + action, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({...body, preview: isPreview}),
 });
 const result = await response.json();
 if (!response.ok) throw Object.assign(new Error(result.error), {status: response.status});
 return result;
}
function line(tag,text){
 const node=document.createElement(tag);
 // Render worksheet blanks without interpreting any quiz text as HTML.
 const parts = text.split('□');
 parts.forEach((part, index) => {
  if (index) {
   const box = document.createElement('span');
   box.className = 'missing-value';
   box.setAttribute('role', 'img');
   box.setAttribute('aria-label', 'Trūkstama reikšmė');
   node.append(box);
  }
  node.append(part);
 });
 return node;
}
function promptLine(question){
 const p = line('p',question.expression);
 if (explainOnMistake && question.figure) {
  const img = document.createElement('img');
  img.className = 'quiz-figure';
  img.alt = question.figure.alt;
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(question.figure.svg);
  p.append(img);
 }
 return p;
}
function recordAnswer(value,correct){
 const message = correct ? ' ✓ Teisingai.' : explainOnMistake ? ' – neteisingai.' : ' – pabandyk dar kartą.';
 el('attempts').append(line('p','Tavo atsakymas: '+value+message));
}
function keepQuestion(){
 const card=document.createElement('section');
 const expression=promptLine(questions[index]);
 expression.className='math';
 card.append(line('h2',el('heading').textContent),expression,...Array.from(el('attempts').children),line('p',el('feedback').textContent));
 el('history').append(card);
}
const keyboard = document.createElement('div');
keyboard.className = 'quiz-keys';
el('form').after(keyboard);
function showKeys(question) {
 keyboard.replaceChildren();
 keyboard.hidden = !question.pad;
 if (!question.pad) return;
 import('/quiz-keys.js?v=1').then(({attachKeys}) => {
  if (questions[index] !== question || keyboard.hidden) return;
  keyboard.replaceChildren();
  attachKeys(keyboard,el('answer'),question.pad);
 }).catch(() => {
  if (questions[index] === question) keyboard.textContent = question.pad.note;
 });
}
function show(retry = false){
 const q=questions[index];
 lastAnswer = undefined;
 showKeys(q);
 el('heading').textContent='Užduotis '+(index+1)+' iš '+questions.length;
 el('expression').replaceChildren(...promptLine(q).childNodes);
 if (!retry) el('attempts').replaceChildren();
 el('answer').value='';el('answer').disabled=false;el('check').hidden=false;
 el('next').hidden=true;el('solution').hidden=true;el('feedback').textContent='';
 el('answer').focus({preventScroll:true});
 el('quiz').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function begin(items){
 if(questions.length){
  const summary=document.createElement('section');
  summary.append(line('h2','Testas baigtas'),line('p',el('feedback').textContent));
  el('history').append(summary);
 }
 questions=items;index=0;missed=[];el('quiz').hidden=false;el('start').hidden=true;
 el('exercise').hidden=false;el('again').hidden=true;el('retry').hidden=true;show();
}
function finishQuestion(){keyboard.hidden=true;el('answer').disabled=true;el('check').hidden=true;el('solution').hidden=true;el('next').hidden=false;el('next').focus();}
function celebrateAnswer() {
 keyboard.hidden=true;
 if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  advance();
  return;
 }
 const layer = el('confetti');
 const sweep = document.createElement('span');
 sweep.className = 'answer-sweep';
 el('answer').readOnly = true;
 el('check').disabled = true;
 el('solution').hidden = true;
 layer.append(sweep);
 window.setTimeout(() => {
  sweep.remove();
  el('answer').readOnly = false;
  el('check').disabled = false;
  advance();
 }, 650);
}
async function answer(raw, showSolution = false) {
 if (pending || el('check').disabled || el('answer').disabled || !raw) return;
 pending = true;
 el('answer').readOnly = true;
 try {
  const result = await request('answer', {id: questions[index].id, revision, answer: raw, showSolution: showSolution || explainOnMistake});
  if (result.message) {
   el('feedback').textContent = result.message;
   return;
  }
  if (showSolution) {
   el('feedback').textContent = 'Peržiūrėtas sprendimas. ' + result.solution;
   finishQuestion();
   return;
  }
  recordAnswer(raw, result.correct);
  if (result.correct) {
   el('feedback').textContent = 'Teisingai! ' + result.solution;
   celebrateAnswer();
   return;
  }
  const q = questions[index];
  if (!missed.includes(q)) {
   missed.push(q);
   if (!explainOnMistake) el('attempts').append(line('p', 'Patarimas: ' + result.hint));
  }
  if (explainOnMistake) {
   el('feedback').textContent = 'Kaip spręsti?\n' + result.solution;
   finishQuestion();
   el('solution').textContent = 'Bandyti dar kartą';
   el('solution').hidden = false;
   return;
  }
  lastAnswer = raw;
  el('feedback').textContent = result.hint;
  el('solution').hidden = false;
  el('answer').select();
 } catch (error) {
  el('feedback').textContent = error.status === 409
   ? error.message : 'Nepavyko patikrinti atsakymo. Pabandyk dar kartą.';
  if (error.status === 409) {
   el('exercise').hidden = true;
   el('solution').hidden = true;
   el('again').hidden = false;
  }
 } finally {
  pending = false;
  if (!el('check').disabled) el('answer').readOnly = false;
 }
}
el('form').onsubmit = event => {
 event.preventDefault();
 answer(el('answer').value.trim());
};
el('solution').onclick = () => {
 if (pending) return;
 if (explainOnMistake) show(true);
 else return answer(lastAnswer, true);
};
function advance(){
 keepQuestion();
 if(++index<questions.length){show();return;}
 el('solution').hidden=true;el('heading').textContent='Testas baigtas';el('exercise').hidden=true;el('next').hidden=true;
 el('feedback').textContent='Iš pirmo karto teisingai atlikta užduočių: '+(questions.length-missed.length)+' iš '+questions.length+'.';
 el('again').hidden=false;el('retry').hidden=!missed.length;el('heading').focus();
}
el('next').onclick=advance;
async function start(isPreview) {
 if (pending || el('check').disabled) return;
 pending = true;
 status.textContent = '';
 let previous = [];
 if (!isPreview) {
  try {
   const saved = JSON.parse(sessionStorage.getItem(rotationKey));
   if (Array.isArray(saved)) previous = saved;
  } catch {}
 }
 try {
  const round = await request('start', {seen: previous}, isPreview);
  if (!isPreview) {
   const ids = round.questions.map(question => question.id);
   try {
    sessionStorage.setItem(rotationKey, JSON.stringify([...new Set([...ids, ...previous])].slice(0, 1000)));
   } catch {}
  }
  if (isPreview !== preview || (questions.length && index < questions.length)) {
   questions = [];
   el('history').replaceChildren();
  }
  preview = isPreview;
  revision = round.revision;
  status.textContent = preview ? 'Testo peržiūra. Rezultatai nesaugomi.' : '';
  begin(round.questions);
 } catch (error) {
  status.textContent = error.status === 409 ? error.message : 'Nepavyko pradėti testo. Pabandyk dar kartą.';
  if (el('quiz').hidden) status.focus();
  else el('feedback').textContent = status.textContent;
 } finally {
  pending = false;
 }
}
status.tabIndex = -1;
el('start').onclick = () => start(false);
el('start').addEventListener('lesson-test-preview', () => start(true));
el('again').onclick = () => start(preview);
el('retry').onclick = () => { if (!pending) begin(missed); };
})();
