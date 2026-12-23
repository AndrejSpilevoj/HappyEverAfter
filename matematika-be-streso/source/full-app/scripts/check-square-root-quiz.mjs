import './check-server-loader.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const lesson = read('../public/bandymai/kvadratine-saknis.html');
const data = JSON.parse(read('../lib/question-seeds.json'))['kvadratine-saknis'];
const quiz = read('../public/bandymai/temu-testas.js');
const { readBank, sampleQuestions, checkAnswer } = await import('../lib/lesson-question-bank.ts');
const emptyDb = {prepare: () => ({bind: () => ({first: async () => null})})};
const bank = await readBank(emptyDb, 'kvadratine-saknis');

function loadQuiz(lesson = 'kvadratine-saknis', source = bank, workedQuiz) {
 const elements = new Map();
 const storage = new Map();
 let requests = 0;
 function element() {
  return {
   children: [], textContent: '', hidden: false,
   get childNodes() { return this.children; },
   append(...items) { this.children.push(...items); },
   replaceChildren(...items) { this.children = items; },
   setAttribute() {}, focus() {}, scrollIntoView() {}, select() {}, after() {},
   addEventListener(name, callback) { this[name] = callback; },
  };
 }
 function getElementById(id) {
  if (!elements.has(id)) elements.set(id, element());
  return elements.get(id);
 }
 const context = {
  document: {
   getElementById, createElement: element,
   querySelector: () => ({dataset: {lesson, workedQuiz}}),
  },
  sessionStorage: {
   getItem: key => storage.get(key),
   setItem: (key, value) => storage.set(key, value),
  },
  window: {matchMedia: () => ({matches: true})},
  async fetch(url, {body}) {
   requests++;
   const input = JSON.parse(body);
   if (url.endsWith('/start')) {
    return Response.json({questions: sampleQuestions(lesson, source,
     new Map(input.seen.map((id, i) => [id, i]))), revision:source.revision});
   }
   const question = source.questions.find(item => item.id === input.id);
   const correct = checkAnswer(input.answer, question.answer);
   if (correct === null) return Response.json({message:'Įrašyk skaičių.'});
   return Response.json(correct || input.showSolution
    ? {correct, solution:question.solution}
    : {correct, hint:question.hint});
  },
 };
 runInNewContext(quiz, context);
 return {get: getElementById, requests: () => requests, storage};
}

function squareRoot(radicand, min, max) {
 const root = Math.sqrt(Number(radicand));
 assert.ok(Number.isInteger(root) && root >= min && root <= max, 'Unsupported radicand: ' + radicand);
 return root;
}

test('every bank entry uses a taught format and integer squares through 225', () => {
 assert.deepEqual(data.tiers.map(tier => tier.count), [3, 3, 2, 2]);
 const expressions = new Set();
 data.tiers.forEach(({count, questions}, tier) => {
  assert.ok(questions.length > count);
  for (const {expression, answer, hint, solution} of questions) {
   assert.ok(!expressions.has(expression));
   expressions.add(expression);
   assert.ok(hint && solution);
   let expected;
   let explainedRoot;
   if (tier <= 1) {
    const [,radicand] = expression.match(/^√(\d+) = □$/);
    expected = tier === 0 ? squareRoot(radicand, 0, 6) : squareRoot(radicand, 7, 15);
    explainedRoot = expected;
   } else if (tier === 2) {
    const [,root] = expression.match(/^√□ = (\d+)$/);
    squareRoot(Number(answer), 0, 15);
    explainedRoot = Number(root);
    expected = explainedRoot ** 2;
   } else {
    const [,area] = expression.match(/^Kvadrato plotas (\d+) cm²\. Koks jo perimetras centimetrais\?$/);
    explainedRoot = squareRoot(area, 1, 15);
    expected = 4 * explainedRoot;
   }
   assert.equal(answer, String(expected));
   assert.equal(solution.match(/√/g)?.length, 1);
   assert.ok(solution.includes('√' + explainedRoot ** 2 + ' = ' + explainedRoot));
  }
 });
});

test('sampling gives ten distinct questions in tier order and rotates through all variants', () => {
 const seen = new Set();
 const orders = new Set();
 let recent = [];
 for (let i = 0; i < 50; i++) {
  const chosen = sampleQuestions('kvadratine-saknis', bank, new Map(recent.map((id, j) => [id,j])));
  const ids = chosen.map(q => q.id);
  assert.equal(chosen.length, 10);
  assert.equal(new Set(ids).size, 10);
  assert.deepEqual(chosen.map(q => q.difficulty), [1,1,1,2,2,2,3,3,4,4]);
  for (const q of chosen) seen.add(q.id);
  orders.add(ids.join('|'));
  recent = [...new Set([...ids, ...recent])];
 }
 assert.equal(seen.size, bank.questions.length);
 assert.ok(orders.size > 1);
});

test('typed answers still show hints, solutions, history, and mistake retries', async () => {
 const app = loadQuiz('kvadratine-saknis',bank,'false');
 const get = app.get;
 const settle = () => new Promise(resolve => setImmediate(resolve));
 const submit = async value => {
  get('answer').value = value;
  get('form').onsubmit({preventDefault() {}});
  await settle();
 };
 const current = () => {
  const expression = get('expression').children.map(part => typeof part === 'string' ? part : '□').join('');
  return bank.questions.find(q => q.expression === expression);
 };
 await get('start').onclick();
 const first = current();
 await submit('netinka');
 assert.match(get('feedback').textContent, /Įrašyk skaičių/);
 await submit(String(Number(first.answer) + 10));
 assert.equal(get('feedback').textContent, first.hint);
 assert.equal(get('solution').hidden, false);
 await get('solution').onclick();
 assert.equal(get('feedback').textContent, 'Peržiūrėtas sprendimas. ' + first.solution);
 get('next').onclick();
 for (let i = 1; i < 10; i++) await submit(current().answer + ',0');
 assert.equal(get('history').children.length, 10);
 assert.match(get('feedback').textContent, /9 iš 10/);
 assert.equal(get('retry').hidden, false);
 const requests = app.requests();
 get('retry').onclick();
 assert.equal(get('heading').textContent, 'Užduotis 1 iš 1');
 assert.equal(app.requests(), requests);
 await submit(first.answer);
 assert.match(get('feedback').textContent, /1 iš 1/);
 const rotation = new Map(app.storage);
 await get('start')['lesson-test-preview']();
 assert.deepEqual(app.storage, rotation);
});

test('Part II explains each mistake immediately and preserves the first-attempt score', async () => {
 const lesson = 'vektoriai-1';
 const source = await readBank(emptyDb, lesson);
 const {get, requests} = loadQuiz(lesson,source,'true');
 function current() {
  const expression = get('expression').children.filter(part=>typeof part==='string').join('');
  return source.questions.find(q=>q.expression===expression);
 }
 const submit = async value => {
  get('answer').value = value;
  get('form').onsubmit({preventDefault() {}});
  await new Promise(resolve => setImmediate(resolve));
 };
 await get('start')['lesson-test-preview']();
 const first = current();
 assert.match(get('expression').children[1].src,/^data:image\/svg\+xml/);
 await submit('abc');
 assert.match(get('feedback').textContent,/Įrašyk skaičių/);
 assert.equal(get('next').hidden,true);
 await submit('-100');
 assert.equal(requests(),3);
 assert.equal(get('feedback').textContent,'Kaip spręsti?\n'+first.solution);
 assert.equal(get('next').hidden,false);
 assert.equal(get('solution').textContent,'Bandyti dar kartą');
 assert.equal(get('solution').hidden,false);
 get('solution').onclick();
 assert.equal(current().id,first.id);
 assert.equal(get('answer').disabled,false);
 assert.equal(get('feedback').textContent,'');
 await submit('-100');
 assert.equal(get('feedback').textContent,'Kaip spręsti?\n'+first.solution);
 await get('solution').onclick();
 await submit(first.answer);
 const second = current();
 await submit('1000');
 assert.equal(get('feedback').textContent,'Kaip spręsti?\n'+second.solution);
 get('next').onclick();
 for(let i=2;i<10;i++) await submit(current().answer);
 assert.equal(get('history').children.length,10);
 assert.match(get('feedback').textContent,/8 iš 10/);
 assert.equal(get('retry').hidden,false);
 get('retry').onclick();
 assert.equal(get('heading').textContent,'Užduotis 1 iš 2');
 assert.equal(current().id,first.id);
 await submit(first.answer);
 await submit(second.answer);
 assert.match(get('feedback').textContent,/2 iš 2/);
});

test('locked preview excerpt and all five typed tasks match the current lesson and quiz', () => {
 const excerpt = [1,2].map(n => lesson.match(new RegExp(`data-lesson-text="${n}">([^<]+)<`))[1]);
 const preview = JSON.parse(read('../lib/static-lesson-samples.json'))['kvadratine-saknis'];
 assert.deepEqual(preview.lines, excerpt);
 assert.equal(preview.tasks.length, 5);
 const radicands = preview.tasks.map(([expression, answer], i) => {
  const [,radicand] = expression.match(/^√(\d+) =$/);
  const tier = i < 3 ? 0 : 1;
  assert.ok(data.tiers[tier].questions.some(q => q.expression === expression + ' □' && q.answer === answer));
  return Number(radicand);
 });
 assert.ok(radicands.every((value, i) => i === 0 || value > radicands[i - 1]));
});

test('cube-root quiz uses small familiar cubes in five ordered tiers', async () => {
 const seed = JSON.parse(read('../lib/question-seeds.json'))['kubine-saknis'];
 const bank = await readBank(emptyDb, 'kubine-saknis');
 assert.deepEqual(seed.tiers.map(tier => tier.count), [3, 3, 2, 1, 1]);
 const cubes = new Map(Array.from({length:11}, (_, i) => [(i-5)**3, i-5]));
 seed.tiers.forEach(({count, questions}, tier) => {
  assert.ok(questions.length > count);
  assert.equal(new Set(questions.map(q => q.expression)).size, questions.length);
  for (const {expression,answer,hint,solution} of questions) {
   assert.ok(hint && solution);
   if (tier <= 1) {
    const [,positive,negative] = expression.match(/^∛(?:(\d+)|\(−(\d+)\)) = □$/);
    const root = cubes.get(negative ? -Number(negative) : Number(positive));
    assert.ok(root !== undefined);
    assert.ok(tier === 0 ? root >= 0 && root <= 3 : root < 0 || root >= 4);
    assert.equal(Number(answer.replace('−','-')), root);
   } else if (tier === 2) {
    const [,denominator] = expression.match(/^∛\(1\/(8|27|64)\) = □$/);
    assert.equal(answer, '1/' + cubes.get(Number(denominator)));
   } else {
    const format = tier === 3
     ? /^Kubo tūris (\d+) cm³\. Koks jo briaunos ilgis centimetrais\?$/
     : /^Kubo tūris (\d+) cm³\. Koks jo paviršiaus plotas kvadratiniais centimetrais\?$/;
    const [,volume] = expression.match(format);
    const edge = cubes.get(Number(volume));
    assert.ok(edge >= 2 && edge <= 5);
    assert.equal(Number(answer), tier === 3 ? edge : 6 * edge ** 2);
   }
  }
 });
 for (let i=0; i<30; i++) {
  const questions = sampleQuestions('kubine-saknis', bank, new Map());
  assert.equal(questions.length, 10);
  let offset = 0;
  for (const tier of seed.tiers) {
   const chosen = questions.slice(offset,offset+tier.count).map(q => q.expression);
   assert.equal(new Set(chosen).size,tier.count);
   assert.ok(chosen.every(expression => tier.questions.some(q => q.expression === expression)));
   offset += tier.count;
  }
 }
 const preview = JSON.parse(read('../lib/static-lesson-samples.json'))['kubine-saknis'];
 assert.equal(preview.tasks.length,5);
 for (const [expression,answer] of preview.tasks) {
  assert.ok(seed.tiers.slice(0,2).some(tier => tier.questions.some(
   q => q.expression === expression + ' □' && q.answer === answer)));
 }
});

test('lesson 4.8 samples direct solving first and integer endpoints last', async () => {
 const lesson = 'nelygybes-8';
 const bank = await readBank(emptyDb, lesson);
 assert.equal(bank.questions.length, 48);
 assert.equal(new Set(bank.questions.map(question => question.expression)).size, 48);
 for (const question of bank.questions) {
  assert.match(question.expression, /^Išspręsk nelygybę /);
  assert.equal(question.expression.includes('sveikasis'), question.difficulty >= 9);
  assert.equal(checkAnswer(question.answer, question.answer), true);
 }
 for (let i=0; i<20; i++) {
  const round = sampleQuestions(lesson, bank, new Map());
  assert.deepEqual(round.map(q=>q.difficulty), [1,2,3,4,5,6,7,8,9,10]);
 }
 assert.equal(checkAnswer(' x >= -5 ', 'x ≥ −5'), true);
 assert.equal(checkAnswer('−5 ≤ x', 'x ≥ −5'), true);
 assert.equal(checkAnswer('x > -5', 'x ≥ −5'), false);
 assert.equal(checkAnswer('x <= -5', 'x ≥ −5'), false);
});

test('product-root practice uses small radicands and prioritizes combining roots', async () => {
 const lesson = 'saknis-is-sandaugos';
 const bank = await readBank(emptyDb, lesson);
 assert.equal(bank.questions.length, 48);
 assert.equal(new Set(bank.questions.map(question => question.expression)).size, 48);
 for (const q of bank.questions) {
  for (const [, radicand] of (q.expression + ' ' + q.solution).matchAll(/[√∛](\d+)/g)) {
   assert.ok(Number(radicand) <= 200, q.expression);
  }
  for (const [, left, right] of q.solution.matchAll(/√\((\d+) · (\d+)\)/g)) {
   assert.ok(Number(left) * Number(right) <= 200, q.expression);
  }
  if (q.difficulty >= 2 && q.difficulty <= 9) {
   const [,left,right] = q.expression.match(/^√(\d+) · √(\d+)/);
   const product = Number(left) * Number(right);
   assert.ok(product <= 200);
   const answer = q.difficulty <= 6 ? product : Math.sqrt(product);
   assert.ok(Number.isInteger(answer));
   assert.equal(q.answer, String(answer));
  }
 }
 const round = sampleQuestions(lesson, bank, new Map());
 assert.deepEqual(round.map(q => q.difficulty), [1,2,3,4,5,6,7,8,9,10]);
 assert.equal(round.filter(q => q.expression.endsWith('Įrašyk pošaknį.')).length, 5);
 const samples = JSON.parse(read('../lib/static-lesson-samples.json'))[lesson].tasks;
 assert.equal(samples.length, 5);
 for (const [expression, answer] of samples) {
  assert.ok(bank.questions.some(q => q.expression.startsWith(expression) && q.answer === answer));
 }
});
