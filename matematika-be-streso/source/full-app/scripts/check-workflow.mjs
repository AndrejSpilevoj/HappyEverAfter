import './check-server-loader.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
const sqlite=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sqlite.exec(readFileSync('drizzle/'+file,'utf8'));
class Statement {constructor(sql,args=[]){this.sql=sql;this.args=args;}bind(...args){return new Statement(this.sql,args.map(value=>value instanceof ArrayBuffer?new Uint8Array(value):value));}async first(){return sqlite.prepare(this.sql).get(...this.args)||null;}async all(){return {results:sqlite.prepare(this.sql).all(...this.args)};}async run(){return sqlite.prepare(this.sql).run(...this.args);}}
const bucket=new Map();globalThis.__checkWorkerEnv={DB:{prepare:s=>new Statement(s),batch:async list=>{sqlite.exec('BEGIN');try{const out=[];for(const s of list)out.push(await s.run());sqlite.exec('COMMIT');return out;}catch(e){sqlite.exec('ROLLBACK');throw e;}}},BUCKET:{put:async(id,b)=>bucket.set(id,b),get:async id=>bucket.has(id)?{body:bucket.get(id)}:null,delete:async id=>bucket.delete(id)}};
const {api,creditProgress}=await import('../lib/server.ts');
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

const oldList=await data('students','GET',null,teacher);
assert.ok(oldList.every(s=>s.student_group==='regular'),'Existing students default to the regular list');
await call('students','POST',{name:'Remote no email',student_group:'remote'},teacher,400);
await call('students','POST',{name:'Wrong package',email:'remote@example.test',student_group:'remote',service_plan:'invalid'},teacher,400);
await call('students','POST',{name:'Anonymous remote',email:'remote@example.test',student_group:'remote'},{},401);
const H=await data('students','POST',{name:'Remote homework',email:'homework@example.test',student_group:'remote',service_plan:'homework'},teacher);
const T=await data('students','POST',{name:'Remote topics',email:'topics@example.test',student_group:'remote',service_plan:'topics'},teacher);
const h=await login(H.code),topics=await login(T.code);
assert.equal((await data('me','GET',null,h)).user.student_group,'remote');
assert.equal((await data('me','GET',null,topics)).user.service_plan,'topics');
assert.equal((await data('tasks','GET',null,h)).length,0,'Remote student can start without an assignment');
const request=new FormData();request.set('body','Patikrink mano sprendimą');
request.append('files',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'homework.png',{type:'image/png'}));
const help=await data('questions','POST',request,h);
const helpDetail=await data('tasks/'+help.id,'GET',null,h);
assert.equal(helpDetail.task.kind,'homework');assert.equal(helpDetail.studentGroup,'remote');
await call('tasks/'+help.id,'GET',null,b,404);await call('tasks/'+help.id,'GET',null,topics,404);
await call('files/'+helpDetail.files[0].id,'GET',null,b,403);
const topicRequest=new FormData();topicRequest.set('body','Paaiškink lygtis');
const topicHelp=await data('questions','POST',topicRequest,topics);
assert.equal((await data('tasks/'+topicHelp.id,'GET',null,topics)).task.kind,'topic');
const grouped=await data('tasks','GET',null,teacher);
assert.equal(grouped.find(x=>x.id===help.id).student_group,'remote');
assert.equal(grouped.find(x=>x.id===task.id).student_group,'regular');
const mixed=new FormData();mixed.set('body','Do not mix');mixed.append('students',B.id);mixed.append('students',H.id);
await call('tasks','POST',mixed,teacher,400);
const answer=new FormData();answer.set('task',help.id);answer.set('student',H.id);answer.set('body','Vaizdo paaiškinimas');
answer.append('files',new File([new Uint8Array([0,0,0,20,102,116,121,112,105,115,111,109])],'explanation.mp4',{type:'video/mp4'}));
await data('messages','POST',answer,teacher);
assert.equal((await data('tasks','GET',null,h))[0].last_author,'teacher');
const video=(await data('tasks/'+help.id,'GET',null,h)).files.find(x=>x.mime==='video/mp4');
assert.ok(video);await call('files/'+video.id,'GET',null,h);await call('files/'+video.id,'GET',null,topics,403);
await call('students/'+H.id,'PATCH',{name:'Remote homework',email:'',service_plan:'homework'},teacher,400);
await call('students/'+H.id,'PATCH',{name:'Remote homework',email:'homework@example.test',student_group:'regular'},teacher,400);
await data('students/'+H.id,'PATCH',{name:'Remote homework',email:'homework@example.test',student_group:'remote',service_plan:'topics'},teacher);
assert.equal((await data('me','GET',null,h)).user.service_plan,'topics');
assert.equal((await data('tasks/'+help.id,'GET',null,h)).task.kind,'homework','Historical request type preserved after package change');
console.log('PASS: separate remote accounts, packages, student-led requests, teacher video replies, email validation, unchanged regular workflow and private files.');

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
const account=await data('students','POST',{name:'Petras',email:'petras@example.test',username:'Petras.J',password:'FixtureStudentPass1',student_group:'remote'},owner);
assert.equal(account.username,'petras.j');assert.equal(account.code,undefined);
await call('students','POST',{name:'Duplicate',username:'PETRAS.J',password:'FixtureStudentPass2'},owner,400);
await call('login','POST',{username:'petras.j',password:'incorrect'},{},401);
await call('login','POST',{username:'missing.user',password:'incorrect'},{},401);
const r=await call('login','POST',{username:'PETRAS.J',password:'FixtureStudentPass1'});const pupil={cookie:r.headers.get('set-cookie').split(';')[0]};
assert.equal((await data('me','GET',null,pupil)).user.name,'Petras');
assert.ok(!JSON.stringify(await data('students','GET',null,owner)).includes('password_hash'));
assert.ok(!sqlite.prepare('SELECT password_hash FROM students WHERE id=?').get(account.id).password_hash.includes('FixtureStudentPass1'));
await call('teacher/password','POST',{password:'FixtureNewTeacherPass1!'},pupil,403);
async function points(){return (await data('students','GET',null,owner)).find(s=>s.id===account.id).credits_used;}
async function requestHelp(kind){const f=new FormData();f.set('body','Help with this topic');f.set('help_type',kind);return data('questions','POST',f,pupil);}
assert.equal(await points(),0);
const thread=await requestHelp('homework');assert.equal(await points(),1);
const followup=new FormData();followup.set('task',thread.id);followup.set('body','Can you explain this part again?');
await data('messages','POST',followup,pupil);await data('messages','POST',followup,pupil);assert.equal(await points(),1,'Follow-ups never consume points');
await requestHelp('topic');assert.equal(await points(),3);
await requestHelp('homework');assert.equal(await points(),4);
assert.equal(creditProgress(await points()),4);
await requestHelp('homework');assert.equal(await points(),5);assert.equal(creditProgress(await points()),1,'Next request starts the next four-point cycle');
const invalidType=new FormData();invalidType.set('body','invalid');invalidType.set('help_type','free');await call('questions','POST',invalidType,pupil,400);assert.equal(await points(),5);
await data('students/'+account.id,'PATCH',{name:'Petras',email:'petras@example.test',username:'petras.j',password:'FixtureStudentPass2',student_group:'remote'},owner);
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
console.log('PASS: manual usernames/passwords, owner password bootstrap/change, salted password hashes, old-session revocation, throttling, 1/2-point new threads, free follow-ups and cycle rollover.');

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
assert.match(await (await show('/saknu-tema', owner)).text(), /Nepaskelbta/);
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
  assert.deepEqual(await data(publicationRoute+'/booking'),{topics:[]});
  assert.equal((await checkoutLesson('topic','saknu')).status,409);
  await data(publicationRoute,'PUT',{path:paidLesson,active:true},owner);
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
await data(publicationRoute,'PUT',{path:unpublishedLesson,active:false},owner);
assert.equal(await lessonAccessStatus(requestFor(unpublishedLesson,{cookie:activatedCookie}),unpublishedLesson),200);
assert.equal((await redeemCode(secondCode,'saknu-2')).status,409);
console.log('PASS: mixed code checkout, Stripe signature and amount, replay-safe issuance, activation email, permanent code binding and paid access.');

const {topics:lessonTopics} = await import('../lib/lesson-offers.ts');
const {renderLockedLesson} = await import('../lib/locked-lesson.ts');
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
assert.match(await full.text(),/id="questions"/);
const listing = await show('/aibiu-tema');
assert.match(await listing.clone().text(),/href="\/api\/aibiu-pamoka\/skaiciu-aibes">Peržiūrėti pamoką/);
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
sqlite.prepare('INSERT INTO lesson_images(id,lesson,block,alt,mime,image,created) VALUES (?,?,?,?,?,?,?)')
 .run('10000000-0000-4000-8000-000000000001','saknys',2,'Senas vaizdas','image/png',bytes,new Date().toISOString());
assert.deepEqual((await data(lessonImages,'GET',null,owner)).images.map(image=>image.width).sort((a,b)=>a-b),[30,100]);
assert.deepEqual(new Uint8Array(await (await call(imagePath,'GET',null,owner)).arrayBuffer()),bytes);
await call(imagePath,'DELETE',null,owner);
assert.equal(sqlite.prepare('SELECT COUNT(*) AS count FROM lesson_image_display WHERE id=?').get(image.id).count,0);
console.log('PASS: teacher-only formatting and resizing, old text and images, persisted widths, and intact image bytes.');
