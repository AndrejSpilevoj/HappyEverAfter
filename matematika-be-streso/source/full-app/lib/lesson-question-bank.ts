import { answerTools } from './answer-tools';
import { basic8Questions } from './basic8-questions';
import { productRootSeed } from './product-root-questions';
import staticSeeds from './question-seeds.json';
import { nelygybes7Seed } from './septinta/nelygybes-7-questions';
import { nelygybes8Seed } from './septinta/nelygybes-8-questions';
import { powersLessons } from './laipsniu-pamokos';
import { partTwoLessons } from './astunta/lessons';
import type { QuizFigure } from './astunta/figures';

type Content = { expression: string; answer: string; hint: string; solution: string };
type SeedQuestion = Content & { figure?: QuizFigure };
type Seed = SeedQuestion[] | { tiers: { count: number; questions: SeedQuestion[] }[] };
type Question = Content & { id: string; difficulty: number; enabled: boolean };
type Bank = { revision: string; questions: Question[] };
const seeds: Record<string, Seed> = staticSeeds;
export const testSize = 10;
const simpleInequalityLesson = 'nelygybes-7';
const simpleInequalityRevision = 'inequality-4.7-v2:';

const systemRevision = 'inequality-4.9-v2:';

// Only migrate the three previously published question sets when every field
// still matches. Teacher edits and the existing revision prefixes stay intact.
const inclusiveBanks: Record<string, string> = {
  'nelygybes-7': '9cb9b79464a91f624b54bd06f3ba803b3c766547f0fda7025329cbdb520201ca',
  'nelygybes-8': '4f70d9574ede4a26769dba488ba8649b699fd61097ba2fb2cf03f6a6cbe518c3',
  'nelygybes-9': '32f4a8cb15b8af88ae31de92011f3028d2b7cab47869ea405dcfb80945809266',
};

function seedRevision(lesson: string) {
  if (Object.hasOwn(partTwoLessons, lesson)) return 'grade8-part2-worked-v3';
  if (lesson === 'nelygybes-9') return systemRevision + 'strict-seed';
  if (lesson === simpleInequalityLesson) return simpleInequalityRevision + 'strict-seed';
  return lesson === 'nelygybes-8' ? 'strict-seed' : 'basics-v3';
}

function savedRevision(lesson: string) {
  const prefix = lesson === simpleInequalityLesson ? simpleInequalityRevision : '';
  return (lesson === 'nelygybes-9' ? systemRevision : prefix) + crypto.randomUUID();
}

function seedTiers(lesson: string, legacy = false): { count: number; questions: SeedQuestion[] }[] {
  if (lesson === simpleInequalityLesson) return nelygybes7Seed.tiers;
  if (lesson === 'nelygybes-8' && !legacy) return nelygybes8Seed.tiers;
  if (lesson === 'saknis-is-sandaugos') return productRootSeed.tiers;
  const seed = Object.hasOwn(basic8Questions, lesson) ? basic8Questions[lesson]() :
    Object.hasOwn(seeds, lesson) ? seeds[lesson] :
    Object.hasOwn(powersLessons, lesson) ? powersLessons[lesson as keyof typeof powersLessons].questions : [];
  if (!Array.isArray(seed)) return seed.tiers;
  // Existing flat banks interleave variants of the ten worksheet skills.
  return Array.from({length: 10}, (_, skill) => ({
    count: 1,
    questions: seed.filter((_, index) => index % 10 === skill),
  }));
}

// Public samples use only the five chosen seed prompts. Never expose a teacher's
// private edits, a draft's reference material or the rest of the paid test.
export function samplePreview(lesson: string) {
  const tiers = seedTiers(lesson);
  const slots = tiers.length === 4 ? [0,0,1,2,3] : tiers.length === 5 ? [0,1,2,3,4]
    : lesson === 'saknis-is-sandaugos' ? [0,1,3,6,9] : [0,1,2,4,6];
  return slots.flatMap((level, index) => {
    const variants = tiers[level]?.questions;
    if (!variants?.length) return [];
    return [variants[index % variants.length]];
  });
}

function seededQuestions(lesson: string, legacy = false): Question[] {
  return seedTiers(lesson, legacy).flatMap(({questions}, tier) =>
    questions.map(({expression, answer, hint, solution}, index) => ({
      expression, answer, hint, solution, id: `seed-${tier + 1}-${index + 1}`, difficulty: tier + 1, enabled: true,
    })));
}

function reviewedInequalityBank(questions: Question[]) {
  // The teacher removed one variant and moved two to the hardest tier.
  // The first variant was rewritten during the review. Match every field
  // before migrating so other teacher edits remain authoritative.
  const expected = new Map(seededQuestions('nelygybes-8', true).map(question => [question.id, question]));
  expected.delete('seed-1-5');
  for (const id of ['seed-1-2', 'seed-1-4']) expected.get(id)!.difficulty = 10;
  Object.assign(expected.get('seed-1-1')!, {
    expression: 'Išspręsk nelygybę 3x > 6. Atsakymą įrašyk be tarpų ir pradėk raide x.',
    answer: 'x>2',
    hint: 'Abi puses padalyk iš 3.',
    solution: '3x > 6. Padaliję abi puses iš 3 gauname x > 2.',
  });
  return questions.length === expected.size && questions.every(question => {
    const original = expected.get(question.id);
    if (!original) return false;
    expected.delete(question.id);
    return Object.entries(original).every(([key, value]) => question[key as keyof Question] === value);
  });
}

function reviewedProductRootBank(questions: Question[]) {
  // Snapshot of the teacher's 48 visible questions, including feedback,
  // enabled status and difficulty. Sort so display order cannot affect it.
  const snapshot = JSON.stringify(questions.map(({expression,answer,hint,solution,difficulty,enabled}) =>
    JSON.stringify([expression,answer,hint,solution,difficulty,enabled])).sort());
  let a = 2166136261, b = 1013904242;
  for (let i = 0; i < snapshot.length; i++) {
    const character = snapshot.charCodeAt(i);
    a = Math.imul(a ^ character, 16777619) >>> 0;
    b = Math.imul(b ^ character, 1597334677) >>> 0;
  }
  return questions.length === 48 && snapshot.length === 6620 && a === 0xf54d0649 && b === 0xe0a82c32;
}

// The shopping replacement keeps the teacher's €1.20 example.
const shoppingSnapshot = '460d630375e73e4b1315c57bc9a83b76f4aa3f1d93022ba8dc9b5c426a3af27c';

async function matchesSnapshot(questions: Question[], expected: string) {
  const snapshot = JSON.stringify(questions.map(({expression,answer,hint,solution,difficulty,enabled}) =>
    JSON.stringify([expression,answer,hint,solution,difficulty,enabled])).sort());
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(snapshot));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('') === expected;
}

export async function readBank(db: D1Database, lesson: string): Promise<Bank> {
  const key = 'lesson_question_bank:' + lesson;
  const saved = await db.prepare('SELECT value FROM app_settings WHERE key=?')
    .bind(key).first<{ value: string }>();
  if (!saved) return { revision: seedRevision(lesson), questions: seededQuestions(lesson) };
  const bank: Bank = JSON.parse(saved.value);
  const rewriteSimpleInequalities = lesson === simpleInequalityLesson &&
    !bank.revision.startsWith(simpleInequalityRevision);
  const replaceInclusive = Object.hasOwn(inclusiveBanks, lesson) &&
    bank.questions.some(q => /[≤≥]/.test(q.answer)) &&
    await matchesSnapshot(bank.questions, inclusiveBanks[lesson]);
  const reviewed = replaceInclusive || rewriteSimpleInequalities ||
    (lesson === 'priklausomybes-1' && await matchesSnapshot(bank.questions, shoppingSnapshot)) ||
    (lesson === 'nelygybes-9' && !bank.revision.startsWith(systemRevision)) ||
    (lesson === 'nelygybes-8' && reviewedInequalityBank(bank.questions)) ||
    (lesson === 'saknis-is-sandaugos' && reviewedProductRootBank(bank.questions));
  if (!reviewed) return bank;

  const replacement: Bank = {
    revision: savedRevision(lesson),
    questions: seededQuestions(lesson).map(question => ({...question, id: crypto.randomUUID()})),
  };
  const backupVersion = replaceInclusive ? ':strict-signs-v1' : lesson === 'priklausomybes-1' ? ':shopping-basics-v3' : rewriteSimpleInequalities ? ':simpler-questions-v2' : ':basics-v1';
  const backupKey = 'lesson_question_bank_backup:' + lesson + backupVersion;
  await db.batch([
    db.prepare(`INSERT INTO app_settings(key,value)
      SELECT ?, value FROM app_settings WHERE key=? AND value=?
      ON CONFLICT(key) DO NOTHING`).bind(backupKey, key, saved.value),
    db.prepare(`UPDATE app_settings SET value=? WHERE key=? AND value=?
      AND EXISTS(SELECT 1 FROM app_settings WHERE key=? AND value=?)`)
      .bind(JSON.stringify(replacement), key, saved.value, backupKey, saved.value),
  ]);
  const latest = await db.prepare('SELECT value FROM app_settings WHERE key=?')
    .bind(key).first<{value: string}>();
  if (!latest) return bank;
  const current: Bank = JSON.parse(latest.value);
  if (current.revision === replacement.revision) console.info('Question-bank rewrite applied:', lesson);
  return current;
}

export function matchesRevisedInequalityBank(bank: Bank) {
  const expected = seededQuestions('nelygybes-8');
  return bank.questions.length === expected.length && bank.questions.every((question, index) => {
    const {expression, answer, hint, solution, difficulty, enabled} = expected[index];
    return question.expression === expression && question.answer === answer && question.hint === hint &&
      question.solution === solution && question.difficulty === difficulty && question.enabled === enabled;
  });
}

export async function saveBank(db: D1Database, lesson: string, previous: Bank, questions: Question[]) {
  // Save the entire effective bank on the first edit, including an empty bank
  // after the last deletion. Later writes cannot restore a stale copy.
  const key = 'lesson_question_bank:' + lesson;
  const bank = { revision: savedRevision(lesson), questions };
  const value = JSON.stringify(bank);
  if (new TextEncoder().encode(value).length > 1_500_000) {
    throw Object.assign(new Error('Užduočių bankas per didelis.'), {status: 413});
  }
  const saved = previous.revision === seedRevision(lesson)
    ? await db.prepare('INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO NOTHING RETURNING key')
      .bind(key, value).first()
    : await db.prepare("UPDATE app_settings SET value=? WHERE key=? AND json_extract(value,'$.revision')=? RETURNING key")
      .bind(value, key, previous.revision).first();
  return saved ? bank : null;
}

function shuffle(items: Question[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function sampleQuestions(lesson: string, bank: Bank, seen: Map<string, number>) {
  const enabled = bank.questions.filter(question => question.enabled);
  if (enabled.length < testSize) return null;
  const tiers = seedTiers(lesson);
  const groups = Array.from({length: 10}, (_, index) =>
    shuffle(enabled.filter(question => question.difficulty === index + 1))
      .sort((a, b) => (seen.get(b.id) ?? Infinity) - (seen.get(a.id) ?? Infinity)));
  // Give every populated difficulty a slot, including new levels added by
  // a teacher. Use the original lesson quotas to distribute the other slots.
  const selected = groups.flatMap(group => group.splice(0, 1));
  for (const [index, group] of groups.entries()) {
    const extra = Math.max(0, (tiers[index]?.count ?? 1) - 1);
    selected.push(...group.splice(0, Math.min(extra, testSize - selected.length)));
  }
  selected.push(...groups.flat().slice(0, testSize - selected.length));
  // Keep the teacher's editable bank text-only. Only attach art to a matching prompt.
  const figures = new Map<string, QuizFigure>();
  if (Object.hasOwn(partTwoLessons, lesson)) {
    for (const tier of tiers) for (const item of tier.questions) {
      if (item.figure) figures.set(item.expression, item.figure);
    }
  }
  return selected.sort((a, b) => a.difficulty - b.difficulty)
    .map(({id, expression, difficulty, answer}) => {
      const figure = figures.get(expression);
      const pad = answerTools(answer);
      return {id, expression, difficulty, ...(figure ? {figure} : {}), ...(pad ? {pad} : {})};
    });
}

export function questionFields(data: Record<string, unknown>, lesson: string) {
  const limits = { expression: 500, answer: 32, hint: 1000, solution: 1500 };
  const fields = {} as Content;
  for (const field of Object.keys(limits) as (keyof Content)[]) {
    const value = data[field];
    if (typeof value !== 'string' || !value.trim() || value.length > limits[field]) return null;
    fields[field] = value.trim();
  }
  const {difficulty, enabled} = data;
  if (typeof difficulty !== 'number' || !Number.isInteger(difficulty) || difficulty < 1 || difficulty > 10 ||
      typeof enabled !== 'boolean') return null;
  if (lesson === 'saknys' && !/^[+-]?\d+$/.test(normalize(fields.answer))) return null;
  if (lesson === 'kvadratine-saknis' && !validSquareRoot(fields)) return null;
  if (lesson === 'kubine-saknis' && !validCubeRoot(fields)) return null;
  return {...fields, difficulty, enabled};
}

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/[−–﹣－]/g, '-').replaceAll('≦','≤').replaceAll('≧','≥').replaceAll(',', '.').replace(/\s*\/\s*/g, '/');
}

function rational(value: string) {
  const parts = value.split('/');
  if (parts.length > 2 || !parts.every(part => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(part))) return null;
  function decimal(part: string) {
    const places = (part.split('.')[1] || '').length;
    return [BigInt(part.replace('.', '')), BigInt(10) ** BigInt(places)];
  }
  const [n, d] = decimal(parts[0]);
  const [p, t] = decimal(parts[1] || '1');
  return p === BigInt(0) ? null : [n * t, d * p];
}

function simpleInequality(value: string) {
  const match = value.replace(/\s/g, '').replaceAll('≤', '<=').replaceAll('≥', '>=')
    .match(/^(x)([<>]=?)([+-]?\d+)$|^([+-]?\d+)([<>]=?)(x)$/);
  if (!match) return null;
  const [ , variable, sign, bound, reversedBound, reversedSign] = match;
  const relation = variable ? sign : reversedSign.replace(/^[<>]/, operator => operator === '<' ? '>' : '<');
  return relation + Number(variable ? bound : reversedBound);
}

export function checkAnswer(input: string, expected: string, integerOnly = false) {
  const value = normalize(input);
  if (/^[[(]-?\d+;\s*-?\d+[)\]]$/.test(expected)) {
    const interval = value.replace(/^x\s*∈\s*/, '').replace(/\s/g, '');
    if (!/^[[(]-?\d+;-?\d+[)\]]$/.test(interval)) return null;
    return interval === normalize(expected).replace(/\s/g, '');
  }
  const normalized = normalize(expected);
  if (/^(?:[<>]=?|=|≤|≥)$/.test(normalized)) {
    const sign = (s: string) => s.replace(/\s/g, '').replaceAll('≤', '<=').replaceAll('≥', '>=');
    return sign(value) === sign(normalized);
  }
  const targetInequality = simpleInequality(normalized);
  if (targetInequality) {
    const entered = simpleInequality(value);
    return entered === null ? null : entered === targetInequality;
  }
  const target = rational(normalized);
  const entered = rational(value);
  if (!value || (target && !entered) || (integerOnly && !/^[+-]?\d+$/.test(value))) return null;
  return target && entered
    ? entered[0] * target[1] === target[0] * entered[1]
    : value === normalized;
}

function validSquareRoot({expression, answer}: Content) {
  // The introductory lesson teaches direct roots, missing radicands and
  // square perimeter. Keep every edited problem within those forms.
  const direct = expression.match(/^√\s*(\d+)\s*=\s*□$/);
  const inverse = expression.match(/^√\s*□\s*=\s*(\d+)$/);
  const perimeter = expression.match(/^Kvadrato plotas (\d+) cm²\. Koks jo perimetras centimetrais\?$/);
  if (inverse) {
    const root = Number(inverse[1]);
    return root <= 15 && checkAnswer(answer, String(root ** 2));
  }
  const radicand = direct?.[1] ?? perimeter?.[1];
  if (radicand === undefined) return false;
  const root = Math.sqrt(Number(radicand));
  return Number.isInteger(root) && root <= 15 && (!perimeter || root > 0) &&
    checkAnswer(answer, String(perimeter ? 4 * root : root));
}

function validCubeRoot({expression, answer}: Content) {
  const direct = expression.match(/^∛\s*(?:(\d+)|\([−-](\d+)\))\s*=\s*□$/);
  const fraction = expression.match(/^∛\s*\(1\s*\/\s*(8|27|64)\)\s*=\s*□$/);
  if (fraction) return checkAnswer(answer, '1/' + Math.cbrt(Number(fraction[1])));
  if (direct) {
    const root = Math.cbrt(direct[1] !== undefined ? Number(direct[1]) : -Number(direct[2]));
    return Number.isInteger(root) && Math.abs(root) <= 5 && checkAnswer(answer, String(root));
  }
  const application = expression.match(/^Kubo tūris (\d+) cm³\. Koks jo (briaunos ilgis centimetrais|paviršiaus plotas kvadratiniais centimetrais)\?$/);
  if (!application) return false;
  const edge = Math.cbrt(Number(application[1]));
  return Number.isInteger(edge) && edge >= 2 && edge <= 5 &&
    checkAnswer(answer, String(application[2].startsWith('briaunos') ? edge : 6 * edge ** 2));
}
