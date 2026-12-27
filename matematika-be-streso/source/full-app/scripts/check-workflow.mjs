import './check-server-loader.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
const sqlite=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+file,'utf8'));
class Statement {constructor(sql,args=[]){this.sql=sql;this.args=args;}bind(...args){return new Statement(this.sql,args.map(value=>value instanceof ArrayBuffer?new Uint8Array(value):value));}async first(){return sqlite.prepare(this.sql).get(...this.args)||null;}async all(){return {results:sqlite.prepare(this.sql).all(...this.args)};}async run(){return sqlite.prepare(this.sql).run(...this.args);}}
const bucket=new Map();globalThis.__checkWorkerEnv={DB:{prepare:s=>new Statement(s),batch:async list=>{sqlite.exec('BEGIN');try{const out=[];for(const s of list)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}},BUCKET:{put:async(id,b)=>bucket.set(id,b),get:async id=>bucket.has(id)?{body:bucket.get(id)}:null,delete:async id=>bucket.delete(id)}};
const {ensureLessonPublication}=await import('../lib/lesson-publication.ts');
const {ensureAccessCodes}=await import('../lib/access-codes.ts');
const {teacherLessonCodes}=await import('../lib/teacher-lesson-codes.ts');
for(const initialize of [ensureLessonPublication,ensureAccessCodes,teacherLessonCodes]){
 const pending=[];
 const start=()=>new Promise(resolve=>pending.push(resolve));
 const database={
  batch:start,
  prepare:()=>({run:start,all:async()=>({results:[]})}),
 };
 const abandonedRequest=initialize(database);
 const laterRequest=initialize(database);
 assert.equal(pending.length,2,'A later request must start its own D1 work');
 pending[1]([]);
 await laterRequest;
 await initialize(database);
 assert.equal(pending.length,2,'Completed schema setup should be reused');
 pending[0]([]);
 await abandonedRequest;
}
console.log('PASS: lesson database setup shares completion only, never another request’s pending D1 work.');
const {api}=await import('../lib/server.ts');
const origin='https://math.test';const teacher={'oai-authenticated-user-id':'owner','oai-authenticated-user-email':'andrej.spilevoj@gmail.com'};
async function call(path,method='GET',body,headers={},expected=200){const h={...headers};if(method!=='GET')h.origin=origin;if(body&&!(body instanceof FormData))h['Content-Type']='application/json';const r=await api(new Request(origin+'/api/'+path,{method,headers:h,body:body instanceof FormData?body:body?JSON.stringify(body):undefined}),path.split('?')[0].split('/'));assert.equal(r.status,expected,await r.clone().text());return r;}
async function data(...args){return (await call(...args)).json();}
const A=await data('students','POST',{name:'A',email:'a@example.test'},teacher),B=await data('students','POST',{name:'B'},teacher),C=await data('students','POST',{name:'C'},teacher);
async function login(code){const r=await call('login','POST',{code});assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);return {cookie:r.headers.get('set-cookie').split(';')[0]};}
const a=await login(A.code),b=await login(B.code),c=await login(C.code);
await call('students','GET',null,a,403);await call('tasks','GET',null,{},401);
const f=new FormData();f.set('title','Angles');f.set('body','Find x');f.append('students',A.id);f.append('students',B.id);f.append('files',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'angles.png',{type:'image/png'}));const task=await data('tasks','POST',f,teacher);assert.equal(task.queued,1);
assert.equal((await data('tasks','GET',null,a)).length,1);assert.equal((await data('tasks','GET',null,c)).length,0);
await call('tasks/'+task.id,'GET',null,c,404);
const detail=await data('tasks/'+task.id,'GET',null,a);const file=detail.files[0].id;await call('files/'+file,'GET',null,a);await call('files/'+file,'GET',null,c,404);
const reply=new FormData();reply.set('task',task.id);reply.set('student',B.id);reply.set('body','x=70');reply.append('files',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'solution.png',{type:'image/png'}));await data('messages','POST',reply,a);
const da=await data('tasks/'+task.id,'GET',null,a),db=await data('tasks/'+task.id,'GET',null,b);assert.equal(da.messages.length,1);assert.equal(db.messages.length,0);assert.equal(da.studentId,A.id,'Student cannot impersonate requested recipient');await call('files/'+da.files.find(f=>f.message_id).id,'GET',null,b,403);
const bad=new FormData();bad.set('task',task.id);bad.append('files',new File(['<svg onload=alert(1)>'],'bad.svg',{type:'image/svg+xml'}));await call('messages','POST',bad,a,400);
const cross=new Request(origin+'/api/students',{method:'POST',headers:{...teacher,origin:'https://evil.test','Content-Type':'application/json'},body:'{"name":"bad"}'});assert.equal((await api(cross,['students'])).status,403);
const question=new FormData();question.set('body','Kaip spręsti kitą uždavinį?');const q=await data('questions','POST',question,a);assert.equal((await data('tasks/'+q.id,'GET',null,a)).task.kind,'question');await call('tasks/'+q.id,'GET',null,b,404);assert.equal((await data('notifications','GET',null,teacher)).pending.count,3);
const updated=await data('students/'+A.id,'PATCH',{rotate:true},teacher);await call('tasks','GET',null,a,401);await call('login','POST',{code:A.code},{},401);const newA=await login(updated.code);await data('students/'+A.id,'PATCH',{active:false},teacher);await call('tasks','GET',null,newA,401);

await call('students','POST',{name:'Old service',email:'remote@example.test',student_group:'remote'},teacher,410);
const {hash:fixtureHash}=await import('../lib/server.ts');
const archiveCode='R'.repeat(16);
sqlite.prepare("INSERT INTO students(id,name,email,code_hash,created,student_group,service_plan) VALUES (?,?,?,?,?,'remote','homework')")
 .run('retired-student','Retired student','remote@example.test',await fixtureHash(archiveCode),new Date().toISOString());
const archive=await login(archiveCode);
assert.equal((await data('me','GET',null,archive)).user.student_group,'remote');
assert.deepEqual(await data('tasks','GET',null,archive),[]);
const retiredRequest=new FormData();retiredRequest.set('body','A new request');
await call('questions','POST',retiredRequest,archive,410);
await call('lesson-code-register','GET',null,{},401);
await call('lesson-code-register','GET',null,archive,403);
const codeRegister=await call('lesson-code-register','GET',null,teacher);
assert.equal(codeRegister.headers.get('cache-control'),'private, no-store');
assert.match(await codeRegister.text(),/Prieigos kodai/);

console.log('PASS: creation, remembered sessions, multi-recipient tasks, image uploads, private replies/files, role checks, CSRF, queued email, code rotation and deactivation.');

// Passwords and credits exercise the real standalone API with synthetic test credentials.
sqlite.exec('DELETE FROM auth_attempts');
Object.assign(globalThis.__checkWorkerEnv,{DEPLOYMENT_TARGET:'cloudflare',GOOGLE_CLIENT_SECRET:'test-only-password-pepper',GOOGLE_CLIENT_ID:'test-client'});
const google=await import('../lib/google.ts');
const ownerSession='t'.repeat(43);
sqlite.prepare('INSERT INTO teacher_sessions(hash,email,expires) VALUES(?,?,?)').run(await google.digest(ownerSession),'andrej.spilevoj@gmail.com',Date.now()+60000);
let owner={cookie:'__Host-math_teacher='+ownerSession};
assert.equal((await data('login/options')).teacherPasswordReady,false);
await call('teacher/password','POST',{password:'FixtureTeacherPass1!'},{},401);
const setup=await call('teacher/password','POST',{password:'FixtureTeacherPass1!'},owner);owner={cookie:setup.headers.get('set-cookie').split(';')[0]};
assert.equal((await data('login/options')).teacherPasswordReady,true);
assert.equal((await data('me','GET',null,owner)).user.role,'teacher');
assert.ok(!sqlite.prepare("SELECT value FROM app_settings WHERE key='teacher_password'").get().value.includes('FixtureTeacherPass1!'));
await call('teacher/login','POST',{email:'andrej.spilevoj@gmail.com',password:'wrong'},{},401);
const teacherLogin=await call('teacher/login','POST',{email:'andrej.spilevoj@gmail.com',password:'FixtureTeacherPass1!'});owner={cookie:teacherLogin.headers.get('set-cookie').split(';')[0]};
await call('students','POST',{name:'Short pass',username:'short.pass',password:'short'},owner,400);
const account=await data('students','POST',{name:'Petras',email:'petras@example.test',username:'Petras.J',password:'FixtureStudentPass1',student_group:'regular'},owner);
assert.equal(account.username,'petras.j');assert.equal(account.code,undefined);
await call('students','POST',{name:'Duplicate',username:'PETRAS.J',password:'FixtureStudentPass2'},owner,400);
await call('login','POST',{username:'petras.j',password:'incorrect'},{},401);
await call('login','POST',{username:'missing.user',password:'incorrect'},{},401);
const r=await call('login','POST',{username:'PETRAS.J',password:'FixtureStudentPass1'});const pupil={cookie:r.headers.get('set-cookie').split(';')[0]};
assert.equal((await data('me','GET',null,pupil)).user.name,'Petras');
assert.ok(!JSON.stringify(await data('students','GET',null,owner)).includes('password_hash'));
assert.ok(!sqlite.prepare('SELECT password_hash FROM students WHERE id=?').get(account.id).password_hash.includes('FixtureStudentPass1'));
await call('teacher/password','POST',{password:'FixtureNewTeacherPass1!'},pupil,403);
await data('students/'+account.id,'PATCH',{name:'Petras',email:'petras@example.test',username:'petras.j',password:'FixtureStudentPass2',student_group:'regular'},owner);
await call('tasks','GET',null,pupil,401);await call('login','POST',{username:'petras.j',password:'FixtureStudentPass1'},{},401);
await call('login','POST',{username:'petras.j',password:'FixtureStudentPass2'});
await call('teacher/password','POST',{currentPassword:'wrong',password:'FixtureNewTeacherPass1!'},owner,403);
const changed=await call('teacher/password','POST',{currentPassword:'FixtureTeacherPass1!',password:'FixtureNewTeacherPass1!'},owner);
await call('tasks','GET',null,owner,401);owner={cookie:changed.headers.get('set-cookie').split(';')[0]};
assert.equal((await data('me','GET',null,owner)).user.role,'teacher');
await call('teacher/login','POST',{email:'andrej.spilevoj@gmail.com',password:'FixtureTeacherPass1!'},{},401);
await call('teacher/login','POST',{email:'andrej.spilevoj@gmail.com',password:'FixtureNewTeacherPass1!'});
sqlite.exec('DELETE FROM auth_attempts');
for(let n=0;n<12;n++)await call('login','POST',{username:'rate.test',password:'incorrect'},{'cf-connecting-ip':'192.0.2.'+n},401);
await call('login','POST',{username:'rate.test',password:'incorrect'},{'cf-connecting-ip':'192.0.2.99'},429);
console.log('PASS: manual usernames/passwords, owner password bootstrap/change, salted password hashes, old-session revocation, throttling, and retired service access.');

// Publication is separate from lesson content and historical purchases.
const publicationRoute = 'lesson-publication';
const freeLesson = '/bandymai/saknys';
const paidLesson = '/bandymai/kvadratine-saknis';
const unpublishedLesson = '/bandymai/kubine-saknis';
const {hash, lessonAccessStatus, lessonCatalog} = await import('../lib/server.ts');
const {lessonCheckout} = await import('../lib/lesson-payments.ts');
const {catalogRoute} = await import('../lib/lesson-catalog.ts');
const {catalogLessonPath} = await import('../lib/lesson-payments.ts');
const requestFor = (path, headers) => new Request(origin + path, {headers});
const show = (path, headers) => lessonCatalog(requestFor(path, headers), catalogRoute(path));
const publicationMigration = readFileSync('drizzle/0005_lesson_publication.sql','utf8');
sqlite.exec('DROP TABLE lesson_order_publication; DROP TABLE lesson_publication;');
const legacyCode = 'A'.repeat(32);
sqlite.prepare('INSERT INTO lesson_orders VALUES (?,?,?,?,?,?,?)').run(
  '00000000-0000-4000-8000-000000000001', 'topic', 'saknu', 500,
  'cs_test_legacy', await hash(legacyCode), Date.now() + 60_000,
);
sqlite.exec(publicationMigration);
assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM lesson_publication').get().count, 0);
assert.deepEqual(await data(publicationRoute + '/booking'), {topics: []});
assert.equal((await show('/saknu-tema.html')).status, 404);
assert.doesNotMatch(await (await show('/pamokos.html')).text(), /saknu-tema/);
const teacherTopic = await (await show('/saknu-tema', owner)).text();
assert.match(teacherTopic, /Nepaskelbta/);
assert.match(teacherTopic, /href="\/pamokos\/kvadratine-saknis#uzduociu-bankas"/);
assert.equal(catalogLessonPath('/pamokos/saknys'), freeLesson);
assert.equal(catalogLessonPath('/pamokos/unknown-lesson'), undefined);
assert.match(await (await show('/saknu-tema', owner)).text(), /href="\/pamokos\/kubine-saknis"/);
assert.equal(catalogLessonPath(freeLesson+'.html'), freeLesson);
assert.equal(catalogLessonPath(freeLesson+'/index.html'), freeLesson);
assert.equal(catalogLessonPath(freeLesson+'.js'), freeLesson);
assert.equal(await lessonAccessStatus(requestFor(freeLesson), freeLesson), 404);
assert.equal(await lessonAccessStatus(requestFor(freeLesson, owner), freeLesson), 200);
await call('aibiu-pamoka/skaiciu-aibes','GET',null,{},404);
await call('aibiu-pamoka/skaiciu-aibes','GET',null,owner);
await call('lesson-text/saknys','GET',null,{},404);
assert.deepEqual((await data('lesson-text/saknys','GET',null,owner)).publication, {path:freeLesson,active:false});
await call(publicationRoute,'PUT',{path:freeLesson,active:true},pupil,403);
await call(publicationRoute,'PUT',{path:freeLesson,active:true},teacher,403);
await call(publicationRoute,'PUT',{path:'/bad-lesson',active:true},owner,400);
const legacyCookie = (await call('lesson-payments/redeem','POST',{code:legacyCode})).headers.get('set-cookie').split(';')[0];
assert.equal(await lessonAccessStatus(requestFor(paidLesson,{cookie:legacyCookie}),paidLesson),200);
assert.match(await (await show('/saknu-tema',{cookie:legacyCookie})).text(), /Kubinė šaknis/);

const settings = {STRIPE_TEST_SECRET_KEY:'sk_test_fixture',STRIPE_TEST_WEBHOOK_SECRET:'whsec_fixture'};
const checkoutLesson = (kind,id) => lessonCheckout(new Request(origin+'/api/lesson-payments/checkout',{
  method:'POST',body:JSON.stringify({kind,id}),
}),globalThis.__checkWorkerEnv.DB,settings);
let stripeCalls = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  assert.equal(url,'https://api.stripe.com/v1/checkout/sessions');
  assert.equal(options.method,'POST');
  stripeCalls++;
  return Response.json({livemode:false,url:'https://checkout.stripe.com/test'});
};
try {
  for (const [kind,id] of [['lesson','saknu-1'],['lessons','saknu-1,saknu-2'],['topic','saknu'],['grade','8']]) {
    assert.equal((await checkoutLesson(kind,id)).status,409);
  }
  assert.equal(stripeCalls,0);
  await data(publicationRoute,'PUT',{path:freeLesson,active:true},owner);
  assert.equal(await lessonAccessStatus(requestFor(freeLesson),freeLesson),200);
  assert.doesNotMatch(await (await show('/pamokos')).text(), /data-code-purchase/);
  assert.deepEqual(await data(publicationRoute+'/booking'),{topics:[]});
  assert.equal((await checkoutLesson('topic','saknu')).status,409);
  await data(publicationRoute,'PUT',{path:paidLesson,active:true},owner);
  for (const route of ['/pamokos', '/saknu-tema']) {
    const page = await (await show(route)).text();
    assert.match(page, /<aside class="card offer inline-purchase"[\s\S]*?data-code-purchase/);
    assert.match(page, /<script src="\/pamoku-prieiga\.js\?v=chapter-prices" defer>/);
    assert.doesNotMatch(await (await show(route,owner)).text(), /data-code-purchase/);
  }
  sqlite.exec(publicationMigration);
  assert.equal(await lessonAccessStatus(requestFor(paidLesson),paidLesson),403);
  const booking = await data(publicationRoute+'/booking');
  assert.equal(booking.topics.length,1);
  assert.equal(booking.topics[0].lessons[0],'Kvadratinė šaknis');
  assert.equal(booking.topics[0].lessons[1],null);
  assert.doesNotMatch(await (await show('/saknu-tema')).text(), /Kubinė šaknis/);
  assert.equal((await checkoutLesson('lessons','saknu-1,saknu-2')).status,409);
  assert.equal((await checkoutLesson('topic','saknu')).status,200);
  const snapshot = sqlite.prepare('SELECT order_id,paths FROM lesson_order_publication').get();
  assert.deepEqual(JSON.parse(snapshot.paths),[paidLesson,freeLesson]);
  await data(publicationRoute,'PUT',{path:unpublishedLesson,active:true},owner);
  assert.equal((await checkoutLesson('lessons','saknu-1,saknu-2')).status,200);
  await data(publicationRoute,'PUT',{path:paidLesson,active:false},owner);
  assert.equal((await checkoutLesson('lesson','saknu-1')).status,409);
  assert.equal(await lessonAccessStatus(requestFor(paidLesson),paidLesson),404);
  assert.equal(await lessonAccessStatus(requestFor(paidLesson,{cookie:legacyCookie}),paidLesson),200);
  const newCode = 'B'.repeat(32);
  sqlite.prepare('UPDATE lesson_orders SET session_id=?,code_hash=?,expires_at=? WHERE id=?')
    .run('cs_test_new',await hash(newCode),Date.now()+60_000,snapshot.order_id);
  const newCookie = (await call('lesson-payments/redeem','POST',{code:newCode})).headers.get('set-cookie').split(';')[0];
  assert.equal(await lessonAccessStatus(requestFor(paidLesson,{cookie:newCookie}),paidLesson),200);
  assert.equal(await lessonAccessStatus(requestFor(unpublishedLesson,{cookie:newCookie}),unpublishedLesson),403);
  assert.equal(stripeCalls,2);
} finally {
  globalThis.fetch = originalFetch;
}
console.log('PASS: lesson publication migration, teacher authorization and preview, public visibility, checkout filtering, and legacy and new paid access.');

const {lessonWebhook, redeemLessonCode} = await import('../lib/lesson-payments.ts');
const {createHmac} = await import('node:crypto');
let cartOrder;
let stripeCart;
globalThis.fetch = async (url, options) => {
  assert.equal(url,'https://api.stripe.com/v1/checkout/sessions');
  stripeCart = options.body;
  cartOrder = stripeCart.get('client_reference_id');
  return Response.json({livemode:false,url:'https://checkout.stripe.com/test'});
};
try {
  const cart = quantities => lessonCheckout(new Request(origin+'/api/lesson-payments/checkout',{
    method:'POST',body:JSON.stringify({kind:'codes',quantities}),
  }),globalThis.__checkWorkerEnv.DB,settings);
  assert.equal((await cart({lesson:0})).status,400);
  assert.equal((await cart({topic:30,grade:1})).status,400);
  assert.equal((await cart({lesson:2,topic:1,grade:1})).status,200);
  assert.equal(stripeCart.get('line_items[0][quantity]'),'2');
  assert.equal(stripeCart.get('line_items[1][price_data][unit_amount]'),'500');
  assert.equal(stripeCart.get('line_items[2][price_data][unit_amount]'),'2000');
} finally {
  globalThis.fetch = originalFetch;
}
const notifications = [];
const send = async notification => {
  notifications.push(notification);
  sqlite.prepare("UPDATE notifications SET status='sent' WHERE id=?").run(notification.id);
  return true;
};
const completed = (cents,validSignature=true) => {
  const body = JSON.stringify({type:'checkout.session.completed',livemode:false,data:{object:{
    id:'cs_test_codes',livemode:false,client_reference_id:cartOrder,mode:'payment',
    payment_status:'paid',currency:'eur',amount_total:cents,customer_details:{email:'buyer@example.test'},
  }}});
  const timestamp = Math.floor(Date.now()/1000);
  const signature = createHmac('sha256',settings.STRIPE_TEST_WEBHOOK_SECRET).update(timestamp+'.'+body).digest('hex');
  const headers = {'Stripe-Signature':'t='+timestamp+',v1='+(validSignature?signature:'0'.repeat(64))};
  return lessonWebhook(new Request(origin+'/api/lesson-payments/webhook',{method:'POST',body,headers}),
    globalThis.__checkWorkerEnv.DB,settings,send);
};
assert.equal((await completed(2700,false)).status,400);
assert.equal((await completed(2600)).status,409);
assert.equal((await completed(2700)).status,200);
assert.equal((await completed(2700)).status,200);
assert.equal(notifications.length,1);
assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM lesson_access_codes').get().count,4);
const [firstCode,secondCode,topicCode] = notifications[0].body.match(/[A-F0-9]{32}/g);
assert.notEqual(firstCode,secondCode);
const redeemCode = (code,target,lesson) => redeemLessonCode(new Request(origin+'/api/lesson-payments/redeem',{
  method:'POST',body:JSON.stringify({code,target,lesson}),
}),globalThis.__checkWorkerEnv.DB,send);
assert.deepEqual((await (await redeemCode(firstCode)).json()).choices.map(choice=>choice.id),['saknu-2']);
assert.equal((await redeemCode(firstCode,'saknu-1')).status,409);
assert.deepEqual((await (await redeemCode(firstCode,undefined,unpublishedLesson)).json()).choices.map(choice=>choice.id),['saknu-2']);
assert.deepEqual((await (await redeemCode(firstCode,undefined,paidLesson)).json()).choices,[]);
assert.equal((await redeemCode(firstCode,'saknu-2',paidLesson)).status,409);
const activated = await redeemCode(firstCode,'saknu-2',unpublishedLesson);
assert.equal(activated.status,200);
assert.equal((await activated.json()).destination,'/pamokos/kubine-saknis');
assert.match(notifications[1].body,/Kubinė šaknis/);
const activatedCookie = activated.headers.get('set-cookie').split(';')[0];
assert.equal(await lessonAccessStatus(requestFor(unpublishedLesson,{cookie:activatedCookie}),unpublishedLesson),200);
assert.equal(await lessonAccessStatus(requestFor(paidLesson,{cookie:activatedCookie}),paidLesson),404);
assert.equal((await redeemCode(firstCode,'saknu-1')).status,409);
assert.equal((await redeemCode(firstCode)).status,200);
assert.equal(notifications.length,2);
const topicActivation = await redeemCode(topicCode,'saknu',unpublishedLesson);
assert.equal(topicActivation.status,200);
assert.equal((await topicActivation.json()).destination,'/pamokos/kubine-saknis');
sqlite.prepare("UPDATE lesson_orders SET session_id='cs_live_register_fixture' WHERE id=?").run(cartOrder);
const paidRegister = await (await call('lesson-code-register','GET',null,owner)).text();
assert.ok(paidRegister.includes(firstCode));
assert.match(paidRegister,/Kubinė šaknis/);
sqlite.prepare("UPDATE lesson_orders SET session_id='cs_test_codes' WHERE id=?").run(cartOrder);
await data(publicationRoute,'PUT',{path:unpublishedLesson,active:false},owner);
assert.equal(await lessonAccessStatus(requestFor(unpublishedLesson,{cookie:activatedCookie}),unpublishedLesson),200);
assert.equal((await redeemCode(secondCode,'saknu-2')).status,409);
console.log('PASS: mixed code checkout, Stripe signature and amount, replay-safe issuance, activation email, permanent code binding and paid access.');

const {topics:lessonTopics,grade8PartTwoPaths} = await import('../lib/lesson-offers.ts');
const {renderLockedLesson} = await import('../lib/locked-lesson.ts');
const {lockedLesson} = await import('../lib/server.ts');
const cubeText = 'lesson-text/kubine-saknis';
const videoSetting = cubeText+'/video';
const youtubeId = 'M7lc1UVf-VE';
const youtubeLink = 'https://www.youtube.com/watch?v='+youtubeId;
await call(videoSetting,'PUT',{url:youtubeLink},pupil,403);
await call(videoSetting,'PUT',{url:'https://youtube.com.example.test/watch?v='+youtubeId},owner,400);
await call(videoSetting,'PUT',{url:'https://www.youtube.com/watch?v=not-an-id'},owner,400);
assert.deepEqual(await data(videoSetting,'PUT',{url:youtubeLink},owner),{videoId:youtubeId});
assert.equal((await data(cubeText,'GET',null,owner)).videoId,youtubeId);
await call(cubeText,'GET',null,{},404);
const replacementVideoId = 'aqz-KE-bpKQ';
assert.deepEqual(await data(videoSetting,'PUT',{url:'https://youtu.be/'+replacementVideoId+'?t=10'},owner),
 {videoId:replacementVideoId});
assert.equal((await data(cubeText,'GET',null,owner)).videoId,replacementVideoId);
assert.doesNotMatch(await (await lockedLesson(requestFor('/pamokos/kubine-saknis'),unpublishedLesson)).text(),
 /youtube-nocookie|M7lc1UVf-VE|aqz-KE-bpKQ/);
await call(videoSetting,'DELETE',null,pupil,403);
assert.deepEqual(await data(videoSetting,'DELETE',null,owner),{ok:true});
assert.equal((await data(cubeText,'GET',null,owner)).videoId,undefined);
await data(cubeText+'/1','PUT',{text:'Nauja antraštė <pavyzdys>'},owner);
await data(cubeText+'/2','PUT',{text:'Nauja įžanga\n\n[[1/64]]'},owner);
await data(cubeText+'/3','PUT',{text:'PRIVATUS_PAAIŠKINIMAS'},owner);
let currentExcerpt = await (await lockedLesson(requestFor('/pamokos/kubine-saknis'),unpublishedLesson)).text();
assert.match(currentExcerpt,/Nauja antraštė &lt;pavyzdys&gt;/);
assert.ok(currentExcerpt.includes('Nauja įžanga'));
assert.ok(currentExcerpt.includes('1/64'));
assert.doesNotMatch(currentExcerpt,/Sudėk kubą|PRIVATUS_PAAIŠKINIMAS|\[\[/);
await call(cubeText+'/2','DELETE',null,owner);
currentExcerpt = await (await lockedLesson(requestFor('/pamokos/kubine-saknis'),unpublishedLesson)).text();
assert.doesNotMatch(currentExcerpt,/Nauja įžanga|Sudėk kubą/);
for (const lesson of lessonTopics.flatMap(topic=>topic.lessons).filter(lesson=>!lesson.free)) {
  const preview = renderLockedLesson(lesson.path);
  assert.equal(preview.status,200,lesson.path);
  assert.equal(preview.headers.get('cache-control'),'private, no-store');
  const content = await preview.text();
  assert.equal([...content.matchAll(/data-answer="/g)].length,5,lesson.path);
  assert.equal([...content.matchAll(/<p>.*?<\/p>/g)].length,3,lesson.path);
  assert.doesNotMatch(content,/id="questions"|data-lesson-text|temu-testas|solution/);
}
await data(publicationRoute,'PUT',{path:'/api/aibiu-pamoka/skaiciu-aibes',active:true},owner);
const locked = await call('aibiu-pamoka/skaiciu-aibes');
assert.match(await locked.text(),/Įveskite kodą/);
const full = await call('aibiu-pamoka/skaiciu-aibes','GET',null,owner);
const fullLesson = await full.text();
assert.match(fullLesson,/temu-testas\.js/);
assert.doesNotMatch(fullLesson,/id="questions"/);
const listing = await show('/aibiu-tema');
assert.doesNotMatch(await listing.clone().text(), /#uzduociu-bankas/);
assert.match(await listing.clone().text(),/href="\/pamokos\/skaiciu-aibes">Peržiūrėti pamoką/);
assert.doesNotMatch(await listing.text(),/€/);
assert.doesNotMatch(await (await show('/pamokos')).text(),/€/);
console.log('PASS: each paid lesson has two sample passages and five self-check tasks. Private content and preview stay on separate response paths.');

const lessonText = 'lesson-text/saknys';
const lessonImages = 'lesson-images/saknys';
const formatted = [['Paryškinta',1],[' ir ',0],['pasvirusi',2],[' · ',0],['pabraukta',4],[' / ',0],['perbraukta',8]];
const formattedText = formatted.map(run=>run[0]).join('');
await call(lessonText+'/2','PUT',{text:formattedText,runs:formatted},pupil,403);
await call(lessonText+'/2','PUT',{text:formattedText,runs:[['different',1]]},owner,400);
await call(lessonText+'/2','PUT',{text:formattedText,runs:[[formattedText,16]]},owner,400);
assert.deepEqual(await data(lessonText+'/2','PUT',{text:formattedText,runs:formatted},owner),{text:formattedText,runs:formatted});
assert.deepEqual((await data(lessonText,'GET',null,owner)).formatting['2'],formatted);
await data(lessonText+'/2','PUT',{text:'  Plain text  '},owner);
const plainLesson = await data(lessonText,'GET',null,owner);
assert.equal(plainLesson.blocks['2'],'Plain text');
assert.equal(plainLesson.formatting['2'],undefined);
await call(lessonText+'/2','PUT',{text:formattedText,runs:formatted,size:'giant'},owner,400);
assert.deepEqual(await data(lessonText+'/2','PUT',{text:formattedText,runs:formatted,size:'standard'},owner),
 {text:formattedText,runs:formatted,size:'standard'});
assert.equal((await data(lessonText,'GET',null,owner)).sizes['2'],'standard');
await data(lessonText+'/2','PUT',{text:formattedText,runs:formatted,size:'larger'},owner);
assert.equal((await data(lessonText,'GET',null,owner)).sizes['2'],'larger');
await call(lessonText+'/2','DELETE',null,pupil,403);
assert.deepEqual(await data(lessonText+'/2','DELETE',null,owner),{ok:true});
const deletedText = await data(lessonText,'GET',null,owner);
assert.equal(deletedText.blocks['2'],'');
assert.equal(deletedText.formatting['2'],undefined);
assert.equal(deletedText.sizes['2'],undefined);

const bytes = new Uint8Array([137,80,78,71,13,10,26,10]);
const imageForm = width => {
  const form = new FormData();
  form.set('image',new File([bytes],'fixture.png',{type:'image/png'}));
  form.set('alt','Diagrama');
  if (width!==undefined) form.set('width',String(width));
  return form;
};
await call(lessonImages+'/2','POST',imageForm(30),pupil,403);
await call(lessonImages+'/2','POST',imageForm(19),owner,400);
const image = await data(lessonImages+'/2','POST',imageForm(45),owner,201);
assert.equal(image.width,45);
const imagePath = lessonImages+'/2/'+image.id;
await call(imagePath,'PATCH',{width:'30'},owner,400);
await call(imagePath,'PATCH',{width:30},pupil,403);
await call(lessonImages+'/1/'+image.id,'PATCH',{width:30},owner,404);
assert.deepEqual(await data(imagePath,'PATCH',{width:30},owner),{width:30});
await call(imagePath,'PUT',imageForm(85),pupil,403);
assert.deepEqual(await data(imagePath,'PUT',imageForm(85),owner),{ok:true});
assert.equal((await data(lessonImages,'GET',null,owner)).images.find(item=>item.id===image.id).width,30);
const original = lessonImages+'/original/1';
await call(original,'PATCH',{width:40},pupil,403);
await call(original,'PATCH',{width:101},owner,400);
assert.deepEqual(await data(original,'PATCH',{width:40},owner),{width:40});
assert.deepEqual(await data(original,'PUT',imageForm(40),owner),{width:40});
assert.deepEqual((await data(lessonImages,'GET',null,owner)).originals,[{slot:1,width:40,removed:0,replaced:1}]);
assert.deepEqual(new Uint8Array(await (await call(original,'GET',null,owner)).arrayBuffer()),bytes);
assert.deepEqual(await data(original,'DELETE',null,owner),{ok:true});
await call(original,'GET',null,owner,404);
assert.deepEqual((await data(lessonImages,'GET',null,owner)).originals,[{slot:1,width:40,removed:1,replaced:0}]);
sqlite.prepare('INSERT INTO lesson_images(id,lesson,block,alt,mime,image,created) VALUES (?,?,?,?,?,?,?)')
 .run('10000000-0000-4000-8000-000000000001','saknys',2,'Senas vaizdas','image/png',bytes,new Date().toISOString());
assert.deepEqual((await data(lessonImages,'GET',null,owner)).images.map(image=>image.width).sort((a,b)=>a-b),[30,100]);
assert.deepEqual(new Uint8Array(await (await call(imagePath,'GET',null,owner)).arrayBuffer()),bytes);
await call(imagePath,'DELETE',null,owner);
assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM lesson_image_display WHERE id=?').get(image.id).count,0);
console.log('PASS: teacher-only formatting and resizing, old text and images, persisted widths, and intact image bytes.');

const bankRoute = 'lesson-question-bank/';
const testRoute = 'lesson-test/';
const square = 'kvadratine-saknis';
const testLesson = 'saknys';
const freeBank = bankRoute + testLesson;
const freeTest = testRoute + testLesson;
const startTest = (options = {}, who = pupil) => data(freeTest + '/start','POST',options,who);
const seeded = await data(freeBank,'GET',null,owner);
assert.equal(seeded.questions.length, 50);
await call(freeBank,'GET',null,pupil,403);
await call(freeBank,'POST',{revision:seeded.revision},pupil,403);
await call(freeBank+'/'+seeded.questions[0].id,'PUT',{revision:seeded.revision},pupil,403);
await call(freeBank+'/'+seeded.questions[0].id,'PATCH',{revision:seeded.revision,enabled:false},pupil,403);
await call(freeBank+'/'+seeded.questions[0].id,'DELETE',{revision:seeded.revision},pupil,403);
await call(freeTest+'/start','POST',{preview:true},pupil,403);
await call(testRoute+'kubine-saknis/start','POST',{},pupil,404);
await call(testRoute+square+'/start','POST',{},pupil,404);
assert.equal((await data(testRoute+square+'/start','POST',{},{cookie:legacyCookie})).questions.length,10);
await data(publicationRoute,'PUT',{path:paidLesson,active:true},owner);
await call(testRoute+square+'/start','POST',{},pupil,403);
const allSlugs = new Set();
for (const lesson of lessonTopics.flatMap(topic => topic.lessons)) {
 const slug = lesson.path.split('/').at(-1);
 assert.ok(!allSlugs.has(slug), slug);
 allSlugs.add(slug);
 const {questions} = await data(bankRoute+slug,'GET',null,owner);
 assert.ok(questions.length >= 10, slug);
 const preview = await data(testRoute+slug+'/start','POST',{preview:true},owner);
 assert.equal(preview.questions.length,10,slug);
 assert.equal(new Set(preview.questions.map(item => item.id)).size,10,slug);
 assert.deepEqual(preview.questions.map(item => item.difficulty),
  preview.questions.map(item => item.difficulty).sort((a,b) => a-b),slug);
 for(const item of preview.questions){
  const illustrated = grade8PartTwoPaths.has(lesson.path) && item.figure;
  const expected = ['difficulty','expression','id'];
  if (illustrated) expected.push('figure');
  if (item.pad) {
   expected.push('pad');
   assert.deepEqual(Object.keys(item.pad).sort(), ['keys','mode','note']);
   assert.ok(item.pad.keys.length >= 2);
  }
  assert.deepEqual(Object.keys(item).sort(),expected.sort(),slug);
  if(illustrated) assert.deepEqual(Object.keys(item.figure).sort(),['alt','svg'],slug);
 }
}
assert.equal(sqlite.prepare("SELECT COUNT(*) AS count FROM app_settings WHERE key LIKE 'lesson_question_bank:%'").get().count,0);

// Exercise the same defaults and checker used by every teacher and student round.
const { readBank, checkAnswer, questionFields, samplePreview, sampleQuestions } = await import('../lib/lesson-question-bank.ts');
const {answerTools} = await import('../lib/answer-tools.ts');
let audited=0, freeSamples=0;
for (const lesson of lessonTopics.flatMap(topic=>topic.lessons)) {
 const slug = lesson.path.split('/').at(-1);
 const bank = await readBank(globalThis.__checkWorkerEnv.DB,slug);
 const ids = new Map(bank.questions.map(q=>[q.id,q]));
 const prompts = new Map(bank.questions.map(q=>[q.expression,q]));
 assert.equal(prompts.size,bank.questions.length,slug);
 const seen = new Map();
 for(let turn=0;turn<5;turn++) {
  const round = sampleQuestions(slug,bank,seen);
  assert.equal(round.length,10,slug);
  assert.equal(new Set(round.map(q=>q.expression)).size,10,slug);
  for(const [i,item] of round.entries()) {
   assert.ok(!i || item.difficulty>=round[i-1].difficulty,slug);
   if(bank.questions.length===50) assert.ok(!seen.has(item.id),slug);
   const full = ids.get(item.id);
   assert.deepEqual(item.pad,answerTools(full.answer),slug);
   assert.ok(!('answer' in item || 'hint' in item || 'solution' in item));
   seen.set(item.id,turn);
  }
 }
 assert.equal(seen.size,bank.questions.length,slug);
 for(const q of bank.questions) {
  assert.ok(questionFields(q,slug),slug+' '+q.expression);
  assert.doesNotMatch(q.answer,/[≤≥≦≧]|[<>]\s*=/,slug+' '+q.expression);
  const typed = q.answer.replaceAll('−','-').replaceAll(',','.');
  assert.match(typed,/^[ -~]+$/,slug+' '+typed);
  assert.equal(checkAnswer(typed,q.answer,slug==='saknys'),true,slug+' '+typed);
  assert.notEqual(checkAnswer('999999999',q.answer,slug==='saknys'),true,slug);
  audited++;
 }
 if(!lesson.free) {
  const samples = samplePreview(slug);
  assert.equal(new Set(samples.map(q=>q.expression)).size,5,slug);
  let previousLevel = 0;
  for(const sample of samples) {
   const q = prompts.get(sample.expression);
   assert.ok(q && q.difficulty>=previousLevel && q.answer===sample.answer && q.solution===sample.solution,slug);
   previousLevel=q.difficulty;
   freeSamples++;
  }
 }
}
assert.equal(checkAnswer(' x < = 5 ', 'x ≤ 5'),true);
assert.equal(checkAnswer('5 >= x', 'x ≤ 5'),true);
assert.equal(checkAnswer('x < 5', 'x ≤ 5'),false);
assert.equal(checkAnswer('x ≤', 'x ≤ 5'),null);
assert.equal(checkAnswer('[-2; 4)', '[−2; 4)'),true);
assert.equal(checkAnswer('[-2; 4]', '[-2; 4)'),false);
assert.equal(checkAnswer('1 / 2', '0,5'),true);
assert.equal(checkAnswer('1/0', '0,5'),null);
console.log('PASS:',allSlugs.size,'banks,',audited,'keyboard answers, five rotations and',freeSamples,'ordered public sample tasks.');

const before = await startTest();
const selected = seeded.questions.find(question => question.id === before.questions[0].id);
const check = {id:selected.id,revision:before.revision};
assert.ok((await data(freeTest+'/answer','POST',check,pupil)).message);
assert.deepEqual(await data(freeTest+'/answer','POST',{...check,answer:'999'},pupil),{correct:false,hint:selected.hint});
assert.deepEqual(await data(freeTest+'/answer','POST',{...check,answer:'999',showSolution:true},pupil),{correct:false,solution:selected.solution});
assert.deepEqual(await data(freeTest+'/answer','POST',{...check,answer:selected.answer},pupil),{correct:true,solution:selected.solution});
await call(freeTest+'/answer','POST',{...check,preview:true,answer:selected.answer},pupil,403);

const intro = await data(bankRoute+square,'GET',null,owner);
await call(bankRoute+square,'POST',{...intro.questions[0],expression:'√256 = □',answer:'16',revision:intro.revision},owner,400);
const unpublished = await data(bankRoute+'kubine-saknis','GET',null,owner);
const {id: firstId, ...first} = unpublished.questions[0];
await call(bankRoute+'kubine-saknis','POST',{...first,expression:'∛216 = □',answer:'6',revision:unpublished.revision},owner,400);
await data(bankRoute+'kubine-saknis/'+firstId,'PUT',{...first,hint:'Atnaujinta.',revision:unpublished.revision},owner);
assert.equal(await lessonAccessStatus(requestFor(unpublishedLesson,pupil),unpublishedLesson),404);

const added = {expression:'2√3 + √3 = □√3',answer:'3',hint:'Sudėk koeficientus.',solution:'2 + 1 = 3.',difficulty:10,enabled:true};
let bank = await data(freeBank,'POST',{...added,revision:seeded.revision},owner,201);
const addedId = bank.questions.at(-1).id;
await call(freeBank+'/'+addedId,'PATCH',{revision:seeded.revision,enabled:false},owner,409);
await call(freeTest+'/answer','POST',{...check,answer:selected.answer},pupil,409);
bank = await data(freeBank+'/'+addedId,'PUT',{...added,hint:'Naujas patarimas.',revision:bank.revision},owner);
assert.equal((await data(freeBank,'GET',null,owner)).questions.at(-1).hint,'Naujas patarimas.');
assert.equal((await startTest()).questions.at(-1).id,addedId);
bank = await data(freeBank+'/'+addedId,'PATCH',{revision:bank.revision,enabled:false},owner);
assert.ok(!(await startTest()).questions.some(question => question.id === addedId));
bank = await data(freeBank+'/'+addedId,'PATCH',{revision:bank.revision,enabled:true},owner);
assert.equal((await startTest()).questions.at(-1).id,addedId);
bank = await data(freeBank+'/'+addedId,'DELETE',{revision:bank.revision},owner);
assert.ok(!(await startTest()).questions.some(question => question.id === addedId));
for (const question of bank.questions) {
 bank = await data(freeBank+'/'+question.id,'DELETE',{revision:bank.revision},owner);
}
assert.deepEqual((await data(freeBank,'GET',null,owner)).questions,[]);
await call(freeTest+'/start','POST',{},pupil,409);
await call(freeTest+'/start','POST',{preview:true},owner,409);
console.log('PASS: lesson question banks, access boundaries, server-side sampling and feedback, mutations and empty-bank persistence.');

const inequality = 'nelygybes-8';
const { default: inequalityLessons } = await import('../lib/septinta/nelygybes.ts');
const originalQuestions = inequalityLessons[inequality].questions;
const reviewed = {revision:'reviewed-before-rollout', questions:
 Array.from({length:10}, (_, tier) => originalQuestions.filter((_,index)=>index%10===tier)
  .map((question,index)=>({...question,id:`seed-${tier+1}-${index+1}`,difficulty:tier+1,enabled:true}))).flat()
  .filter(q=>q.id!=='seed-1-5')};
for (const question of reviewed.questions) {
 if (['seed-1-2','seed-1-4'].includes(question.id)) question.difficulty=10;
 if (question.id==='seed-1-1') Object.assign(question,{
  expression:'Išspręsk nelygybę 3x > 6. Atsakymą įrašyk be tarpų ir pradėk raide x.',
  answer:'x>2',hint:'Abi puses padalyk iš 3.',
  solution:'3x > 6. Padaliję abi puses iš 3 gauname x > 2.',
 });
}
const inequalityKey = 'lesson_question_bank:'+inequality;
const backupKey = 'lesson_question_bank_backup:nelygybes-8:basics-v1';
const setting = key => sqlite.prepare('SELECT value FROM app_settings WHERE key=?').get(key)?.value;
const writeInequality = bank => sqlite.prepare('INSERT OR REPLACE INTO app_settings(key,value) VALUES(?,?)').run(inequalityKey,JSON.stringify(bank));
const laterEdit = structuredClone(reviewed);
laterEdit.questions.at(-1).hint = 'Naujas mokytojo patarimas.';
writeInequality(laterEdit);
assert.equal((await data(bankRoute+inequality,'GET',null,owner)).revision,laterEdit.revision);
assert.equal(setting(backupKey),undefined);
writeInequality(reviewed);
const migrated = await data(bankRoute+inequality,'GET',null,owner);
assert.notEqual(migrated.revision,reviewed.revision);
assert.equal(migrated.questions.length,48);
assert.deepEqual(JSON.parse(setting(backupKey)),reviewed);
assert.equal((await data(bankRoute+inequality,'GET',null,owner)).revision,migrated.revision);
assert.ok(migrated.questions.filter(q=>q.difficulty<9).every(q=>q.answer.startsWith('x ')));
console.log('PASS: lesson 4.8 safeguards preserve intervening edits and back up the reviewed bank before replacement.');

const teacherRegister = 'lesson-code-register';
await call(teacherRegister,'POST',{},archive,403);
await call(teacherRegister,'POST',{}, {},401);
const initial = sqlite.prepare("SELECT code,expires FROM teacher_lesson_codes WHERE id='initial-request-2026-12-01'").get();
assert.equal(initial.expires,null);
assert.match(await (await call(teacherRegister,'GET',null,owner)).text(), /Laikinas mokytojo kodas/);
const generated = await call(teacherRegister,'POST',{},owner,303);
assert.equal(generated.headers.get('location'),'/api/lesson-code-register');
const allTeacherCodes = sqlite.prepare('SELECT code,expires FROM teacher_lesson_codes').all();
assert.equal(allTeacherCodes.length,2);
assert.notEqual(allTeacherCodes[0].code,allTeacherCodes[1].code);
assert.ok(allTeacherCodes.every(row=>row.expires===null));
await call('lesson-payments/redeem','POST',{code:initial.code,lesson:unpublishedLesson},pupil,404);
assert.equal(sqlite.prepare('SELECT expires FROM teacher_lesson_codes WHERE code=?').get(initial.code).expires,null);
const started = Date.now();
const firstUse = await call('lesson-payments/redeem','POST',{code:initial.code},pupil);
assert.equal((await firstUse.json()).destination,'/pamokos');
assert.match(firstUse.headers.get('set-cookie'),/Max-Age=259200; Secure; HttpOnly; SameSite=Lax/);
const browsing = {cookie:firstUse.headers.get('set-cookie').split(';')[0]};
const ends = sqlite.prepare('SELECT expires FROM teacher_lesson_codes WHERE code=?').get(initial.code).expires;
assert.ok(ends>=started+259200000 && ends<=Date.now()+259200000);
const accessible = (await data('lesson-payments/access','GET',null,browsing)).paths;
assert.ok(accessible.includes(freeLesson) && accessible.includes(paidLesson));
assert.ok(!accessible.includes(unpublishedLesson));
await call('lesson-payments/redeem','POST',{code:initial.code},b,409);
await call('lesson-payments/redeem','POST',{code:initial.code,lesson:paidLesson},browsing);
assert.equal(sqlite.prepare('SELECT expires FROM teacher_lesson_codes WHERE code=?').get(initial.code).expires,ends);
const second = allTeacherCodes.find(row=>row.code!==initial.code);
assert.equal((await data('lesson-payments/redeem','POST',{code:second.code,lesson:paidLesson},b)).destination,'/pamokos/kvadratine-saknis');
sqlite.prepare('UPDATE teacher_lesson_codes SET expires=? WHERE code=?').run(Date.now()-1,initial.code);
assert.deepEqual((await data('lesson-payments/access','GET',null,browsing)).paths,[]);
await call('lesson-payments/redeem','POST',{code:initial.code},browsing,404);
console.log('PASS: teacher-only issuance, independent code redemption, 72-hour expiry, and published lessons only.');
const fiveDayForm = new FormData();
fiveDayForm.set('duration','5d');
await call(teacherRegister,'POST',fiveDayForm,archive,403);
const invalidDuration = new FormData();
invalidDuration.set('duration','10d');
await call(teacherRegister,'POST',invalidDuration,owner,400);
const fiveStarted = Date.now();
await call(teacherRegister,'POST',fiveDayForm,owner,303);
await call(teacherRegister,'POST',fiveDayForm,owner,303);
const fiveDayCodes = sqlite.prepare('SELECT code,issued,expires,grant_hash FROM teacher_lesson_codes').all()
 .filter(row => row.issued >= fiveStarted && !allTeacherCodes.some(old => old.code === row.code));
assert.equal(fiveDayCodes.length,2);
assert.notEqual(fiveDayCodes[0].code,fiveDayCodes[1].code);
assert.ok(fiveDayCodes.every(row => row.expires === row.issued + 432000000 && row.grant_hash === null));
const updatedRegister = await (await call(teacherRegister,'GET',null,owner)).text();
assert.match(updatedRegister,/Sukurti 5 dienų kodą/);
assert.ok(fiveDayCodes.every(row => updatedRegister.includes('<code>'+row.code+'</code></td><td>Neaktyvuotas')));
const [fixed,neverUsed]=fiveDayCodes;
const fiveRedeemed=await call('lesson-payments/redeem','POST',{code:fixed.code});
const fiveBrowser={cookie:fiveRedeemed.headers.get('set-cookie').split(';')[0]};
assert.ok((await data('lesson-payments/access','GET',null,fiveBrowser)).paths.includes(paidLesson));
assert.equal(sqlite.prepare('SELECT expires FROM teacher_lesson_codes WHERE code=?').get(fixed.code).expires,fixed.expires);
await call('lesson-payments/redeem','POST',{code:fixed.code},pupil,409);
sqlite.prepare('UPDATE teacher_lesson_codes SET expires=? WHERE code IN (?,?)').run(Date.now()-1,fixed.code,neverUsed.code);
await call('lesson-payments/redeem','POST',{code:neverUsed.code},{},404);
assert.deepEqual((await data('lesson-payments/access','GET',null,fiveBrowser)).paths,[]);
console.log('PASS: five-day teacher codes expire from issuance, even before activation.');
const pageVisitor = crypto.randomUUID();
const pageSession = crypto.randomUUID();
for (const page of ['/pamokos', '/pamokos', '/pamokos/kvadratine-saknis', '/?area=teacher', '/prieiga?code=private']) {
  await call('visitor-stats', 'POST', { visitor: pageVisitor, session: pageSession, page });
}
await call('visitor-stats', 'GET', null, a, 403);
const pageStats = await data('visitor-stats', 'GET', null, owner);
assert.equal(pageStats.summary.visits, 1);
assert.deepEqual(pageStats.pages, [
  {name:'/pamokos', visitors:1, visits:1},
  {name:'/pamokos/kvadratine-saknis', visitors:1, visits:1},
]);
await call('visitor-stats', 'POST', { visitor: pageVisitor, exclude: true });
assert.deepEqual((await data('visitor-stats', 'GET', null, owner)).pages, []);
const { sitemap, lessonPages } = await import('../lib/site-seo.ts');
const knownPaths = (await import('../lib/lesson-offers.ts')).topics.flatMap(topic => topic.lessons);
assert.equal(lessonPages.size, knownPaths.length);
const xml = await sitemap(new Set(['/bandymai/kvadratine-saknis', '/api/aibiu-pamoka/skaiciu-aibes'])).text();
assert.match(xml, /https:\/\/matematikabestreso\.lt\/pamokos\/kvadratine-saknis/);
assert.match(xml, /https:\/\/matematikabestreso\.lt\/pamokos\/skaiciu-aibes/);
assert.match(xml, /https:\/\/matematikabestreso\.lt\/saknu-tema/);
assert.doesNotMatch(xml, /kubine-saknis|procentai-tema|\/api\/|\/bandymai\//);
console.log('PASS: consent withdrawal, private analytics, page deduplication, URL allowlist and published sitemap.');


// Exercise the public route with only the two designated test lessons enabled.
const restorePublished = sqlite.prepare('SELECT path FROM lesson_publication WHERE active=1').all();
sqlite.exec('UPDATE lesson_publication SET active=0');
const publishForQuiz = sqlite.prepare('INSERT OR REPLACE INTO lesson_publication(path,active) VALUES(?,1)');
const basicInequality = 'nelygybes-7';
publishForQuiz.run('/api/laipsniu-pamoka/'+basicInequality);
const homeBank = await readBank(globalThis.__checkWorkerEnv.DB,basicInequality);
const opener = await data('home-quiz');
assert.equal(opener.lesson,basicInequality);
assert.deepEqual(opener.pad.keys,['x <','x >']);
assert.ok(!('answer' in opener || 'solution' in opener));
assert.equal(homeBank.questions.find(q=>q.id===opener.id).difficulty,1);
const homeItem = homeBank.questions.find(q=>q.answer==='x < 5' && q.difficulty===1);
const gradeHome = (answer,id=homeItem.id,status=200) => data('home-quiz','POST',
 {lesson:basicInequality,id,revision:homeBank.revision,answer},{},status);
assert.equal((await gradeHome('x<5')).correct,true);
assert.equal((await gradeHome('5 > x')).correct,true);
assert.ok((await gradeHome('x <')).message);
assert.equal((await gradeHome('x<=5')).solution,homeItem.solution);
await gradeHome('x<5',homeBank.questions.at(-1).id,409);
const previous = encodeURIComponent(basicInequality+'/'+opener.id);
const finalHome = await data('home-quiz?previous='+previous+'&level=10');
assert.equal(homeBank.questions.find(q=>q.id===finalHome.id).difficulty,3);
publishForQuiz.run('/bandymai/kvadratine-saknis');
assert.equal((await data('home-quiz?previous='+previous+'&level=2')).lesson,'kvadratine-saknis');
sqlite.exec('UPDATE lesson_publication SET active=0');
for (const row of restorePublished) publishForQuiz.run(row.path);
console.log('PASS: public quiz stays introductory, changes lessons and accepts typed signs.');
