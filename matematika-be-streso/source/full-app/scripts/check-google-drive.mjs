import './check-server-loader.mjs';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const sql=new DatabaseSync(':memory:');
for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+file,'utf8'));
class Statement{
 constructor(query,args=[]){this.query=query;this.args=args;}
 bind(...args){return new Statement(this.query,args);}
 async first(){return sql.prepare(this.query).get(...this.args)||null;}
 async run(){const meta=sql.prepare(this.query).run(...this.args);return {...meta,meta};}
 async all(){return {results:sql.prepare(this.query).all(...this.args)};}
}
const env={GOOGLE_CLIENT_ID:'client-test',GOOGLE_CLIENT_SECRET:'test-only-not-a-real-credential',DEPLOYMENT_TARGET:'cloudflare',PUBLIC_ORIGIN:'https://math.test',DB:{prepare:s=>new Statement(s),batch:async rows=>{sql.exec('BEGIN');try{const r=[];for(const x of rows)r.push(await x.run());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}}};
const g=await import('../lib/google.ts');
const kp=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',kp.publicKey);jwk.kid='test-key';
const b64=s=>Buffer.from(s).toString('base64url');
async function idToken(nonce,overrides={}){
 const h=b64(JSON.stringify({alg:'RS256',kid:'test-key'}));
 const p=b64(JSON.stringify({iss:'https://accounts.google.com',aud:env.GOOGLE_CLIENT_ID,iat:Math.floor(Date.now()/1000),exp:Math.floor(Date.now()/1000)+300,nonce,email:'andrej.spilevoj@gmail.com',email_verified:true,sub:'owner-sub',...overrides}));
 const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,new TextEncoder().encode(h+'.'+p));
 return h+'.'+p+'.'+b64(Buffer.from(sig));
}
let gmailStatus=200,gmailNetworkFailure=false,gmailMessages=[];
let identityOverrides={},scope='openid email https://www.googleapis.com/auth/drive.file',uploadFail=false,evilLocation=false,driveCalls=[],nonce,refreshes=0;
const json=(v,status=200,headers={})=>Response.json(v,{status,headers});
globalThis.fetch=async (url,init={})=>{
 assert.equal(init.redirect,'manual','Google requests must use the redirect mode supported by Cloudflare Workers');
 url=String(url);driveCalls.push({url,init});
 if(url==='https://gmail.googleapis.com/gmail/v1/users/me/messages/send'){
  assert.equal(init.method,'POST');assert.equal(init.headers.Authorization,'Bearer test-access');
  gmailMessages.push(Buffer.from(JSON.parse(init.body).raw,'base64url').toString('utf8'));
  if(gmailNetworkFailure)throw new Error('network lost');
  return json(gmailStatus===200?{id:'sent-message'}:{error:'denied'},gmailStatus);
 }
 if(url.endsWith('/oauth2/v3/certs'))return json({keys:[jwk]});
 if(url==='https://oauth2.googleapis.com/token'){
  const p=new URLSearchParams(init.body);
  assert.equal(p.get('client_secret'),env.GOOGLE_CLIENT_SECRET);
  if(p.get('grant_type')==='refresh_token'){refreshes++;return json({access_token:'test-access',expires_in:3600});}
  assert.ok(p.get('code_verifier'));return json({id_token:await idToken(nonce,identityOverrides),access_token:'test-access',refresh_token:'test-refresh',scope});
 }
 if(url.includes('uploadType=resumable')){
  assert.equal(init.headers.get('Authorization'),'Bearer test-access');
  assert.equal(JSON.parse(init.body).parents[0],'private-folder');
  assert.equal(JSON.parse(init.body).permissions,undefined);
  return new Response(null,{status:200,headers:{Location:evilLocation?'https://evil.test/steal':'https://www.googleapis.com/upload/drive/v3/files?upload_id=test'}});
 }
 if(url.includes('upload_id=test'))return uploadFail?json({error:'quota'},403):json({id:'private-file'});
 if(url.includes('alt=media'))return new Response(new Uint8Array([80,78,71]),{status:206,headers:{'Content-Range':'bytes 0-2/8','Accept-Ranges':'bytes'}});
 if(url.endsWith('/private-file')&&init.method==='PATCH'){assert.equal(JSON.parse(init.body).trashed,true);return json({trashed:true});}
 if(url.includes('/drive/v3/files?fields=id')){
  assert.equal(JSON.parse(init.body).mimeType,'application/vnd.google-apps.folder');
  assert.equal(JSON.parse(init.body).permissions,undefined);return json({id:'private-folder'});
 }
 throw new Error('Unexpected network call '+url);
};
const req=(path,cookie)=>new Request(env.PUBLIC_ORIGIN+'/api/'+path,{headers:cookie?{cookie}:{}});
async function start(mail=false,teacher){
 const path=mail?'google/email/start':'google/start';
 const r=await g.googleRoute(req(path,teacher),path,env);assert.equal(r.status,302);
 const u=new URL(r.headers.get('location'));nonce=u.searchParams.get('nonce');
 assert.equal(u.origin,'https://accounts.google.com');
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.equal(u.searchParams.get('access_type'),'offline');
 assert.equal(u.searchParams.get('scope'),'openid email https://www.googleapis.com/auth/'+(mail?'gmail.send':'drive.file'));
 if(mail)assert.equal(u.searchParams.get('prompt'),'consent');
 const cookie=r.headers.get('set-cookie').split(';')[0];
 assert.match(r.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
 return {state:u.searchParams.get('state'),cookie};
}
assert.equal((await g.googleRoute(req('google/start'),'google/start',{})).status,503);
let s=await start();let network=driveCalls.length;
assert.equal((await g.googleRoute(req('google/callback?state='+s.state+'&code=test'),'google/callback',env)).status,400);
assert.equal(driveCalls.length,network,'CSRF failure must not contact provider');
identityOverrides={email:'intruder@example.test'};
assert.equal((await g.googleRoute(req('google/callback?state='+s.state+'&code=test',s.cookie),'google/callback',env)).status,403);
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM teacher_sessions').get().n,0);
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM app_settings').get().n,0);
identityOverrides={};s=await start();
scope='openid email';
assert.equal((await g.googleRoute(req('google/callback?state='+s.state+'&code=test',s.cookie),'google/callback',env)).status,403);
scope='openid email https://www.googleapis.com/auth/drive.file';
s=await start();
const callback=await g.googleRoute(req('google/callback?state='+s.state+'&code=test',s.cookie),'google/callback',env);
assert.equal(callback.status,303);
const teacherCookie=callback.headers.getSetCookie().find(x=>x.startsWith('__Host-math_teacher=')).split(';')[0];
assert.equal((await g.googleTeacher(req('me',teacherCookie),env)).role,'teacher');
assert.equal(await g.googleTeacher(req('me','__Host-math_teacher=forged'),env),null);
assert.equal((await g.googleRoute(req('google/callback?state='+s.state+'&code=test',s.cookie),'google/callback',env)).status,400,'Callback cannot be replayed');
const stored=sql.prepare("SELECT value FROM app_settings WHERE key='google_drive'").get().value;
assert.ok(!stored.includes('test-refresh'),'Refresh token encrypted at rest');
assert.equal(JSON.parse(await g.unseal(env,stored)).folder,'private-folder');
await assert.rejects(()=>g.unseal({...env,GOOGLE_CLIENT_SECRET:'different'},stored));
for(const overrides of [{email_verified:false},{aud:'wrong-client'},{iss:'https://evil.test'},{exp:1},{nonce:'wrong-nonce'}]){
 await assert.rejects(()=>idToken('expected',overrides).then(t=>g.verifyGoogleIdToken(t,env,'expected')));
}
let valid=await idToken('expected');valid=valid.slice(0,-10)+'AAAAAAAAAA';
await assert.rejects(()=>g.verifyGoogleIdToken(valid,env,'expected'));
const f={id:'object-1',name:'solution.png',mime:'image/png',size:3,bytes:new Uint8Array([80,78,71])};
await g.drivePut(env,f);
assert.equal(sql.prepare('SELECT drive_id FROM drive_objects WHERE key=?').get(f.id).drive_id,'private-file');
const file=await g.driveGet(env,f.id,'bytes=0-2');assert.equal(file.status,206);assert.equal(file.headers.get('content-range'),'bytes 0-2/8');
assert.equal(await g.driveGet(env,'unknown'),null);
await g.driveTrash(env,f.id);
assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM drive_objects').get().n,0);
uploadFail=true;await assert.rejects(()=>g.drivePut(env,{...f,id:'failed'}));uploadFail=false;
evilLocation=true;network=driveCalls.length;await assert.rejects(()=>g.drivePut(env,{...f,id:'evil'}));
assert.ok(!driveCalls.slice(network).some(x=>x.url.startsWith('https://evil.test')));
evilLocation=false;
assert.equal(refreshes,1,'Access tokens cached server-side');
const expiredCookie='z'.repeat(43);
sql.prepare('INSERT INTO teacher_sessions(hash,email,expires) VALUES(?,?,?)').run(await g.digest(expiredCookie),'andrej.spilevoj@gmail.com',Date.now()-1);
assert.equal(await g.googleTeacher(req('me','__Host-math_teacher='+expiredCookie),env),null);

// Exercise the real API using Drive, including student isolation before any provider call.
globalThis.__checkWorkerEnv=env;
const {api}=await import('../lib/server.ts');
async function apiCall(path,method='GET',body,headers={}){
 const h={...headers};if(method!=='GET')h.origin=env.PUBLIC_ORIGIN;
 if(body && !(body instanceof FormData))h['content-type']='application/json';
 return api(new Request(env.PUBLIC_ORIGIN+'/api/'+path,{method,headers:h,body:body instanceof FormData?body:body?JSON.stringify(body):undefined}),path.split('/'));
}
assert.equal((await apiCall('students','POST',{name:'forged'},{'oai-authenticated-user-id':'fake','oai-authenticated-user-email':'andrej.spilevoj@gmail.com'})).status,401);
const person=await (await apiCall('students','POST',{name:'Student A'},{cookie:teacherCookie})).json();
const other=await (await apiCall('students','POST',{name:'Student B'},{cookie:teacherCookie})).json();
async function studentCookie(code){const r=await apiCall('login','POST',{code});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0];}
const studentA=await studentCookie(person.code),studentB=await studentCookie(other.code);
const assignment=new FormData();assignment.set('title','Drive test');assignment.set('body','Solve this');assignment.append('students',person.id);
assignment.append('files',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'task.png',{type:'image/png'}));
const assigned=await apiCall('tasks','POST',assignment,{cookie:teacherCookie});assert.equal(assigned.status,200,await assigned.clone().text());
const task=await assigned.json();
const detail=await (await apiCall('tasks/'+task.id,'GET',undefined,{cookie:studentA})).json();
const attachment=detail.files[0].id;
network=driveCalls.length;
assert.equal((await apiCall('files/'+attachment,'GET')).status,401);
assert.equal((await apiCall('files/'+attachment,'GET',undefined,{cookie:studentB})).status,404);
assert.equal(driveCalls.length,network,'Unauthorized download must not access Drive');
const download=await apiCall('files/'+attachment,'GET',undefined,{cookie:studentA,Range:'bytes=0-2'});
assert.equal(download.status,206);assert.equal(download.headers.get('cache-control'),'private, no-store');
assert.equal(download.headers.get('content-range'),'bytes 0-2/8');
assert.deepEqual(new Uint8Array(await download.arrayBuffer()),new Uint8Array([80,78,71]));
assert.ok(!(await (await apiCall('tasks/'+task.id,'GET',undefined,{cookie:studentA})).text()).includes('private-file'),'Provider IDs remain server-only');


assert.equal(await g.gmailReady(env),false);
assert.equal((await g.googleRoute(req('google/email/start'),'google/email/start',env)).status,403);
let mailStart=await start(true,teacherCookie);
assert.equal((await g.googleRoute(req('google/callback?state='+mailStart.state+'&code=test',mailStart.cookie),'google/callback',env)).status,403,'Drive grant cannot enable email');
assert.equal(await g.gmailReady(env),false);
scope='openid email https://www.googleapis.com/auth/gmail.send';
mailStart=await start(true,teacherCookie);
const mailCallback=await g.googleRoute(req('google/callback?state='+mailStart.state+'&code=test',mailStart.cookie),'google/callback',env);
assert.equal(mailCallback.status,303);assert.equal(await g.gmailReady(env),true);
assert.equal(sql.prepare("SELECT value FROM app_settings WHERE key='google_drive'").get().value,stored,'Email connection preserves Drive authorization');
assert.ok(!sql.prepare("SELECT value FROM app_settings WHERE key='google_gmail'").get().value.includes('test-refresh'));
assert.ok(!JSON.stringify([...mailCallback.headers]).includes('test-refresh'));
const notification={id:'mail-test-1',recipient:'student@example.test',subject:'Žinutė mokiniui – ąčęėįšųūž'.repeat(8),body:'Labas, mokiny!\nUžduotis: žąsis.'};
assert.equal(await g.gmailSend(env,notification),true);
const mime=gmailMessages.at(-1);
assert.match(mime,/From: Matematika be streso <andrej.spilevoj@gmail.com>/);
assert.match(mime,/To: student@example.test\r\n/);
assert.ok(mime.split('\r\n').every(l=>l.length<=998));
const subjectHeader=mime.split('Subject: ')[1].split('\r\nMessage-ID:')[0];
assert.equal([...subjectHeader.matchAll(/=\?UTF-8\?B\?([^?]+)\?=/g)].map(x=>Buffer.from(x[1],'base64').toString('utf8')).join(''),notification.subject);
assert.equal(Buffer.from(mime.split('\r\n\r\n')[1].replace(/\r\n/g,''),'base64').toString('utf8'),notification.body);
let sentCount=gmailMessages.length;
await assert.rejects(()=>g.gmailSend(env,{...notification,recipient:'x@test.com\r\nBcc: victim@test.com'}));
assert.equal(gmailMessages.length,sentCount,'Header injection blocked before network');
gmailStatus=403;assert.equal(await g.gmailSend(env,notification),false);gmailStatus=200;

// Real API notification flows, including both recipients, retries and concurrency.
await apiCall('students/'+person.id,'PATCH',{name:'Student A',email:'student@example.test'},{cookie:teacherCookie});
const mailTask=new FormData();mailTask.set('title','Email test');mailTask.set('body','Solve');mailTask.append('students',person.id);
const mailAssigned=await (await apiCall('tasks','POST',mailTask,{cookie:teacherCookie})).json();assert.equal(mailAssigned.sent,1);assert.equal(mailAssigned.queued,0);
const studentReply=new FormData();studentReply.set('task',mailAssigned.id);studentReply.set('body','My solution');
assert.equal((await (await apiCall('messages','POST',studentReply,{cookie:studentA})).json()).queued,0);
assert.match(gmailMessages.at(-1),/To: andrej.spilevoj@gmail.com/);
const teacherReply=new FormData();teacherReply.set('task',mailAssigned.id);teacherReply.set('student',person.id);teacherReply.set('body','Correct');
assert.equal((await (await apiCall('messages','POST',teacherReply,{cookie:teacherCookie})).json()).queued,0);
assert.match(gmailMessages.at(-1),/To: student@example.test/);
gmailStatus=403;
const questionMail=new FormData();questionMail.set('body','Question');
assert.equal((await (await apiCall('questions','POST',questionMail,{cookie:studentA})).json()).queued,1);
gmailStatus=200;sentCount=gmailMessages.length;
const retryResults=await Promise.all([apiCall('notifications/retry','POST',{}, {cookie:teacherCookie}),apiCall('notifications/retry','POST',{}, {cookie:teacherCookie})]);
assert.equal(gmailMessages.length,sentCount+1,'Concurrent retries send queued email once');
assert.equal((await (await apiCall('notifications','GET',undefined,{cookie:teacherCookie})).json()).pending.count,0);
gmailNetworkFailure=true;
const uncertain=new FormData();uncertain.set('body','Uncertain send');
await apiCall('questions','POST',uncertain,{cookie:studentA});
assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM notifications WHERE status='unknown'").get().n,1);
gmailNetworkFailure=false;sentCount=gmailMessages.length;
await apiCall('notifications/retry','POST',{}, {cookie:teacherCookie});
assert.equal(gmailMessages.length,sentCount,'Unknown delivery is not automatically duplicated');

// A private reader must never become an owner or gain access to another pupil.
{
 const {lessonCatalog,lessonAccessStatus}=await import('../lib/server.ts');
 const teacher={cookie:teacherCookie};
 const readers='learner.one@gmail.com\nlearner.two@gmail.com';
 const mockLesson={title:'Synthetic study lesson',pages:'1',blocks:[
   {number:'1',text:'[[x=1|y=2]]',answer:'Hidden <x>',solution:'Explain'},
 ]};
 const packet={version:'',lessons:[mockLesson]};
 const access={generation:'',readers};
 const get=(route,cookie)=>apiCall(route,'GET',undefined,{cookie});
 const put=(route,body,headers=teacher)=>apiCall(route,'PUT',body,headers);
 assert.equal((await put('mokausi/prieiga',access,{})).status,403);
 assert.equal((await put('mokausi/prieiga',access)).status,200);
 assert.equal((await put('mokausi/pamokos',packet)).status,200);
 assert.equal((await put('mokausi/pamokos',packet)).status,409);
 assert.equal((await get('mokausi/1',studentA)).status,403);
 assert.equal((await get('mokausi/1','')).status,404);
 assert.doesNotMatch(await (await get('mokausi','')).text(),/Synthetic|learner\.one|9 klasė/);
 const login=async (email,status,verified=true)=>{
   const path='google/study/start';
   const auth=await g.googleRoute(req(path),path,env);
   const url=new URL(auth.headers.get('location'));
   assert.equal(url.searchParams.get('scope'),'openid email');
   assert.equal(url.searchParams.get('access_type'),'online');
   assert.equal(url.searchParams.has('login_hint'),false);
   nonce=url.searchParams.get('nonce');
   identityOverrides={email,email_verified:verified};
   const cookie=auth.headers.get('set-cookie').split(';')[0];
   const cb=req('google/callback?state='+url.searchParams.get('state')+'&code=test',cookie);
   const response=await g.googleRoute(cb,'google/callback',env);
   assert.equal(response.status,status);
   assert.equal((await g.googleRoute(cb,'google/callback',env)).status,400);
   return response.headers.getSetCookie().find(s=>s.startsWith('__Host-math_study='))?.split(';')[0];
 };
 await login('learner.one@gmail.com',403,false);
 await login('other@gmail.com',403);
 const r=await login('Learner.One@gmail.com',303);
 const r2=await login('learner.two@gmail.com',303);
 assert.ok(r && r2);
 assert.equal(await g.googleTeacher(req('me',r),env),null);
 assert.equal((await (await get('me',r)).json()).user,null);
 for(const route of ['tasks','students','grade7-drafts','grade8-drafts','lesson-question-bank/procentai-1','lesson-code-register']){
   assert.ok([403,401].includes((await get(route,r)).status),route);
 }
 assert.equal((await put('mokausi/prieiga',access,{cookie:r})).status,403);
 assert.equal((await put('mokausi/pamokos',packet,{cookie:r})).status,403);
 assert.equal((await put('lesson-publication',{},{cookie:r})).status,403);
 const draft='plokstumos-1';
 const path='laipsniu-pamoka/'+draft;
 const source={revision:0,source:'test',reference:'never share this',text:'Study content',images:[]};
 assert.equal((await put('grade8-drafts/'+draft,source)).status,200);
 assert.equal(await lessonAccessStatus(req('x',r),'/api/'+path),200);
 assert.equal(await lessonAccessStatus(req('x',studentA),'/api/'+path),404);
 assert.match(await (await get(path,r)).text(),/Study content/);
 assert.equal((await get('grade8-drafts/'+draft+'/reference',r)).status,403);
 assert.equal((await put('lesson-text/inline7-'+draft+'/1',{text:'blocked'},{cookie:r})).status,403);
 assert.equal((await apiCall('lesson-test/'+draft+'/start','POST',{},{cookie:r})).status,200);
 assert.match(await (await lessonCatalog(req('x',r),'catalog')).text(),/9 klasė/);
 assert.doesNotMatch(await (await lessonCatalog(req('x'),'catalog')).text(),/9 klasė/);
 const index=await (await get('mokausi',r)).text();
 assert.match(index,/Synthetic/);
 assert.doesNotMatch(index,/learner\.one|Tvarkyti/);
 const lesson=await (await get('mokausi/1',r)).text();
 assert.doesNotMatch(lesson,/Hidden|Explain/);
 const version=lesson.match(/data-version="([^"]+)"/)[1];
 const answerUrl='mokausi/1/atsakymas/1?v='+version;
 const answer=await api(req(answerUrl,r),answerUrl.split('?')[0].split('/'));
 assert.equal((await answer.json()).answer,'Hidden &lt;x&gt;');
 assert.equal((await api(req(answerUrl),answerUrl.split('?')[0].split('/'))).status,404);
 // A shared pass is not the private Google grant. It may read only the
 // class copy of Grade 9 and lessons currently marked as published.
 const manage='mokausi/klases-kodas';
 const classroom='mokausi/klase';
 const issue=()=>apiCall(manage,'POST',{},teacher);
 const join=code=>apiCall(classroom,'POST',{code});
 assert.equal((await apiCall(manage,'POST',{},{cookie:r})).status,403);
 assert.equal((await apiCall(manage,'POST',{})).status,403);
 assert.equal((await get(classroom+'/1','')).status,404);
 const issued=await issue();
 assert.equal(issued.status,200);
 const {code}=await issued.json();
 assert.match(code,/^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
 assert.equal((await issue()).status,409);
 assert.equal((await join('wrong')).status,403);
 const classGrant=()=>JSON.parse(sql.prepare("SELECT value FROM app_settings WHERE key='grade9:class'").get().value);
 const original=classGrant();
 assert.ok(original.expires-Date.now()<=604800000 && original.expires-Date.now()>604790000);
 assert.ok(!JSON.stringify(original).includes(code));
 const sessions=await Promise.all(Array.from({length:65},async (_,i)=>{
   const response=await join(i%2?code:code.toLowerCase().replaceAll('-',' '));
   assert.equal(response.status,200);
   return response.headers.get('set-cookie').split(';')[0];
 }));
 assert.equal(new Set(sessions).size,65);
 assert.equal(classGrant().expires,original.expires);
 const [one,two]=sessions;
 assert.equal((await get(classroom+'/1',one)).status,200);
 assert.equal((await get('mokausi/1',one)).status,404);
 const classIndex=await (await get(classroom,two)).text();
 assert.match(classIndex,/Synthetic/);
 assert.doesNotMatch(classIndex,/learner\.one|Tvarkyti|issue-class|revoke-class/);
 const classAnswer=answerUrl.replace('mokausi/',classroom+'/');
 const readAnswer=cookie=>api(req(classAnswer,cookie),classAnswer.split('?')[0].split('/'));
 assert.equal((await (await readAnswer(two)).json()).answer,'Hidden &lt;x&gt;');
 assert.equal((await readAnswer('')).status,404);
 const full='/api/'+path;
 const setPublished=flag=>sql.prepare('INSERT OR REPLACE INTO lesson_publication(path,active) VALUES(?,?)').run(full,flag);
 setPublished(0);
 assert.equal(await lessonAccessStatus(req('x',one),full),404);
 assert.equal((await get(path,two)).status,404);
 assert.equal((await apiCall('lesson-test/'+draft+'/start','POST',{},{cookie:one})).status,404);
 assert.equal((await apiCall('lesson-test/'+draft+'/start','POST',{},{cookie:r})).status,200);
 setPublished(1);
 assert.equal(await lessonAccessStatus(req('x',''),full),403);
 assert.equal(await lessonAccessStatus(req('x',one),full),200);
 assert.equal((await apiCall('lesson-test/'+draft+'/start','POST',{},{cookie:two})).status,200);
 assert.ok((await (await get('lesson-payments/access',one)).json()).paths.includes(full));
 const menu=await (await lessonCatalog(req('x',two),'catalog')).text();
 assert.match(menu,/href="\/api\/mokausi\/klase"/);
 assert.doesNotMatch(menu,/Įsigyti kodą|Mokytojo erdvė|Pamokų valdymas/);
 for(const route of ['students','tasks','lesson-code-register','grade7-drafts','grade8-drafts','lesson-question-bank/'+draft]){
   assert.ok([403,401].includes((await get(route,two)).status),route);
 }
 assert.equal((await put('mokausi/pamokos',packet,{cookie:two})).status,403);
 assert.equal((await put('lesson-publication',{},{cookie:one})).status,403);
 assert.equal((await apiCall(manage,'DELETE',{id:original.id},{cookie:one})).status,403);
 assert.equal((await apiCall(classroom,'DELETE',{},{cookie:one})).status,200);
 assert.equal((await get(classroom+'/1',one)).status,404);
 assert.equal((await get(classroom+'/1',two)).status,200);
 assert.equal(await lessonAccessStatus(req('x',one),full),403);
 setPublished(0);
 assert.equal(await lessonAccessStatus(req('x',two),full),404);
 setPublished(1);
 sql.prepare("UPDATE app_settings SET value=json_set(value,'$.expires',?) WHERE key='grade9:class'").run(Date.now()-1);
 assert.equal((await join(code)).status,403);
 assert.equal((await readAnswer(two)).status,404);
 assert.equal((await get(classroom+'/1',two)).status,404);
 assert.equal(await lessonAccessStatus(req('x',two),full),403);
 const renewed=await (await issue()).json();
 const renewedCookie=(await join(renewed.code)).headers.get('set-cookie').split(';')[0];
 assert.equal((await get(classroom+'/1',two)).status,404);
 assert.equal((await get(classroom+'/1',renewedCookie)).status,200);
 assert.equal((await apiCall(manage,'DELETE',{id:original.id},teacher)).status,409);
 assert.equal((await apiCall(manage,'DELETE',{id:classGrant().id},teacher)).status,200);
 assert.equal((await get(classroom+'/1',renewedCookie)).status,404);
 assert.equal((await join(renewed.code)).status,403);
 assert.equal((await get('mokausi/1',r2)).status,200);
 setPublished(0);
 console.log('PASS: 65 shared class sessions, publication changes, answer scope, admin denials, expiry, logout and revocation');
 assert.equal((await apiCall('logout','POST',{},{cookie:r})).status,200);
 assert.equal((await get('mokausi/1',r)).status,404);
 assert.equal((await get('mokausi/1',r2)).status,200);
 const generation=(await (await get('mokausi',teacherCookie)).text()).match(/data-generation="([^"]+)"/)[1];
 assert.equal((await put('mokausi/prieiga',{generation,readers:''})).status,200);
 assert.equal((await get('mokausi/1',r2)).status,404);
 console.log('PASS: verified, revocable study readers, private answers, hidden practice and teacher-only administration');
}

await g.googleLogout(req('logout',teacherCookie),env);
assert.equal(await g.googleTeacher(req('me',teacherCookie),env),null);
assert.ok(!JSON.stringify([...callback.headers]).includes('test-refresh'));
console.log('Google integration passed: owner identity, signatures, CSRF, replay, encryption, private upload/download, ranges, token refresh, logout and failure handling.');
