import './check-server-loader.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';

const db = new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').filter(f => f.endsWith('.sql')).sort()) {
  db.exec(readFileSync('drizzle/' + file, 'utf8'));
}
let beforeWrite;
class Statement {
  constructor(sql, args = []) { this.sql = sql; this.args = args; }
  bind(...args) { return new Statement(this.sql, args.map(v => v instanceof ArrayBuffer ? new Uint8Array(v) : v)); }
  async first() {
    if (this.sql.startsWith('UPDATE grade7_drafts')) beforeWrite?.();
    return db.prepare(this.sql).get(...this.args) ?? null;
  }
  async all() { return {results: db.prepare(this.sql).all(...this.args)}; }
  async run() { return {meta: db.prepare(this.sql).run(...this.args)}; }
}
const teacher = {'oai-authenticated-user-id': 'test', 'oai-authenticated-user-email': 'teacher@example.test'};
globalThis.__checkWorkerEnv = {
  TEACHER_EMAIL: teacher['oai-authenticated-user-email'],
  DB: {
    prepare: sql => new Statement(sql),
    async batch(statements) {
      if (statements[0].sql.startsWith('INSERT INTO grade7_drafts')) beforeWrite?.();
      db.exec('BEGIN');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        db.exec('COMMIT');
        return results;
      } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
  },
};
const {api, lessonCatalog} = await import('../lib/server.ts');
const {topics} = await import('../lib/lesson-offers.ts');
const origin = 'https://math.test';
const root = 'grade7-drafts';
const slug = 'daugiakampiai-1';
const path = '/api/laipsniu-pamoka/' + slug;
const endpoint = root + '/' + slug;
const image = 'data:image/jpeg;base64,' + Buffer.from([255,216,255,224,1,2,3,255,217]).toString('base64');
const seed = {revision: 0, text: 'Mokytojo tekstas √2', source: 'II dalis · 1 p.', images: [image]};
const call = async (route, method = 'GET', body, status = 200, headers = teacher) => {
  const request = new Request(origin + '/api/' + route, {
    headers: {origin, 'content-type': 'application/json', ...headers}, method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await api(request, route.split('/'));
  assert.equal(result.status, status, method + ' ' + route + ' returned ' + result.status);
  assert.match(result.headers.get('Cache-Control'), /no-store/);
  return result;
};
const get = async route => (await call(route)).json();
const publish = active => db.prepare('INSERT OR REPLACE INTO lesson_publication(path,active) VALUES(?,?)').run(path, active);
const catalogue = async headers => (await lessonCatalog(new Request(origin + '/daugiakampiai-tema', {headers}), 'daugiakampiai')).text();
const grade7 = topics.filter(t => t.grade === 7).flatMap(t => t.lessons.map(l => l.path.split('/').at(-1)));
const protectedIds = ['nelygybes-7','nelygybes-8','nelygybes-9','nelygybes-10','priklausomybes-1'];
const {eligible, index} = await get(root);
assert.equal(eligible.length, 62);
assert.deepEqual(eligible, grade7.filter(id => !protectedIds.includes(id)));
assert.deepEqual(index.map(entry => entry.slug), eligible);
assert.equal(index[0].id, '2.1');
assert.equal(index.at(-1).id, '12.5');
assert.equal(index.find(entry => entry.slug === 'nelygybes-11').id, '4.11');
assert.equal(index.find(entry => entry.slug === 'priklausomybes-2').id, '5.2');
assert.deepEqual(index.find(entry => entry.slug === slug), {
  id:'7.1', slug, title:'Trikampių rūšys', topic:'Trikampiai ir keturkampiai',
});
assert.match(await catalogue(teacher), /href="\/pamokos\/daugiakampiai-1"[^>]*>Redaguoti pamoką/);
assert.match(await catalogue(teacher), /href="\/api\/grade7-drafts\/daugiakampiai-1\/reference"/);
assert.match(await catalogue(teacher), /href="\/pamokos\/daugiakampiai-1#uzduociu-bankas"/);
assert.doesNotMatch(await catalogue({}), /grade7-drafts/);
assert.doesNotMatch(await catalogue(teacher), /data-publication-path="\/api\/laipsniu-pamoka\/daugiakampiai-1"/);
for (const id of [...protectedIds, 'kvadratine-saknis', 'skaiciu-aibes', 'unknown']) {
  await call(root + '/' + id, 'PUT', seed, 404);
  await call(root + '/' + id + '/editor', 'GET', undefined, 404);
}

const student = await (await call('students','POST',{name:'Student'})).json();
const login = await call('login','POST',{code:student.code},200,{});
const pupil = {cookie:login.headers.get('set-cookie').split(';')[0]};
for (const headers of [{},pupil]) {
  for (const route of [root,endpoint,endpoint+'/editor',endpoint+'/page/0']) {
    await call(route, 'GET', undefined, 403, headers);
  }
  await call(endpoint,'PUT',seed,403,headers);
}
await call(endpoint,'PUT',seed,403,{...teacher,origin:'https://other.test'});
assert.match(await (await call(endpoint + '/editor')).text(), /<div id="draft-app"><\/div>/);
assert.deepEqual(await get(endpoint), {draft:null});
for (const invalid of [
  {images:['bad']},{images:Array(5).fill(image)},{source:''},{text:'a'.repeat(65537)},
  {reference:'a'.repeat(65537)},{example:'a'.repeat(65537)},{example:null},{reference:false},
]) {
  await call(endpoint,'PUT',{...seed,...invalid},400);
}
assert.deepEqual(await get(endpoint), {draft:null});

// Simulate publication after the route has read its eligibility list.
beforeWrite = () => publish(1);
await call(endpoint, 'PUT', seed, 409);
beforeWrite = undefined;
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM grade7_draft_pages').get().n, 0);
publish(0);
const existing = ['lesson_question_bank:', 'lesson_text:', 'lesson_video:'].map(key => key + slug);
for (const key of existing) db.prepare('INSERT INTO app_settings(key,value) VALUES(?,?)').run(key, 'untouched');
assert.deepEqual(await (await call(endpoint, 'PUT', seed)).json(), {revision:1});
const firstDraft = {text:seed.text, reference:seed.text, example:'', source:seed.source, revision:1, pages:1};
assert.deepEqual(await get(endpoint), {draft:firstDraft});
const page = await call(endpoint + '/page/0');
assert.equal(page.headers.get('content-type'), 'image/jpeg');
assert.equal('data:image/jpeg;base64,' + Buffer.from(await page.arrayBuffer()).toString('base64'), image);
await call(endpoint + '/page/1', 'GET', undefined, 404);
await call(endpoint, 'PUT', {...seed, images:[image,image]}, 409);
await call(endpoint, 'PUT', {...seed, revision:1}, 400);
await call(endpoint, 'DELETE', undefined, 404);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM grade7_draft_pages').get().n, 1);
const edit = {revision:1,text:'Pakeistas tekstas ∠ABC',example:'∠ABC = 45°'};
await call(endpoint, 'PUT', {...edit, reference:'Neleistinas keitimas'}, 400);
await call(endpoint, 'PUT', {...edit, example:'a'.repeat(65537)}, 400);
assert.deepEqual(await (await call(endpoint, 'PUT', edit)).json(), {revision:2});
await call(endpoint, 'PUT', edit, 409);
beforeWrite = () => publish(1);
await call(endpoint, 'PUT', {revision:2,text:'This must not replace the draft'}, 409);
beforeWrite = undefined;
const afterPublication = await get(root);
assert.ok(!afterPublication.eligible.includes(slug));
assert.deepEqual(afterPublication.index, index.filter(entry => entry.slug !== slug));
for (const route of [endpoint,endpoint+'/editor',endpoint+'/page/0']) await call(route,'GET',undefined,404);
await call(endpoint,'PUT',edit,404);
assert.doesNotMatch(await catalogue(teacher), /grade7-drafts\/daugiakampiai-1\//);
assert.match(await catalogue(teacher), /href="\/pamokos\/daugiakampiai-1"/);
assert.doesNotMatch(await catalogue({}), /grade7-drafts/);
publish(0);
assert.deepEqual(await get(endpoint), {draft:{...firstDraft, ...edit, revision:2}});
for (const key of existing) assert.equal(db.prepare('SELECT value FROM app_settings WHERE key=?').get(key).value,'untouched');
const other = root + '/procentai-1';
const pages = [0,1,2,3].map(index => {
  const bytes = Buffer.alloc(360000, index);
  bytes.set([255,216,255,224]);
  bytes.set([255,217], bytes.length-2);
  return 'data:image/jpeg;base64,' + bytes.toString('base64');
});
const example = 'Iš 100 atimk 12', reference = 'Uždavinio sąlyga';
await call(other,'PUT',{...seed,images:pages,reference,example});
await call(other,'PUT',{text:'Naujas tekstas',revision:1});
assert.deepEqual((await get(other)).draft, {
  text:'Naujas tekstas', revision:2, example, reference, pages:4, source:seed.source,
});
await call(other,'PUT',{text:'Naujas tekstas',revision:2,example:''});
assert.equal((await get(other)).draft.example, '');
for (const [index,value] of pages.entries()) {
  const response = await call(other + '/page/' + index);
  assert.equal('data:image/jpeg;base64,' + Buffer.from(await response.arrayBuffer()).toString('base64'), value);
}
console.log('PASS: 62 eligible Grade 7 drafts, stable index, immutable references and exclusions, editable examples, teacher-only text/scans, duplicate and concurrent imports, stale saves, publication races and quiz preservation.');

// Exercise the same alias, authoring controls and access boundary as the lesson page.
const edition = 'inline7-' + slug;
const editPath = 'lesson-text/' + edition;
const imagesPath = 'lesson-images/' + edition;
const lessonRoute = path.slice(5);
const lessonHtml = async (headers = teacher) => (await call(lessonRoute,'GET',undefined,200,headers)).text();
const oldLink = await call(endpoint+'/editor','GET',undefined,302);
assert.equal(oldLink.headers.get('Location'),'/pamokos/'+slug);
assert.match(await (await call(endpoint+'/reference')).text(), /Mokytojo tekstas √2/);
assert.match(await lessonHtml(), /data-lesson="daugiakampiai-1" data-edition="inline7-daugiakampiai-1"/);
assert.match(await lessonHtml(), /Kuo skiriasi trikampiai\?/);
assert.match(await lessonHtml(), /Pakeistas tekstas ∠ABC/);
assert.match(await lessonHtml(), /<img class="diagram" [^>]+src="data:image\/svg\+xml/);
assert.doesNotMatch(await lessonHtml(), /\/page\/0|<image /);
assert.deepEqual((await get(editPath)).publication,{path,active:false});
for (const id of [...protectedIds, 'saknys']) {
  for (const prefix of ['lesson-text/','lesson-images/']) await call(prefix+'inline7-'+id,'GET',undefined,404);
}
const orderId = '12345678-0000-0000-0000-000000000001';
const token = 'A'.repeat(32);
const codeHash = Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
db.prepare('INSERT INTO lesson_orders(id,kind,offer_id,cents,session_id,code_hash,expires_at) VALUES(?,?,?,?,?,?,?)')
  .run(orderId,'lesson',slug,100,'cs_test_local',codeHash,Date.now()+3600000);
db.prepare('INSERT INTO lesson_order_publication(order_id,paths) VALUES(?,?)').run(orderId,JSON.stringify([path]));
const buyer = {cookie:'math_lesson_'+orderId+'='+token};
assert.doesNotMatch(await lessonHtml(buyer), /data-edition|grade7-drafts|Pakeistas tekstas/);
for (const user of [{},pupil,buyer]) {
  for (const route of [editPath,imagesPath,imagesPath+'/original/1']) await call(route,'GET',undefined,404,user);
  await call(endpoint+'/reference','GET',undefined,403,user);
}
const attemptedRelease = () => call('lesson-publication','PUT',{path,active:true,edition},409);
await call('lesson-publication','PUT',{path,active:true},409);
await attemptedRelease();
await call(editPath+'/9','PUT',{text:'no'},404);
await call(editPath+'/1','PUT',{text:'Antraštė <x>',size:'larger',runs:[['Antraštė <x>',1]]});
await call(editPath+'/8','PUT',{text:'Savas pavyzdys √9'});
assert.equal((await get(editPath)).blocks['8'],'Savas pavyzdys √9');
assert.deepEqual((await get(editPath)).formatting['1'],[['Antraštė <x>',1]]);
assert.equal((await get(editPath)).sizes['1'],'larger');
const upload = new FormData();
upload.set('width','64');
upload.set('image',new File([Uint8Array.of(255,216,255,1,255,217)],'test.jpg',{type:'image/jpeg'}));
const replace = new Request(origin+'/api/'+imagesPath+'/original/1',{method:'PUT',headers:{origin,...teacher},body:upload});
assert.equal((await api(replace,(imagesPath+'/original/1').split('/'))).status,200);
assert.equal((await get(imagesPath)).originals[0].replaced,1);
await call(imagesPath+'/original/1','PATCH',{width:52});
assert.equal((await get(imagesPath)).originals[0].width,52);
assert.equal((await get(endpoint)).draft.text,edit.text);
await attemptedRelease();
for (const i of [2,4,6]) await call(editPath+'/'+i,'PUT',{text:'Mokytojo pamoka '+i});
await call('lesson-publication','PUT',{path,active:true,edition});
const released = await lessonHtml(buyer);
assert.match(released,/Antraštė &lt;x&gt;/);
assert.match(released,/Mokytojo pamoka 2/);
assert.match(released,/data-replacement src="\/api\/lesson-images\/inline7-daugiakampiai-1\/original\/1"/);
assert.match(released,/max-width:52%/);
assert.doesNotMatch(released,/data:image\/svg/);
assert.doesNotMatch(released,/grade7-drafts|Pakeistas tekstas|Mokytojo tekstas √2|∠ABC|<image /);
assert.equal((await call(imagesPath+'/original/1','GET',undefined,200,buyer)).headers.get('Content-Type'),'image/jpeg');
await call(endpoint+'/page/0','GET',undefined,404);
await call(endpoint+'/reference','GET',undefined,404);
await call('lesson-publication','PUT',{path,active:false,edition});
await call(editPath+'/2','PUT',{text:'Dar neviešinti'});
await call(editPath,'GET',undefined,404,buyer);
assert.doesNotMatch(await lessonHtml(buyer),/grade7-drafts|data-edition|Dar neviešinti/);
for (const key of existing) assert.equal(db.prepare('SELECT value FROM app_settings WHERE key=?').get(key).value,'untouched');
console.log('PASS: private sections, inline formatting, replacement images, explicit release, escaping and prior purchasers.');

// All artwork is self-contained, correctly ordered and independent of private pages.
const {buildEdition,renderEdition} = await import('../lib/grade7-sections.ts');
const layouts = JSON.parse(readFileSync('lib/grade7-layout.json', 'utf8'));
const drawings = new Set();
const images = html => [...html.matchAll(/src="data:image\/svg\+xml;charset=utf-8,([^"]+)"/g)]
  .map(match => decodeURIComponent(match[1]));
let illustrated = 0;
for (const {id,slug} of index) {
  const mock = buildEdition(slug,id,{text:'Tekstas',example:'',source:'',reference:'',pages:0});
  const html = renderEdition(mock);
  const keys = mock.sections.flatMap(section => section.figures);
  const vectors = images(html);
  assert.equal(vectors.length,keys.length,id);
  if (keys.length) illustrated++;
  assert.equal((html.match(/<img class="diagram" [^>]+alt="[^"]+"/g)||[]).length,keys.length,id);
  for (const [i,key] of keys.entries()) {
    assert.equal(key,id+'-'+(i+1));
    drawings.add(key);
    const svg = vectors[i];
    assert.match(svg,/^<svg [^>]*viewBox="0 0 \d+ \d+"[^>]*>[\s\S]+<\/svg>$/);
    assert.doesNotMatch(svg,/<(?:script|image|use|style|foreignObject|iframe)\b|\b(?:on\w+|href)\s*=|url\((?!#)|<!|grade7-drafts/i);
  }
  // Old releases stored empty slots. They must never start showing the new art.
  const legacy = {...mock,private:false,sections:mock.sections.map(section =>
    ({...section,figures:section.figures.map(() => null)}))};
  const old = renderEdition(legacy);
  assert.equal(images(old).length,0);
  assert.equal((old.match(/class="diagram"/g)||[]).length, keys.length);
}
assert.equal(illustrated,43);
assert.equal(drawings.size,123);

// Simulate keeping, resizing and removing different images, then explicitly
// releasing rewritten text. A removal must not shift later slots.
const multi = 'nelygybes-2', multiKey = 'inline7-'+multi;
const multiPath = '/api/laipsniu-pamoka/'+multi;
const multiHtml = async (headers=teacher) => (await call(multiPath.slice(5),'GET',undefined,200,headers)).text();
await call(root+'/'+multi,'PUT',seed);
const all = images(await multiHtml());
assert.equal(all.length,4);
await call('lesson-images/'+multiKey+'/original/2','DELETE');
await call('lesson-images/'+multiKey+'/original/3','PATCH',{width:57});
const remaining = [all[0],all[2],all[3]];
assert.deepEqual(images(await multiHtml()),remaining);
for (let i=1;i<=layouts['4.2'].sections.length;i++) {
  await call('lesson-text/'+multiKey+'/'+(2*i),'PUT',{text:'Naujas paaiškinimas '+i});
}
await call('lesson-publication','PUT',{path:multiPath,active:true,edition:multiKey});
const rewritten = await multiHtml();
assert.deepEqual(images(rewritten),remaining);
assert.match(rewritten,/max-width:57%/);
assert.doesNotMatch(rewritten,/grade7-drafts|Mokytojo tekstas √2/);
const snapshot = db.prepare('SELECT value FROM app_settings WHERE key=?').get('grade7_release:'+multi).value;
assert.match(snapshot,/4\.2-1/);
assert.doesNotMatch(snapshot,/svg|jpeg|reference|Mokytojo tekstas √2/);
console.log('PASS: 123 vector drawings in 43 drafts, released rewrites, legacy slots, removal and resizing.');
