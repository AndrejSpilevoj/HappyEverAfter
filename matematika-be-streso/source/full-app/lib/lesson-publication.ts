import { topics, type Offer } from './lesson-offers';
export const lessonByPath = new Map(topics.flatMap(topic =>
  topic.lessons.map(lesson => [lesson.path, lesson] as const)));

const initialized = new WeakMap<D1Database, Promise<unknown>>();
export async function ensureLessonPublication(db: D1Database) {
  let ready = initialized.get(db);
  if (!ready) {
    ready = db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS lesson_publication (
        path TEXT PRIMARY KEY NOT NULL,
        active INTEGER NOT NULL DEFAULT 0 CHECK (active IN (0, 1))
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS lesson_order_publication (
        order_id TEXT PRIMARY KEY NOT NULL REFERENCES lesson_orders(id) ON DELETE CASCADE,
        paths TEXT NOT NULL
      )`),
    ]).catch(error => {
      initialized.delete(db);
      throw error;
    });
    initialized.set(db, ready);
  }
  await ready;
}

export async function activeLessonPaths(db: D1Database) {
  await ensureLessonPublication(db);
  const { results } = await db.prepare('SELECT path FROM lesson_publication WHERE active=1').all<{path: string}>();
  return new Set(results.map(({path}) => path));
}

export async function setLessonPublication(db: D1Database, path: string, active: boolean) {
  await ensureLessonPublication(db);
  await db.prepare(`INSERT INTO lesson_publication(path, active) VALUES (?, ?)
    ON CONFLICT(path) DO UPDATE SET active=excluded.active`).bind(path, Number(active)).run();
}

export function checkoutPaths(offer: Offer, active: Set<string>) {
  if (offer.kind === 'lesson') return active.has(offer.destination) ? [offer.destination] : [];
  if (offer.kind === 'lessons') {
    const paths = offer.lessons.map(lesson => lesson.destination);
    return paths.every(path => active.has(path)) ? paths : [];
  }
  const candidates = topics.filter(topic => offer.kind === 'topic'
    ? topic.id === offer.id : String(topic.grade) === offer.id).flatMap(topic => topic.lessons);
  const published = candidates.filter(lesson => active.has(lesson.path));
  return published.some(lesson => !lesson.free) ? published.map(lesson => lesson.path) : [];
}
