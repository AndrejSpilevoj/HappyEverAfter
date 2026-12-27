import { topics } from './lesson-offers';
import { activeLessonPaths, ensureLessonPublication } from './lesson-publication';
import { buildEdition, referenceView, type Draft, type Edition } from './grade7-sections';

// Keep these five out of this project even if the owner hides them later.
const protectedLessons = new Set([
  'nelygybes-7', 'nelygybes-8', 'nelygybes-9', 'nelygybes-10', 'priklausomybes-1',
]);
// Keep textbook numbering stable when a topic moves or a lesson goes live.
const chapters: Record<string, number> = {
  laipsniu: 2, procentai: 3, nelygybes: 4, priklausomybes: 5, tieses: 6,
  daugiakampiai: 7, plotai: 8, apskritimai: 9, briaunainiai: 10, sukiniai: 11, statistika: 12,
};
const secondPart: Record<string, number> = {vektoriai: 6, plokstumos: 7, erdviniai: 8, duomenys: 9};
// The database keys are canonical paths, so the existing private store can serve
// both grades. Keep each import list and every textbook asset grade-specific.
const draftIndex = new Map<string, {grade: number; path: string; id: string; title: string; topic: string}>();
for (const topic of topics) {
  const book = topic.grade === 7 ? chapters : topic.grade === 8 ? secondPart : undefined;
  if (!book || !Object.hasOwn(book, topic.id)) continue;
  for (const [position, { path, title }] of topic.lessons.entries()) {
    const slug = path.split('/').at(-1)!;
    if (protectedLessons.has(slug)) continue;
    draftIndex.set(slug, {grade: topic.grade, path, id: `${book[topic.id]}.${position + 1}`, title, topic: topic.title});
  }
}

export function draftSlug(path: string) {
  const slug = path.split('/').at(-1)!;
  return draftIndex.get(slug)?.path === path ? slug : undefined;
}

// Neither these texts nor the scans are lesson overrides. Previous purchasers
// still use the ordinary lesson and question-bank routes.
const initialized = new WeakSet<D1Database>();
async function ensureDrafts(db: D1Database) {
  if (initialized.has(db)) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS grade7_drafts (
      path TEXT PRIMARY KEY NOT NULL, text TEXT NOT NULL, revision INTEGER NOT NULL,
      reference TEXT NOT NULL, example TEXT NOT NULL,
      source TEXT NOT NULL, pages INTEGER NOT NULL CHECK (pages BETWEEN 0 AND 4),
      import_id TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS grade7_draft_pages (
      path TEXT NOT NULL REFERENCES grade7_drafts(path), position INTEGER NOT NULL,
      image BLOB NOT NULL, PRIMARY KEY (path,position)
    )`),
  ]);
  initialized.add(db);
}

const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Referrer-Policy': 'no-referrer',
};
const json = (body: unknown, status = 200) => Response.json(body, { status, headers });
const missing = () => json({error: 'Juodraštis nepasiekiamas.'}, 404);
const conflict = () => json({error: 'Pamokos būsena arba juodraštis pasikeitė. Atnaujinkite puslapį.'}, 409);

function editor(grade: number) {
  return new Response(`<!doctype html>
<html lang="lt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${grade} klasės pamokos juodraštis · Matematika be streso</title>
<link rel="stylesheet" href="/grade7-drafts.css"><script src="/grade7-drafts.js?v=two-grades" data-grade="${grade}" defer></script></head>
<body><div id="draft-app"></div></body></html>`, {headers: {
    ...headers, 'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  }});
}

const maxPage = 1024 * 1024;
const maxBody = 6 * 1024 * 1024;
function jpeg(value: unknown) {
  const prefix = 'data:image/jpeg;base64,';
  if (typeof value !== 'string' || !value.startsWith(prefix) ||
      value.length > prefix.length + Math.ceil(maxPage / 3) * 4) return;
  let bytes: string;
  try { bytes = atob(value.slice(prefix.length)); } catch { return; }
  if (bytes.length > maxPage || !bytes.startsWith('\xff\xd8\xff') || !bytes.endsWith('\xff\xd9')) return;
  const image = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) image[i] = bytes.charCodeAt(i);
  return image.buffer;
}

// Recheck in the mutation itself so publishing between a read and a save
// cannot allow a stale tab to write. A missing publication row is inactive.
const inactive = 'NOT EXISTS (SELECT 1 FROM lesson_publication WHERE path=? AND active=1)';
function validText(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 65536 && !value.includes('\0');
}

async function save(db: D1Database, req: Request, path: string) {
  const tooLarge = () => json({error: 'Juodraščio failas per didelis.'}, 413);
  if (Number(req.headers.get('content-length')) > maxBody) return tooLarge();
  const body = await req.arrayBuffer();
  if (body.byteLength > maxBody) return tooLarge();
  let data: { text?: unknown; revision?: unknown; source?: unknown; images?: unknown; reference?: unknown; example?: unknown };
  try { data = JSON.parse(new TextDecoder().decode(body)); }
  catch { return json({error: 'Netinkamas juodraščio failas.'}, 400); }
  const { text, revision, source, images, reference, example } = data ?? {};
  if (!validText(text) || (reference !== undefined && !validText(reference)) ||
      (example !== undefined && !validText(example)) ||
      typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0) {
    return json({error: 'Patikrinkite juodraščio tekstą ir versiją.'}, 400);
  }
  if (revision > 0) {
    if (source !== undefined || images !== undefined || reference !== undefined) {
      return json({error: 'Galima keisti tik juodraščio tekstą ir pavyzdį.'}, 400);
    }
    const result = await db.prepare(`UPDATE grade7_drafts SET text=?, example=COALESCE(?,example), revision=revision+1
      WHERE path=? AND revision=? AND ${inactive} RETURNING revision`)
      .bind(text, example ?? null, path, revision, path).first<{revision: number}>();
    return result ? json(result) : conflict();
  }

  if (typeof source !== 'string' || !source.trim() || source.length > 240 ||
      !Array.isArray(images) || images.length > 4) {
    return json({error: 'Patikrinkite vadovėlio nuorodą ir puslapių skaičių.'}, 400);
  }
  const importId = crypto.randomUUID();
  const statements = [db.prepare(`INSERT INTO grade7_drafts (path,text,reference,example,revision,source,pages,import_id)
    SELECT ?,?,?,?,1,?,?,? WHERE ${inactive} ON CONFLICT(path) DO NOTHING`)
    .bind(path, text, reference ?? text, example ?? '', source, images.length, importId, path)];
  for (const [position, value] of images.entries()) {
    const image = jpeg(value);
    if (!image) return json({error: 'Kiekvienas puslapis turi būti iki 1 MB dydžio JPEG vaizdas.'}, 400);
    // A competing import that lost the insert must not attach any of its pages.
    statements.push(db.prepare(`INSERT INTO grade7_draft_pages (path,position,image)
      SELECT path,?,? FROM grade7_drafts WHERE path=? AND import_id=?`)
      .bind(position, image, path, importId));
  }
  const [created] = await db.batch(statements);
  return created.meta.changes === 1 ? json({revision: 1}) : conflict();
}

async function readDraft(db: D1Database, path: string) {
  await ensureDrafts(db);
  return db.prepare(`SELECT text, reference, example, source, pages FROM grade7_drafts
    WHERE path=? AND ${inactive}`).bind(path, path).first<Draft>();
}

export async function lessonEdition(db: D1Database, path: string, teacher: boolean) {
  const slug = draftSlug(path);
  if (!slug) return;
  await ensureLessonPublication(db);
  if (teacher) {
    const draft = await readDraft(db, path);
    if (draft) {
      const {id, grade} = draftIndex.get(slug)!;
      return buildEdition(slug, grade === 8 ? 'g8-' + id : id, draft);
    }
  }
  // Existing purchases on an inactive lesson cannot see work in progress.
  const row = await db.prepare(`SELECT value FROM app_settings WHERE key=?
    AND EXISTS (SELECT 1 FROM lesson_publication WHERE path=? AND active=1)`)
    .bind('grade7_release:'+slug,path).first<{value:string}>();
  if (row) return JSON.parse(row.value) as Edition;
}

// The public template has its own copy of the teacher's approved blocks. No
// references, crops, page URLs or unrevised textbook paragraphs are copied.
export async function publishEdition(db: D1Database, path: string, edition: Edition) {
  const key = 'lesson_text:inline7-' + edition.slug + ':';
  const {results} = await db.prepare('SELECT key,value FROM app_settings WHERE key LIKE ?')
    .bind(key+'%').all<{key:string;value:string}>();
  const edits = new Map(results.map(row => [row.key,row.value]));
  const release: Edition = {slug:edition.slug, private:false, sections:[]};
  for (const [i,section] of edition.sections.entries()) {
    const heading = edits.get(key+(2*i+1)) ?? section.heading;
    const text = edits.get(key+(2*i+2));
    if (section.text && (text === undefined || text.trim() === section.text.trim())) {
      return 'Prieš skelbdami perrašykite arba ištrinkite šios dalies tekstą „' + heading + '“.';
    }
    release.sections.push({heading, text:text ?? '', figures:section.figures});
  }
  await db.batch([
    db.prepare(`INSERT INTO app_settings(key,value) VALUES(?,?)
      ON CONFLICT(key) DO UPDATE SET value=excluded.value`)
      .bind('grade7_release:'+edition.slug,JSON.stringify(release)),
    db.prepare(`INSERT INTO lesson_publication(path,active) VALUES(?,1)
      ON CONFLICT(path) DO UPDATE SET active=1`).bind(path),
  ]);
}

// server.ts has already enforced teacher authentication and same-origin writes.
export async function draftRoute(db: D1Database, req: Request, route: string[]) {
  const [base,slug,action,index] = route;
  const grade = base === 'grade8-drafts' ? 8 : 7;
  const active = await activeLessonPaths(db);
  if (req.method === 'GET' && route.length === 1) {
    const lessons = Array.from(draftIndex).flatMap(([slug, {path, grade: level, ...details}]) =>
      level !== grade || active.has(path) ? [] : [{slug, ...details}]);
    return json({eligible: lessons.map(lesson => lesson.slug), index: lessons});
  }
  const entry = draftIndex.get(slug);
  if (!entry || entry.grade !== grade || active.has(entry.path)) return missing();
  const {path} = entry;
  if (req.method === 'GET' && route.length === 3 && (action === 'editor' || action === 'reference')) {
    const draft = await readDraft(db, path);
    if (!draft) return editor(grade);
    if (action === 'editor') return new Response(null, {
      status:302, headers:{...headers, Location:'/pamokos/'+slug},
    });
    return new Response(referenceView(slug,draft,grade), {headers:{...headers,
      'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    }});
  }
  if (route.length === 2) {
    await ensureDrafts(db);
    if (req.method === 'PUT') return save(db, req, path);
    if (req.method === 'GET') {
      const draft = await db.prepare(`SELECT text, revision, source, pages, reference, example FROM grade7_drafts
        WHERE path=? AND ${inactive}`).bind(path, path).first();
      return json({ draft });
    }
  }
  if (req.method === 'GET' && route.length === 4 && action === 'page' && /^[0-3]$/.test(index)) {
    await ensureDrafts(db);
    const row = await db.prepare(`SELECT image FROM grade7_draft_pages
      WHERE path=? AND position=? AND ${inactive}`).bind(path, Number(index), path).first<{image: number[]}>();
    return row ? new Response(Uint8Array.from(row.image), {headers: {...headers, 'Content-Type': 'image/jpeg'}}) : missing();
  }
  return missing();
}
