import './check-server-loader.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';

const db = new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').filter(f => f.endsWith('.sql')).sort()) {
  db.exec(readFileSync('drizzle/' + file, 'utf8'));
}
class Statement {
  constructor(sql, args = []) { this.sql = sql; this.args = args; }
  bind(...args) { return new Statement(this.sql, args.map(v => v instanceof ArrayBuffer ? new Uint8Array(v) : v)); }
  async first() {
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
const {api} = await import('../lib/server.ts');
const {topics} = await import('../lib/lesson-offers.ts');
const origin = 'https://math.test';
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
const {readBank, sampleQuestions, checkAnswer, questionFields} = await import('../lib/lesson-question-bank.ts');
const layouts = JSON.parse(readFileSync('lib/grade8-layout.json','utf8'));
const root = 'grade8-drafts';
const {eligible, index} = await get(root);
assert.equal(index.length,24);
assert.equal(new Set(eligible).size,24);
assert.equal(Object.keys(layouts).length,24);
assert.deepEqual(index.map(d => d.slug),eligible);
const offered = new Map(topics.filter(t => t.grade === 8).flatMap(t =>
  t.lessons.map(l => [l.path.split('/').at(-1), l])));
const previous = await get('grade7-drafts');
assert.equal(previous.eligible.length,62);
assert.ok(!eligible.some(slug => previous.eligible.includes(slug)));
const slug = 'plokstumos-1';
const endpoint = root+'/'+slug;
const path = '/api/laipsniu-pamoka/'+slug;
const route = path.slice(5);
const edition = 'inline7-'+slug;
const editPath = 'lesson-text/'+edition;
const imagesPath = 'lesson-images/'+edition;
const imageData = [1,2].map(n => 'data:image/jpeg;base64,' +
  Buffer.from([255,216,255,224,n,255,217]).toString('base64'));
const seed = {revision:0,source:'Sintetinis šaltinis',reference:'Privati nuoroda',
  example:'Privatus pavyzdys',text:'Bandomasis tekstas',images:imageData};
for (const other of ['grade7-drafts/'+slug,root+'/daugiakampiai-1',root+'/kvadratine-saknis']) {
  await call(other,'PUT',seed,404);
}
const student = await (await call('students','POST',{name:'Student'})).json();
const login = await call('login','POST',{code:student.code},200,{});
const pupil = {cookie:login.headers.get('set-cookie').split(';')[0]};
// A grade purchase predating the publication snapshot table has no stored paths.
const orderId = '12345678-0000-0000-0000-000000000001';
const token = 'A'.repeat(32);
const codeHash = Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))).toString('hex');
db.prepare('INSERT INTO lesson_orders(id,kind,offer_id,cents,session_id,code_hash,expires_at) VALUES(?,?,?,?,?,?,?)')
  .run(orderId,'grade','8',100,'cs_test_local',codeHash,Date.now()+3600000);
const buyer = {cookie:'math_lesson_'+orderId+'='+token};
const privateText = /Privatus pavyzdys|Bandomasis tekstas|Privati nuoroda|Sintetinis šaltinis|grade8-drafts/;
await call(endpoint,'PUT',seed,403,{...teacher,origin:'https://other.test'});
let count = 0, blocks;
const allKeys = new Set();
let illustrations = 0;
for (const item of index) {
  const lesson = offered.get(item.slug);
  assert.ok(lesson && lesson.title === item.title && !/^\d+\./.test(item.title), item.slug);
  const layout = layouts[item.id] ?? layouts['g8-'+item.id];
  assert.ok(layout?.sections.length >= 3,item.slug);
  const text = Array.from({length:layout.lines},(_,i) => 'Bandomasis tekstas '+i).join('\n');
  const draftRoute = root+'/'+item.slug;
  await call(draftRoute,'PUT',{...seed,text});
  const html = await (await call(lesson.path.slice(5))).text();
  assert.match(html, /data-worked-quiz="true"/);
  const keys = layout.sections.flatMap(section => section.slice(2));
  assert.ok(keys.length >= 1,item.slug);
  const vectors = [...html.matchAll(/src="data:image\/svg\+xml;charset=utf-8,([^"]+)"/g)];
  assert.equal(vectors.length,keys.length,item.slug);
  for (const [i,key] of keys.entries()) {
    assert.ok(!allKeys.has(key),key);
    allKeys.add(key);
    const svg = decodeURIComponent(vectors[i][1]);
    assert.match(svg,/^<svg [^>]*viewBox="0 0 \d+ \d+"[^>]*>[\s\S]+<\/svg>$/);
    assert.doesNotMatch(svg,/<(?:script|image|use|foreignObject|iframe)\b|\b(?:on\w+|href)\s*=|url\((?!#)|<!/i);
  }
  const total = 2*(layout.sections.length+1);
  assert.deepEqual([...html.matchAll(/data-lesson-text="(\d+)"/g)].map(m => Number(m[1])),
    Array.from({length:total},(_,i) => i+1),item.slug);
  assert.equal((html.match(/<p data-lesson-text="\d+">Bandomasis tekstas/g)||[]).length,layout.sections.length);
  assert.match(html,/Privatus pavyzdys/);
  assert.doesNotMatch(html,/Privati nuoroda|Sintetinis šaltinis|\/page\/\d|data:image\/jpeg/);
  if (item.slug === slug) blocks = total;
  assert.deepEqual((await get('lesson-text/inline7-'+item.slug)).publication,{path:lesson.path,active:false});
  const bank = await readBank(globalThis.__checkWorkerEnv.DB,item.slug);
  assert.equal(bank.questions.length,50,item.slug);
  assert.equal(new Set(bank.questions.map(q => q.expression)).size,50,item.slug);
  assert.notEqual(bank.revision,'seed-v1');
  const seen = new Map();
  const answers = new Map(bank.questions.map(q=>[q.id,q]));
  const quiz = 'lesson-test/'+item.slug;
  await call(quiz+'/start','POST',{},404,pupil);
  const start = await (await call(quiz+'/start','POST',{preview:true})).json();
  assert.equal(start.questions.length,10);
  assert.equal(start.revision,bank.revision);
  await call(quiz+'/answer','POST',{revision:'seed-v1',id:start.questions[0].id,answer:'0'},409);
  for (let turn=0;turn<5;turn++) {
    const test = sampleQuestions(item.slug,bank,seen);
    assert.deepEqual(test.map(q=>q.difficulty),[1,2,3,4,5,6,7,8,9,10]);
    for (const q of test) {
      assert.ok(!seen.has(q.id) && !('answer' in q) && !('solution' in q), item.slug);
      assert.ok(!('hint' in q));
      if (q.figure) {
        assert.match(q.figure.svg,/^<svg [^>]+>[\s\S]+<\/svg>$/);
        assert.doesNotMatch(q.figure.svg,/<(?:script|image|use|foreignObject|iframe)\b|\b(?:on\w+|href)\s*=|NaN|undefined|Infinity/i);
        assert.ok(q.figure.alt);
        illustrations++;
      }
      const source = answers.get(q.id);
      assert.ok(questionFields(source,item.slug));
      assert.equal(checkAnswer(source.answer,source.answer),true);
      assert.match(source.solution, /[a-ząčęėįšųūž]{4}/iu);
      assert.ok(source.solution.includes(source.answer) && source.solution !== source.hint);
      const submission = {revision:bank.revision, id:q.id, preview:true, showSolution:true};
      const response = await call(quiz+'/answer','POST',{...submission,answer:'-999999'});
      assert.deepEqual(await response.json(),{correct:false,solution:source.solution});
      seen.set(q.id,turn);
    }
  }
  count += seen.size;
}
assert.equal(count,1200);
assert.ok(illustrations >= 230);
console.log('PASS: all '+count+' mistakes return worked answers, '+illustrations+' illustrated questions.');
assert.deepEqual(await get('grade7-drafts'),previous);
assert.equal((await get(endpoint)).draft.pages,2);
await call(endpoint,'PUT',seed,409);
for (const [i,value] of imageData.entries()) {
  const page = await call(endpoint+'/page/'+i);
  assert.equal(page.headers.get('content-type'),'image/jpeg');
  assert.equal('data:image/jpeg;base64,'+Buffer.from(await page.arrayBuffer()).toString('base64'),value);
}
assert.match(await (await call(endpoint+'/reference')).text(),/Privati nuoroda/);
for (const user of [{},pupil,buyer]) {
  for (const target of [root,endpoint,endpoint+'/editor',endpoint+'/reference',endpoint+'/page/0']) {
    await call(target,'GET',undefined,403,user);
  }
  await call(endpoint,'PUT',seed,403,user);
  for (const target of [editPath,imagesPath,imagesPath+'/original/1']) await call(target,'GET',undefined,404,user);
  assert.doesNotMatch(await (await call(route,'GET',undefined,404,user)).text(),privateText);
}
const publish = (active,status=200) => call('lesson-publication','PUT',{path,active,edition},status);
await call('lesson-publication','PUT',{path,active:true},409);
await publish(true,409);
await call(imagesPath+'/original/1','PATCH',{width:52});
assert.ok(blocks >= 8);
for (let i=2;i<blocks;i+=2) await call(editPath+'/'+i,'PUT',{text:'Pakeistas turinys '+i});
await publish(true,409);
await call(editPath+'/'+blocks,'PUT',{text:'Savas pavyzdys'});
await publish(true);
assert.ok(!(await get(root)).eligible.includes(slug));
const released = await (await call(route,'GET',undefined,200,buyer)).text();
assert.match(released,/Pakeistas turinys 2/);
assert.match(released,/Savas pavyzdys/);
assert.match(released,/max-width:52%/);
assert.doesNotMatch(released,privateText);
for (const target of [endpoint,endpoint+'/page/1',endpoint+'/reference']) await call(target,'GET',undefined,404);
await publish(false);
await call(editPath+'/2','PUT',{text:'Dar neviešinti'});
await call(editPath,'GET',undefined,404,buyer);
assert.doesNotMatch(await (await call(route,'GET',undefined,404,buyer)).text(),/Dar neviešinti/);
console.log('PASS: 24 teacher-only Grade 8 drafts, '+allKeys.size+' drawing slots, 1,200 rotating questions, private references, release guards and legacy grade purchases.');

