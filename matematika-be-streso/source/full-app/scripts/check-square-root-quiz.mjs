import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const lesson = read('../public/bandymai/kvadratine-saknis.html');
const data = JSON.parse(lesson.match(/id="questions">([\s\S]*?)<\/script>/)[1]);
const quiz = read('../public/bandymai/temu-testas.js');
const pathname = '/bandymai/kvadratine-saknis';
const legacyKey = 'quiz-rotation:' + pathname;
const tierKey = legacyKey + ':tiers-v1';

function loadQuiz(questionData, storage = new Map()) {
 const elements = new Map();
 function element() {
  return {
   children: [], textContent: '',
   get childNodes() { return this.children; },
   append(...items) { this.children.push(...items); },
   replaceChildren(...items) { this.children = items; },
   setAttribute() {}, focus() {}, scrollIntoView() {}, select() {}
  };
 }
 function getElementById(id) {
  if (!elements.has(id)) elements.set(id, element());
  return elements.get(id);
 }
 getElementById('questions').textContent = JSON.stringify(questionData);
 const context = {
  document: {getElementById, createElement: element},
  location: {pathname},
  sessionStorage: {
   getItem: key => storage.get(key),
   setItem: (key, value) => storage.set(key, value)
  },
  window: {matchMedia: () => ({matches: true})}
 };
 runInNewContext(quiz, context);
 return { get: getElementById, evaluate: code => runInNewContext(code, context) };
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

test('start and new test draw ten distinct questions in tier order across rotations and reloads', () => {
 const legacy = JSON.stringify(Array.from({length:10}, () => [49]));
 const storage = new Map([[legacyKey, legacy], [tierKey, '[null,[999],[0,0],["1"]]']]);
 const seen = new Set();
 const orders = new Set();
 for (let i = 0; i < 50; i++) {
  const app = loadQuiz(data, storage);
  app.get(i === 0 ? 'start' : 'again').onclick();
  const chosen = JSON.parse(app.evaluate('JSON.stringify(questions)'));
  assert.equal(chosen.length, 10);
  assert.equal(new Set(chosen.map(q => q.expression)).size, 10);
  let offset = 0;
  data.tiers.forEach(({count, questions}) => {
   for (const q of chosen.slice(offset, offset + count)) {
    assert.ok(questions.some(candidate => candidate.expression === q.expression));
    seen.add(q.expression);
   }
   offset += count;
  });
  orders.add(chosen.map(q => q.expression).join('|'));
 }
 assert.equal(seen.size, data.tiers.reduce((sum, tier) => sum + tier.questions.length, 0));
 assert.ok(orders.size > 1);
 assert.equal(storage.get(legacyKey), legacy);
});

test('typed answers still show hints, solutions, history, and mistake retries', () => {
 const app = loadQuiz(data);
 const get = app.get;
 const submit = value => {
  get('answer').value = value;
  get('form').onsubmit({preventDefault() {}});
 };
 get('start').onclick();
 const first = app.evaluate('questions[0]');
 submit('netinka');
 assert.match(get('feedback').textContent, /Įrašyk skaičių/);
 submit(String(Number(first.answer) + 10));
 assert.equal(get('feedback').textContent, first.hint);
 assert.equal(get('solution').hidden, false);
 get('solution').onclick();
 assert.equal(get('feedback').textContent, 'Peržiūrėtas sprendimas. ' + first.solution);
 get('next').onclick();
 for (let i = 1; i < 10; i++) submit(app.evaluate('questions[index].answer') + ',0');
 assert.equal(get('history').children.length, 10);
 assert.match(get('feedback').textContent, /9 iš 10/);
 assert.equal(get('retry').hidden, false);
 get('retry').onclick();
 assert.equal(app.evaluate('questions.length'), 1);
 submit(first.answer);
 assert.match(get('feedback').textContent, /1 iš 1/);
});

test('flat banks still use one variant per original skill and saved rotation', () => {
 const flat = Array.from({length:20}, (_, i) => ({
  expression: String(i), answer: String(i), hint: 'help', solution: 'solution'
 }));
 // Legacy pools stored absolute question indices.
 const storage = new Map([[legacyKey, JSON.stringify(flat.slice(10).map(q => [Number(q.answer)]))]]);
 const app = loadQuiz(flat, storage);
 assert.deepEqual(JSON.parse(app.evaluate('JSON.stringify(round().map(q=>q.answer))')), flat.slice(10).map(q=>q.answer));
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

test('cube-root quiz uses small familiar cubes in five ordered tiers', () => {
 const page = read('../public/bandymai/kubine-saknis.html');
 const bank = JSON.parse(page.match(/id="questions">([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(bank.tiers.map(tier => tier.count), [3, 3, 2, 1, 1]);
 const cubes = new Map(Array.from({length:11}, (_, i) => [(i-5)**3, i-5]));
 bank.tiers.forEach(({count, questions}, tier) => {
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
 const app = loadQuiz(bank);
 for (let i=0; i<30; i++) {
  app.get(i === 0 ? 'start' : 'again').onclick();
  const questions = JSON.parse(app.evaluate('JSON.stringify(questions)'));
  assert.equal(questions.length, 10);
  let offset = 0;
  for (const tier of bank.tiers) {
   const chosen = questions.slice(offset,offset+tier.count).map(q => q.expression);
   assert.equal(new Set(chosen).size,tier.count);
   assert.ok(chosen.every(expression => tier.questions.some(q => q.expression === expression)));
   offset += tier.count;
  }
 }
 const preview = JSON.parse(read('../lib/static-lesson-samples.json'))['kubine-saknis'];
 assert.equal(preview.tasks.length,5);
 for (const [expression,answer] of preview.tasks) {
  assert.ok(bank.tiers.slice(0,2).some(tier => tier.questions.some(
   q => q.expression === expression + ' □' && q.answer === answer)));
 }
});
