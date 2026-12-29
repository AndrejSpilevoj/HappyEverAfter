import { classExpiry, leaveClass } from './grade9-class';
import { isReader, endStudy } from './study-access';
import { studyRoute } from './private-study';
import { answerTools } from './answer-tools';
import { issueTeacherLessonCode } from './teacher-lesson-codes';
import { renderLessonCodeRegister } from './lesson-code-register';
import { checkAnswer, matchesRevisedInequalityBank, questionFields, readBank, sampleQuestions, saveBank, testSize } from './lesson-question-bank';
import { renderLockedLesson } from './locked-lesson';
import { activeLessonPaths, lessonByPath, setLessonPublication } from './lesson-publication';
import { sitemap } from './site-seo';
import { renderCatalog } from './lesson-catalog';
import { draftRoute, draftSlug, lessonEdition, publishEdition } from './grade7-drafts';
import type { OriginalImage } from './grade7-sections';
import { grade8PartTwoPaths, topics } from './lesson-offers';
import { lessonCheckout, lessonWebhook, redeemLessonCode, purchasedLessonPaths, teacherTesterCode } from './lesson-payments';
import {powersLessons, renderPowersLesson} from './laipsniu-pamokos';
import numberSetLessons from './aibiu-pamokos.json';
import {visitorAnalytics} from './visitor-analytics';
import { env } from 'cloudflare:workers';
import { googleRoute, googleTeacher, googleLogout, drivePut, driveStart, driveChunk, driveTaskFolder, driveGet, driveTrash, gmailReady, gmailSend, digest } from './google';
import type { GoogleEnv } from './google';
const OWNER = 'andrej.spilevoj@gmail.com';
type Bindings = Cloudflare.Env & GoogleEnv & { LESSON_TESTER_CODE?:string; RESEND_API_KEY?:string; EMAIL_FROM?:string; TEACHER_EMAIL?:string; LESSON_SANDBOX_ENABLED?:string; STRIPE_TEST_SECRET_KEY?:string; STRIPE_TEST_WEBHOOK_SECRET?:string };
type Actor = {role:'teacher';name:string} | {role:'student';id:string;name:string;student_group:'regular'|'remote';service_plan:'homework'|'topics'|null;credits_used:number};
const e = env as Bindings;
const db = () => { if(!e.DB) throw new Error('Duomenų bazė dar neprijungta.'); return e.DB; };
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
export const hash = async (s:string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(b=>b.toString(16).padStart(2,'0')).join('');
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(24))).map(b=>b.toString(16).padStart(2,'0')).join('');
function code(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b=>a[b%32]).join('');}
function fail(message:string,status=400):never {throw Object.assign(new Error(message),{status});}
const json = (data:unknown,status=200,headers:Record<string,string>={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...headers}});
const clean = (s:unknown,max=5000)=> typeof s==='string'?s.trim().slice(0,max):'';
const username = (v:unknown)=>clean(v,80).normalize('NFKC').toLowerCase();
const creditSQL = `(SELECT COALESCE(SUM(CASE t.kind WHEN 'homework' THEN 1 WHEN 'topic' THEN 2 ELSE 0 END),0) FROM assignments ca JOIN tasks t ON t.id=ca.task_id WHERE ca.student_id=s.id)`;
export const creditProgress=(total:number)=>total>0?(total-1)%4+1:0;
const b64=(bytes:Uint8Array)=>btoa(String.fromCharCode(...bytes));
const bytes=(s:string)=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
async function passwordBits(password:string,salt:Uint8Array){
 const enc=new TextEncoder();
 const pepper=e.GOOGLE_CLIENT_SECRET;
 let input:Uint8Array<ArrayBuffer>=enc.encode(password);
 if(pepper){const key=await crypto.subtle.importKey('raw',enc.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);input=new Uint8Array(await crypto.subtle.sign('HMAC',key,input));}
 const key=await crypto.subtle.importKey('raw',input,'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:salt as Uint8Array<ArrayBuffer>,iterations:100000,hash:'SHA-256'},key,256));
}
export async function passwordHash(password:string){const salt=crypto.getRandomValues(new Uint8Array(16));return 'pbkdf2-sha256:100000:'+b64(salt)+':'+b64(await passwordBits(password,salt));}
let dummyHash:Promise<string>|undefined;
async function passwordMatches(password:unknown,encoded?:string|null){
 if(typeof password!=='string'||password.length>128)return false;
 const stored=encoded||await (dummyHash??=passwordHash('unused-dummy-password'));
 const parts=stored.split(':');if(parts.length!==4||parts[0]!=='pbkdf2-sha256'||parts[1]!=='100000')return false;
 const actual=await passwordBits(password,bytes(parts[2])),expected=bytes(parts[3]);
 let diff=actual.length^expected.length;for(let i=0;i<actual.length;i++)diff|=actual[i]^(expected[i]||0);
 return Boolean(encoded)&&diff===0;
}
function validPassword(value:unknown,teacherAccount=false):asserts value is string {if(typeof value!=='string'||value.length<(teacherAccount?12:8)||value.length>128)fail(teacherAccount?'Slaptažodis turi būti 12–128 simbolių.':'Slaptažodis turi būti 8–128 simbolių.');}
async function loginLimit(req:Request,name:string){
 const stamp=Date.now();for(const [key,max] of [['ip:'+ (req.headers.get('cf-connecting-ip')||'local'),25],['account:'+name,12]] as const){
  const row=await db().prepare('INSERT INTO auth_attempts(key,count,reset) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN reset<? THEN 1 ELSE count+1 END,reset=CASE WHEN reset<? THEN excluded.reset ELSE reset END RETURNING count').bind(await hash(key),stamp+900000,stamp,stamp).first<{count:number}>();
  if((row?.count||0)>max)fail('Per daug bandymų. Pabandyk po 15 minučių.',429);
 }
}
async function credentials(data:any,id?:string){
 const name=username(data.username);if(!/^[\p{L}\p{N}][\p{L}\p{N}._-]{2,31}$/u.test(name))fail('Prisijungimo vardas: 3–32 raidės, skaitmenys, taškas, brūkšnelis arba pabraukimas.');
 const taken=await db().prepare('SELECT id FROM students WHERE username=? AND id!=?').bind(name,id||'').first();if(taken)fail('Šis prisijungimo vardas jau naudojamas.');
 let password:string|null=null;if(data.password!==undefined&&data.password!==''){validPassword(data.password);password=await passwordHash(data.password);}
 return {name,password};
}
async function teacherSession(){
 const value=b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 await db().prepare('INSERT INTO teacher_sessions(hash,email,expires) VALUES(?,?,?)').bind(await digest(value),(e.TEACHER_EMAIL||OWNER).toLowerCase(),Date.now()+7*86400000).run();
 return json({ok:true},200,{'Set-Cookie':`__Host-math_teacher=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`});
}
async function actor(req:Request):Promise<Actor|null>{
 if(e.DEPLOYMENT_TARGET==='cloudflare'){
  const owner=await googleTeacher(req,e);if(owner)return owner;
 }
 const email=req.headers.get('oai-authenticated-user-email');
 if(e.DEPLOYMENT_TARGET!=='cloudflare' && req.headers.get('oai-authenticated-user-id') && email?.toLowerCase()===(e.TEACHER_EMAIL||OWNER).toLowerCase())return {role:'teacher',name:'Andrius'};
 const cookie=req.headers.get('cookie')?.match(/(?:^|;\s*)math_session=([a-f0-9]{48})(?:;|$)/)?.[1];
 if(!cookie)return null;
 const s=await db().prepare(`SELECT s.id,s.name,s.student_group,s.service_plan,${creditSQL} AS credits_used FROM sessions x JOIN students s ON s.id=x.student_id WHERE x.hash=? AND x.expires>? AND s.active=1`).bind(await hash(cookie),Date.now()).first<{id:string;name:string;student_group:'regular'|'remote';service_plan:'homework'|'topics'|null;credits_used:number}>();
 return s?{role:'student',...s}:null;
}
function teacher(a:Actor|null){if(a?.role!=='teacher')fail('Reikia mokytojo prisijungimo.',403);}
async function assigned(a:Actor,task:string,sid:string){
 if(a.role==='student' && a.id!==sid)fail('Ši užduotis tau nepriskirta.',403);
 if(!await db().prepare('SELECT 1 FROM assignments WHERE task_id=? AND student_id=?').bind(task,sid).first())fail('Užduotis nerasta.',404);
}
const emailReady=()=>e.DEPLOYMENT_TARGET==='cloudflare'?gmailReady(e):Promise.resolve(Boolean(e.RESEND_API_KEY&&e.EMAIL_FROM));
async function deliver(n:any){
 if(!await emailReady())return false;
 // Atomically claim a queued message so simultaneous retries cannot send it twice.
 const claimed=await db().prepare("UPDATE notifications SET status='sending',attempts=attempts+1 WHERE id=? AND status IN ('pending','failed') AND attempts<5 RETURNING id").bind(n.id).first();
 if(!claimed)return false;
 let ok=false;
 try{
  if(e.DEPLOYMENT_TARGET==='cloudflare')ok=await gmailSend(e,n);
  else{
   const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${e.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':n.id},body:JSON.stringify({from:e.EMAIL_FROM,to:[n.recipient],subject:n.subject,text:n.body})});ok=res.ok;
  }
 }catch(err:any){
  await db().prepare('UPDATE notifications SET status=? WHERE id=?').bind(err.uncertain?'unknown':'failed',n.id).run();
  return false;
 }
 await db().prepare('UPDATE notifications SET status=? WHERE id=?').bind(ok?'sent':'failed',n.id).run();return ok;
}
async function notify(to:string,subject:string,body:string){
 const n={id:uid(),recipient:to,subject,body,status:'pending',created:now()};
 await db().prepare('INSERT INTO notifications(id,recipient,subject,body,status,created) VALUES(?,?,?,?,?,?)').bind(n.id,to,subject,body,n.status,n.created).run();
 return deliver(n);
}
async function collectFiles(form:FormData,media:boolean){
 const items=form.getAll('files').filter(x=>x instanceof File && x.size>0) as File[];
 if(items.length>5)fail('Vienu kartu galima pridėti iki 5 failų.');
 if(items.reduce((s,f)=>s+f.size,0)>25*1024*1024)fail('Bendras failų dydis turi būti iki 25 MB.');
 const result=[];
 for(const f of items){
  if(f.size>(media?25:10)*1024*1024)fail(media?'Vieno failo dydis turi būti iki 25 MB.':'Vienos nuotraukos dydis turi būti iki 10 MB.');
  const bytes=new Uint8Array(await f.arrayBuffer());
  const sig=String.fromCharCode(...bytes.slice(0,12)); let mime='';
  if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)mime='image/jpeg';
  else if(bytes[0]===137&&sig.slice(1,4)==='PNG')mime='image/png';
  else if(sig.startsWith('RIFF')&&sig.slice(8,12)==='WEBP')mime='image/webp';
  else if(sig.startsWith('GIF8'))mime='image/gif';
  else if(media&&bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3)mime=f.type.startsWith('audio/')?'audio/webm':'video/webm';
  else if(media&&sig.startsWith('OggS'))mime='audio/ogg';
  else if(media&&sig.slice(4,8)==='ftyp')mime=f.type.startsWith('audio/')?'audio/mp4':'video/mp4';
  else if(media&&(sig.startsWith('ID3')||(bytes[0]===255&&(bytes[1]&0xe0)===0xe0)))mime='audio/mpeg';
  else fail('Tinka JPG, PNG, WebP ar GIF nuotraukos. Mokytojas gali pridėti ir MP4, WebM, MP3 ar M4A įrašą. HEIC nuotrauką pirmiausia išsaugok kaip JPG.');
  result.push({id:uid(),name:f.name.replace(/[\x00-\x1f]/g,'').slice(0,180),mime,size:f.size,bytes});
 }
 return result;
}
async function upload(items:any[],taskId:string,title:string,uploader:string){
 if(!items.length)return;
 try{
  const folder=e.DEPLOYMENT_TARGET==='cloudflare'?await driveTaskFolder(e,taskId,title):undefined;
  for(const f of items){
   const ext:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','audio/webm':'webm','video/webm':'webm','audio/ogg':'ogg','audio/mp4':'m4a','video/mp4':'mp4','audio/mpeg':'mp3'};
   f.name=uploader+' – '+now().replace(/[:.]/g,'-')+' – '+f.id.slice(0,8)+'.'+(ext[f.mime]||'bin');
   if(e.DEPLOYMENT_TARGET==='cloudflare')await drivePut(e,f,folder);
   else {if(!e.BUCKET)fail('Failų saugykla dar neprijungta.',503);await e.BUCKET!.put(f.id,f.bytes,{httpMetadata:{contentType:f.mime}});}
  }
 }catch(err){await cleanup(items).catch(()=>{});throw err;}
}
async function cleanup(items:any[]){
 const results=await Promise.allSettled(items.map(f=>e.DEPLOYMENT_TARGET==='cloudflare'?driveTrash(e,f.id):e.BUCKET?.delete(f.id)));
 if(results.some(r=>r.status==='rejected'))console.error('Failed to clean up an incomplete attachment upload');
}
function fileInsert(f:any,task:string,msg:string|null,sid:string|null){return db().prepare('INSERT INTO files(id,task_id,message_id,student_id,name,mime,size) VALUES(?,?,?,?,?,?,?)').bind(f.id,task,msg,sid,f.name,f.mime,f.size);}
async function listTasks(a:Actor){
 const q=a.role==='teacher'?db().prepare(`SELECT t.*,MIN(a.student_id) AS student_id,MIN(s.name) AS student_name,MIN(s.student_group) AS student_group,COUNT(DISTINCT a.student_id) AS recipients,(SELECT COUNT(DISTINCT student_id) FROM messages m WHERE m.task_id=t.id AND m.author='student') AS replies,(SELECT author FROM messages m WHERE m.task_id=t.id ORDER BY m.created DESC LIMIT 1) AS last_author FROM tasks t JOIN assignments a ON a.task_id=t.id JOIN students s ON s.id=a.student_id WHERE NOT EXISTS (SELECT 1 FROM app_settings hidden WHERE hidden.key='teacher_hidden_task:'||t.id) GROUP BY t.id ORDER BY t.created DESC`):db().prepare(`SELECT t.*,a.seen,(SELECT COUNT(*) FROM messages m WHERE m.task_id=t.id AND m.student_id=? AND m.author='student') AS replies,(SELECT author FROM messages m WHERE m.task_id=t.id AND m.student_id=? ORDER BY m.created DESC LIMIT 1) AS last_author FROM tasks t JOIN assignments a ON a.task_id=t.id WHERE a.student_id=? ORDER BY t.created DESC`).bind(a.id,a.id,a.id);
 return (await q.all()).results;
}
// Editable blocks are explicitly numbered in the lesson HTML.
const lessonTextBlocks: Record<string, number> = {
  "skaiciu-aibes": 10,
  "skaiciu-aibes-poaibis": 10,
  "realieji-skaiciai": 10,
  "veiksmai-su-realiaisiais-skaiciais": 10,
  ...Object.fromEntries(Object.entries(powersLessons).map(([slug, lesson]) => [slug, lesson.blocks.length])),
  "saknys": 14,
  "kvadratine-saknis": 12,
  "kubine-saknis": 12,
  "iracionalieji-skaiciai": 14,
  "saknu-palyginimas": 12,
  "saknis-is-sandaugos": 12,
  "saknis-is-trupmenos": 12,
  "dauginamasis-ir-posaknis": 12,
  "skaitiniai-reiskiniai-su-saknimis": 12,
  "raidiniai-reiskiniai-su-saknimis": 12
};

function editableLessonPath(lesson: string) {
 return ['/bandymai/', '/api/laipsniu-pamoka/', '/api/aibiu-pamoka/']
  .map(prefix => prefix + lesson).find(candidate => lessonByPath.has(candidate));
}

// Keep teacher drafts in their own namespace. The canonical slug is still
// used for access, topic links, payments and the question bank.
// Only include a private transcription in a lesson view for the owner
// or a verified study reader. Draft references and all writes stay teacher-only.
async function studyMaterial(req:Request) {
 const user=await actor(req);
 return user ? user.role==='teacher' : isReader(db(),req);
}
async function editableContent(req: Request, key: string) {
 const inline = key?.startsWith('inline7-');
 const slug = inline ? key.slice('inline7-'.length) : key;
 const path = editableLessonPath(slug);
 if(!path || !Object.hasOwn(lessonTextBlocks,slug))fail('Pamoka nerasta.',404);
 if(!inline)return {path,count:lessonTextBlocks[slug]};
 const edition = await lessonEdition(db(),path,await studyMaterial(req));
 if(!edition)fail('Pamoka nerasta.',404);
 return {path,count:edition.sections.length*2};
}

type LessonTextRun = [string, number];

function validTextRuns(value: unknown, text: string): value is LessonTextRun[] {
 return Array.isArray(value) && value.length<=4000 && value.every(run =>
  Array.isArray(run) && run.length===2 && typeof run[0]==='string' && run[0].length>0 &&
  Number.isInteger(run[1]) && run[1]>=0 && run[1]<=15
 ) && value.map(run=>run[0]).join('')===text;
}

function validImageWidth(value: unknown): value is number {
 return typeof value==='number' && Number.isInteger(value) && value>=20 && value<=100;
}

async function readLessonImage(req:Request) {
 const limit = 1_500_000;
 if(Number(req.headers.get('content-length')||0)>limit+16_384)fail('Vaizdas turi būti iki 1,5 MB.',413);
 const data = await req.formData().catch(() => fail('Nepavyko perskaityti vaizdo.'));
 const file = data.get('image');
 if(!(file instanceof File) || !file.size)fail('Pasirinkite vaizdą.');
 if(file.size>limit)fail('Vaizdas turi būti iki 1,5 MB.',413);
 const image = await file.arrayBuffer();
 const bytes = new Uint8Array(image);
 const signature = String.fromCharCode(...bytes.subarray(0,12));
 let mime: string;
 if(signature.startsWith('\x89PNG\r\n\x1a\n'))mime='image/png';
 else if(bytes[0]===255 && bytes[1]===216 && bytes[2]===255)mime='image/jpeg';
 else if(signature.startsWith('RIFF') && signature.slice(8)==='WEBP')mime='image/webp';
 else if(signature.startsWith('GIF87a') || signature.startsWith('GIF89a'))mime='image/gif';
 else fail('Rinkitės JPG, PNG, WebP arba GIF vaizdą.');
 const alt = clean(data.get('alt'),300);
 const width = data.has('width') ? Number(data.get('width')) : 100;
 if(!validImageWidth(width))fail('Pasirinkite plotį nuo 20 iki 100 %.');

  return {image,mime,alt,width};
}

function youtubeVideoId(value: unknown): string | undefined {
 if(typeof value!=='string' || value.length>2048)return;
 let url:URL;
 try{url=new URL(value.trim());}catch{return;}
 if(url.protocol!=='https:' || url.username || url.password || url.port)return;
 let id:string|null|undefined;
 if(url.hostname==='youtu.be'){
  id=url.pathname.match(/^\/([^/]+)\/?$/)?.[1];
 }else if(['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(url.hostname)){
  id=url.pathname==='/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
 }
 return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : undefined;
}

let lessonImageTable: Promise<unknown> | undefined;
function ensureLessonImages() {
 return lessonImageTable ??= db().batch([
  db().prepare(`CREATE TABLE IF NOT EXISTS lesson_images (
   id TEXT PRIMARY KEY, lesson TEXT NOT NULL, block INTEGER NOT NULL,
   alt TEXT NOT NULL, mime TEXT NOT NULL, image BLOB NOT NULL, created TEXT NOT NULL
  )`),
  db().prepare(`CREATE TABLE IF NOT EXISTS lesson_image_display (
   id TEXT PRIMARY KEY NOT NULL REFERENCES lesson_images(id) ON DELETE CASCADE,
   width INTEGER NOT NULL CHECK (width BETWEEN 20 AND 100)
  )`),
  db().prepare(`CREATE TABLE IF NOT EXISTS lesson_original_images (
   lesson TEXT NOT NULL, slot INTEGER NOT NULL, width INTEGER NOT NULL DEFAULT 100,
   removed INTEGER NOT NULL DEFAULT 0, mime TEXT, image BLOB, PRIMARY KEY(lesson,slot)
  )`),
 ]).catch(error => {
  lessonImageTable = undefined;
  throw error;
 });
}

async function originalImages(lesson: string) {
 await ensureLessonImages();
 const {results} = await db().prepare(
  'SELECT slot,width,removed,mime IS NOT NULL AS replaced FROM lesson_original_images WHERE lesson=?'
 ).bind(lesson).all<OriginalImage>();
 return results;
}

export async function lessonAccessStatus(req: Request, path: string) {
 if (await studyMaterial(req) || (await purchasedLessonPaths(req, db())).includes(path)) return 200;
 const active = await activeLessonPaths(db());
 if (!active.has(path)) return 404;
 // The class code unlocks an ordinary lesson only while it is published.
 return lessonByPath.get(path)?.free || await classExpiry(db(),req) ? 200 : 403;
}

export async function lockedLesson(req: Request, path: string) {
 const slug = path.split('/').at(-1);
 // Apply the reviewed bank update even before the next teacher visit.
 let bankCheck: string | undefined;
 if (req.method === 'GET' && slug === 'nelygybes-8') {
  const bank = await readBank(db(),slug).catch(error => {
   console.error('Lesson 4.8 bank update failed:',error.message);
   return undefined;
  });
  if (req.headers.get('x-lesson-release-check') === 'inequality-basics-v1') {
   bankCheck = bank ? (matchesRevisedInequalityBank(bank) ? 'ready' : 'preserved') : 'error';
  }
 }
 const excerpt: Record<string,string> = {};
 if(slug && grade8PartTwoPaths.has(path)){
  const release = await lessonEdition(db(),path,false);
  if(release?.sections.length){
   excerpt['1']=release.sections[0].heading;
   excerpt['2']=release.sections[0].text;
  }
 } else if(slug && Object.hasOwn(lessonTextBlocks,slug)){
  const {results}=await db().prepare('SELECT key,value FROM app_settings WHERE key IN (?,?)')
   .bind('lesson_text:'+slug+':1','lesson_text:'+slug+':2').all<{key:string;value:string}>();
  for(const row of results) excerpt[row.key.slice(-1)]=row.value;
 }
 const response = renderLockedLesson(path,excerpt);
 if (bankCheck) response.headers.set('Server-Timing','lesson-bank;desc="'+bankCheck+'"');
 return req.method === 'HEAD' ? new Response(null,response) : response;
}

export async function isPublishedLesson(path: string) {
 return (await activeLessonPaths(db())).has(path);
}

export async function lessonSitemap() {
 return sitemap(await activeLessonPaths(db()));
}

export async function lessonCatalog(req: Request, route: string) {
 const user = await actor(req);
 const isTeacher = user?.role === 'teacher';
 const reader = !user && await isReader(db(),req);
 const [active, purchased] = await Promise.all([activeLessonPaths(db()), purchasedLessonPaths(req, db())]);
 const inClass = !isTeacher && !reader && Boolean(await classExpiry(db(),req));
 return renderCatalog(route, isTeacher, active, new Set(purchased), reader, inClass);
}

export async function api(req:Request,path:string[]):Promise<Response>{
 try{
 const url=new URL(req.url); const method=req.method; const key=path.join('/');
 if(key==='lesson-payments/webhook' && method==='POST')return await lessonWebhook(req,db(),e,deliver);
 if(e.DEPLOYMENT_TARGET==='cloudflare'){
  const google=await googleRoute(req,key,e);if(google)return google;
 }
 if(!['GET','HEAD'].includes(method)){
  if(req.headers.get('origin')!==url.origin || req.headers.get('sec-fetch-site')==='cross-site')fail('Neteisinga užklausos kilmė.',403);
  if(Number(req.headers.get('content-length')||0)>27*1024*1024)fail('Failai per dideli.',413);
 }
 if(path[0]==='mokausi'){
  const user=await actor(req);
  if(user?.role==='student' && path[1]!=='klase')return json({error:'Pirmiausia atsijunk nuo mokinio paskyros.'},403);
  return await studyRoute(db(),req,path,user?.role==='teacher');
 }
 if(path[0]==='grade7-drafts' || path[0]==='grade8-drafts'){
  teacher(await actor(req));
  return await draftRoute(db(),req,path);
 }
 if(key==='home-quiz' && method==='GET'){
  const paths = [...await activeLessonPaths(db())].filter(path => lessonByPath.has(path));
  const previous = url.searchParams.get('previous');
  // Switch lessons when possible. A mistake takes the next prompt back to the basics.
  const level = previous ? Math.max(1, Math.min(3, Number(url.searchParams.get('level')) || 1)) : 1;
  const seen = new Set(url.searchParams.getAll('seen').slice(0,12));
  const previousLesson = previous?.split('/')[0];
  const shuffled = paths.map(path => path.split('/').at(-1)!);
  for (let i=shuffled.length-1;i>0;i--) {
   const j = Math.floor(Math.random()*(i+1));
   [shuffled[i],shuffled[j]] = [shuffled[j],shuffled[i]];
  }
  shuffled.sort((a,b) => Number(a === previousLesson) - Number(b === previousLesson));
  for (const lesson of shuffled){
   const bank = await readBank(db(), lesson);
   const enabled = bank.questions.filter(q => q.enabled && q.difficulty<=3 && lesson+'/'+q.id !== previous);
   if(!enabled.length) continue;
   const available = enabled.filter(q => q.difficulty<=level);
   const target = available.length ? Math.max(...available.map(q=>q.difficulty)) : Math.min(...enabled.map(q=>q.difficulty));
   const candidates = enabled.filter(q=>q.difficulty===target);
   const fresh = candidates.filter(q=>!seen.has(lesson+'/'+q.id));
   const pool = fresh.length ? fresh : candidates;
   const q = pool[Math.floor(Math.random()*pool.length)];
   return json({lesson, id:q.id, expression:q.expression, revision:bank.revision, pad:answerTools(q.answer)});
  }
  return json({empty:true});
 }
 if(key==='home-quiz' && method==='POST'){
  const data = await req.json().catch(() => null) as Record<string,unknown> | null;
  if (!data || typeof data.lesson!=='string') fail('Neteisinga užduotis.');
  const path = editableLessonPath(data.lesson);
  if(!path || !await isPublishedLesson(path)) fail('Užduotis nebepasiekiama.',409);
  const bank = await readBank(db(),data.lesson);
  const question = bank.questions.find(q => q.enabled && q.difficulty<=3 && q.id===data.id);
  if(!question || data.revision!==bank.revision) fail('Užduotis pasikeitė.',409);
  const answer = clean(data.answer,160);
  if(!answer) fail('Įrašyk atsakymą.');
  const correct = checkAnswer(answer,question.answer);
  if(correct===null) return json({message:answerTools(question.answer)?.note || 'Įrašyk skaičių. Trupmeną gali rašyti su /.'});
  return json({correct, answer:question.answer, ...(!correct ? {solution:question.solution} : {})});
 }
 if(key==='lesson-publication' && method==='PUT'){
  teacher(await actor(req));
  const data = await req.json().catch(() => null) as {path?: unknown; active?: unknown; edition?: unknown} | null;
  if(typeof data?.path!=='string' || !lessonByPath.has(data.path) || typeof data.active!=='boolean')fail('Neteisinga pamoka arba būsena.');
  const {path: lessonPath, active} = data;
  const inline = active && draftSlug(lessonPath) ? await lessonEdition(db(),lessonPath,true) : undefined;
  if(active && grade8PartTwoPaths.has(lessonPath) && !inline)fail('Pirmiausia įkelkite pamokos juodraštį.',409);
  if(inline?.private){
   if(data.edition!=='inline7-'+inline.slug)fail('Pamoką skelbkite iš redaguoto juodraščio.',409);
   const problem = await publishEdition(db(),lessonPath,inline);
   if(problem)fail(problem,409);
  } else {
   await setLessonPublication(db(), lessonPath, active);
  }
  return json({active});
 }
 if(key==='lesson-publication/booking' && method==='GET'){
  const active = await activeLessonPaths(db());
  return json({topics: topics.map(topic => ({
   id: topic.id, name: topic.title, grade: topic.grade,
   lessons: topic.lessons.map(lesson => !lesson.free && active.has(lesson.path) ? lesson.title : null),
  })).filter(topic => topic.lessons.some(Boolean))});
 }
 if(key==='lesson-payments/access' && method==='GET'){
  const paths=await purchasedLessonPaths(req,db());
  if(await classExpiry(db(),req))return json({paths:[...new Set([...paths,...await activeLessonPaths(db())])]});
  return json({paths});
 }
 if(key==='lesson-payments/status' && method==='GET')return json({sandbox:Boolean(e.LESSON_SANDBOX_ENABLED==='true' && e.STRIPE_TEST_SECRET_KEY && e.STRIPE_TEST_WEBHOOK_SECRET && await emailReady())});
 if(key==='lesson-payments/redeem' && method==='POST')return await redeemLessonCode(req,db(),deliver);
 if(key==='lesson-payments/checkout' && method==='POST') {
  if(e.LESSON_SANDBOX_ENABLED!=='true' || !await emailReady())return json({error:'Bandomasis mokėjimas dar ruošiamas.'},503);
  return await lessonCheckout(req,db(),e);
 }
 if(key==='login/options'&&method==='GET')return json({teacherPasswordReady:Boolean(await db().prepare("SELECT 1 FROM app_settings WHERE key='teacher_password'").first())});
 if(key==='teacher/login'&&method==='POST'){
  const data:any=await req.json();const email=clean(data.email,254).toLowerCase();await loginLimit(req,'teacher:'+email);
  const stored=await db().prepare("SELECT value FROM app_settings WHERE key='teacher_password'").first<{value:string}>();
  const valid=await passwordMatches(data.password,stored?.value);
  if(email!==(e.TEACHER_EMAIL||OWNER).toLowerCase()||!valid)fail('Patikrink el. paštą ir slaptažodį.',401);
  return teacherSession();
 }
 if(key==='login'&&method==='POST'){
  const data:any=await req.json(),name=username(data.username);await loginLimit(req,name||'legacy');const stamp=Date.now();
  let student:{id:string;password_hash?:string|null}|null=null;
  if(name){
   student=await db().prepare('SELECT id,password_hash FROM students WHERE username=? AND active=1').bind(name).first();
   if(!await passwordMatches(data.password,student?.password_hash))fail('Patikrink prisijungimo vardą ir slaptažodį.',401);
  }else{
   // Transitional compatibility for existing accounts until the teacher sets their new credentials.
   const val=clean(data.code,40).replace(/[\s-]/g,'').toUpperCase();
   student=await db().prepare('SELECT id FROM students WHERE code_hash=? AND password_hash IS NULL AND active=1').bind(await hash(val)).first();
   if(!student)fail('Patikrink prisijungimo duomenis arba parašyk mokytojui.',401);
  }
  if(!student)fail('Patikrink prisijungimo duomenis.',401);
  const t=token();await db().batch([db().prepare('DELETE FROM sessions WHERE expires<?').bind(stamp),db().prepare('INSERT INTO sessions(hash,student_id,expires) VALUES(?,?,?)').bind(await hash(t),student.id,stamp+90*86400000)]);
  const loginResponse=json({ok:true},200,{'Set-Cookie':`math_session=${t}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7776000`});
  await endStudy(db(),req,loginResponse.headers);
  return loginResponse;
 }
 if(key==='logout'&&method==='POST'){
  const teacherCookie=e.DEPLOYMENT_TARGET==='cloudflare'?await googleLogout(req,e):null;
  const t=req.headers.get('cookie')?.match(/(?:^|;\s*)math_session=([a-f0-9]{48})(?:;|$)/)?.[1];if(t)await db().prepare('DELETE FROM sessions WHERE hash=?').bind(await hash(t)).run();
  const result=json({ok:true},200,{'Set-Cookie':'math_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'});
  if(teacherCookie)result.headers.append('Set-Cookie',teacherCookie);
  await endStudy(db(),req,result.headers);
  if(req.headers.get('cookie')?.includes('__Host-math_class9='))result.headers.append('Set-Cookie',await leaveClass(db(),req));
  return result;
 }
 if(path[0]==='lesson-question-bank' || path[0]==='lesson-test'){
  const [route, lesson, action] = path;
  const editing = route === 'lesson-question-bank';
  if(editing) teacher(await actor(req));
  const lessonPath = editableLessonPath(lesson);
  if(!lessonPath)fail('Pamoka nerasta.',404);
  if(!editing){
   const status = await lessonAccessStatus(req,lessonPath);
   if(status!==200)fail('Pamoka nepasiekiama.',status);
  }
  const bank = await readBank(db(), lesson);
  if(editing && method==='GET' && path.length===2)return json({...bank, testSize});
  if(!editing && method==='POST' && path.length===3 && action==='start'){
   const body = await req.json().catch(() => null) as Record<string, unknown> | null;
   if(body?.preview === true) teacher(await actor(req));
   const seen = new Map<string, number>();
   if(Array.isArray(body?.seen))body.seen.slice(0, 1000).forEach((id: unknown, index: number) => {
    if(typeof id === 'string' && !seen.has(id))seen.set(id, index);
   });
   const questions = sampleQuestions(lesson, bank, seen);
   if(!questions)fail('Testas dar ruošiamas. Pabandyk vėliau.',409);
   return json({questions, revision: bank.revision});
  }
  if(!editing && method==='POST' && path.length===3 && action==='answer'){
   const body = await req.json().catch(() => null) as Record<string, unknown> | null;
   if(body?.preview === true) teacher(await actor(req));
   if(body?.revision !== bank.revision)fail('Testo užduotys pasikeitė. Pradėk naują testą.',409);
   const question = bank.questions.find(item => item.enabled && item.id === body.id);
   if(!question)fail('Užduotis nerasta.',404);
   const integerOnly = lesson === 'saknys';
   const correct = typeof body.answer === 'string' && body.answer.length <= 32
    ? checkAnswer(body.answer, question.answer, integerOnly) : null;
   if(correct === null)return json({message: answerTools(question.answer)?.note || (integerOnly ? 'Įrašyk sveikąjį skaičių.' :
    'Įrašyk skaičių. Trupmeną gali rašyti su pasviruoju brūkšniu, pavyzdžiui, 3/5.')});
   if(correct || body.showSolution === true)return json({correct, solution: question.solution});
   return json({correct, hint: question.hint});
  }
  if(editing && ((method==='POST' && path.length===2) ||
      (['PUT','PATCH','DELETE'].includes(method) && path.length===3))){
   const body = await req.json().catch(() => null) as Record<string, unknown> | null;
   if(body?.revision !== bank.revision)fail('Bankas pasikeitė. Įkelkite naujausią versiją.',409);
   const existing = bank.questions.find(question => question.id === action);
   if(method!=='POST' && !existing)fail('Užduotis nerasta.',404);
   let questions = bank.questions;
   if(method==='DELETE'){
    questions = questions.filter(question => question.id !== action);
   } else if (method==='PATCH'){
    const {enabled} = body;
    if(typeof enabled !== 'boolean')fail('Pasirinkite užduoties būseną.');
    questions = questions.map(question => question.id === action ? {...question, enabled} : question);
   } else {
    const fields = questionFields(body, lesson);
    if(!fields)fail(lesson === 'kvadratine-saknis'
     ? 'Patikrinkite visus laukus. Naudokite pamokoje pateiktus užduočių formatus, kvadratus iki 225 ir teisingą atsakymą.'
     : lesson === 'kubine-saknis'
      ? 'Patikrinkite visus laukus. Naudokite pamokoje pateiktus užduočių formatus, žinomus kubus iki 125 ir teisingą atsakymą.'
      : 'Patikrinkite visus laukus ir atsakymą, pasirinkite sudėtingumą nuo 1 iki 10.');
    if(method==='POST' && questions.length >= 1000)fail('Banke gali būti iki 1000 užduočių.',413);
    const question = {...fields, id: existing?.id ?? uid()};
    questions = existing ? questions.map(item => item.id === action ? question : item) : [...questions, question];
   }
   const saved = await saveBank(db(), lesson, bank, questions);
   if(!saved)fail('Bankas pasikeitė. Įkelkite naujausią versiją.',409);
   return json({...saved, testSize}, method==='POST' ? 201 : 200);
  }
  fail('Neteisinga užklausa.',405);
 }
 if(path[0]==='lesson-images'){
  const [,lesson,block,id]=path;
  const {path:lessonPath,count} = await editableContent(req,lesson);
  if(method==='GET'){
   const status = await lessonAccessStatus(req,lessonPath);
   if(status!==200)fail('Pamoka nepasiekiama.',status);
  } else if((await actor(req))?.role!=='teacher'){
   fail('Vaizdus tvarkyti gali tik mokytojas.',403);
  }
  if(method==='GET' && path.length===2){
   await ensureLessonImages();
   const {results} = await db().prepare(`SELECT i.id,i.block,i.alt,COALESCE(d.width,100) AS width FROM lesson_images i
    LEFT JOIN lesson_image_display d ON d.id=i.id WHERE i.lesson=? ORDER BY i.created,i.id`)
    .bind(lesson).all<{id:string;block:number;alt:string;width:number}>();
   return json({images:results,originals:await originalImages(lesson)});
  }
  if(block==='original' && path.length===4 && /^[1-9][0-9]?$/.test(id)){
   const slot=Number(id);
   await ensureLessonImages();
   if(method==='PATCH'){
    const data=await req.json().catch(()=>null) as {width?:unknown}|null;
    if(!validImageWidth(data?.width))fail('Pasirinkite plotį nuo 20 iki 100 %.');
    await db().prepare(`INSERT INTO lesson_original_images(lesson,slot,width) VALUES(?,?,?)
     ON CONFLICT(lesson,slot) DO UPDATE SET width=excluded.width`).bind(lesson,slot,data.width).run();
    return json({width:data.width});
   }
   if(method==='DELETE'){
    await db().prepare(`INSERT INTO lesson_original_images(lesson,slot,removed) VALUES(?,?,1)
     ON CONFLICT(lesson,slot) DO UPDATE SET removed=1,mime=NULL,image=NULL`).bind(lesson,slot).run();
    return json({ok:true});
   }
   if(method==='PUT'){
    const {mime,image,width}=await readLessonImage(req);
    await db().prepare(`INSERT INTO lesson_original_images(lesson,slot,width,mime,image) VALUES(?,?,?,?,?)
     ON CONFLICT(lesson,slot) DO UPDATE SET width=excluded.width,mime=excluded.mime,image=excluded.image,removed=0`)
     .bind(lesson,slot,width,mime,image).run();
    return json({width});
   }
   if(method==='GET'){
    const saved=await db().prepare('SELECT mime,image FROM lesson_original_images WHERE lesson=? AND slot=? AND removed=0 AND image IS NOT NULL')
     .bind(lesson,slot).first<{mime:string;image:number[]}>();
    if(!saved)fail('Vaizdas nerastas.',404);
    return new Response(Uint8Array.from(saved.image),{headers:{
     'Content-Type':saved.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
    }});
   }
  }
  if(!/^[1-9][0-9]*$/.test(block) || Number(block)>count)fail('Teksto blokas nerastas.',404);
  if(method==='POST' && path.length===3){
   const {image,mime,alt,width} = await readLessonImage(req);
   const id = uid();
   await ensureLessonImages();
   await db().batch([
    db().prepare('INSERT INTO lesson_images(id,lesson,block,alt,mime,image,created) VALUES(?,?,?,?,?,?,?)')
     .bind(id,lesson,Number(block),alt,mime,image,now()),
    db().prepare('INSERT INTO lesson_image_display(id,width) VALUES(?,?)').bind(id,width),
   ]);
   return json({id,block:Number(block),alt,width},201);
  }
  if(path.length===4 && /^[a-f0-9-]{36}$/.test(id)){
   await ensureLessonImages();
   if(method==='PUT'){
    const {mime,image}=await readLessonImage(req);
    const saved=await db().prepare('UPDATE lesson_images SET mime=?,image=? WHERE lesson=? AND block=? AND id=? RETURNING id')
     .bind(mime,image,lesson,Number(block),id).first();
    if(!saved)fail('Vaizdas nerastas.',404);
    return json({ok:true});
   }
   if(method==='PATCH'){
    const value = await req.json().catch(()=>null) as {width?:unknown}|null;
    if(!validImageWidth(value?.width))fail('Pasirinkite plotį nuo 20 iki 100 %.');
    const saved = await db().prepare(`INSERT INTO lesson_image_display(id,width)
     SELECT id,? FROM lesson_images WHERE lesson=? AND block=? AND id=?
     ON CONFLICT(id) DO UPDATE SET width=excluded.width RETURNING width`)
     .bind(value.width,lesson,Number(block),id).first<{width:number}>();
    if(!saved)fail('Vaizdas nerastas.',404);
    return json(saved);
   }
   if(method==='DELETE'){
    await db().prepare('DELETE FROM lesson_images WHERE lesson=? AND block=? AND id=?')
     .bind(lesson,Number(block),id).run();
    return json({ok:true});
   }
   if(method==='GET'){
    const saved = await db().prepare('SELECT mime,image FROM lesson_images WHERE lesson=? AND block=? AND id=?')
     .bind(lesson,Number(block),id).first<{mime:string;image:number[]}>();
    if(!saved)fail('Vaizdas nerastas.',404);
    return new Response(Uint8Array.from(saved.image),{headers:{
     'Content-Type':saved.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
    }});
   }
  }
  fail('Neteisinga užklausa.',405);
 }
 if(path[0]==='lesson-text' && (method==='GET'||method==='PUT'||method==='DELETE')){
  const [,lesson,block]=path;
  const {path:lessonPath,count} = await editableContent(req,lesson);
  const setting='lesson_text:'+lesson;
  const formatSetting='lesson_format:'+lesson;
  const sizeSetting='lesson_size:'+lesson;
  const videoSetting='lesson_video:'+lesson;
  if(method==='GET' && path.length===2){
   const status = await lessonAccessStatus(req, lessonPath);
   if(status!==200)fail('Pamoka nepasiekiama.',status);
   const {results}=await db().prepare("SELECT key,value FROM app_settings WHERE key LIKE ? OR key LIKE ? OR key LIKE ? OR key=?")
    .bind(setting+':%',formatSetting+':%',sizeSetting+':%',videoSetting).all<{key:string;value:string}>();
   const blocks=Object.fromEntries(results.filter(row=>row.key.startsWith(setting+':'))
    .map(row=>[row.key.slice(setting.length+1),row.value]));
   const formatting: Record<string,LessonTextRun[]> = {};
   for(const row of results.filter(row=>row.key.startsWith(formatSetting+':'))){
    const number=row.key.slice(formatSetting.length+1);
    const runs:unknown=JSON.parse(row.value);
    if(validTextRuns(runs,blocks[number]))formatting[number]=runs;
   }
   const publication = (await actor(req))?.role === 'teacher' && lessonPath
    ? {path: lessonPath, active: (await activeLessonPaths(db())).has(lessonPath)} : undefined;
   const sizes=Object.fromEntries(results.filter(row=>row.key.startsWith(sizeSetting+':'))
    .map(row=>[row.key.slice(sizeSetting.length+1),row.value]));
   const videoId=results.find(row=>row.key===videoSetting)?.value;
   return json({blocks,formatting,sizes,videoId,publication});
  }
  if((method==='PUT'||method==='DELETE') && path.length===3){
   const editor=await actor(req);
   if(editor?.role!=='teacher')fail('Redaguoti gali tik mokytojas.',403);
   if(block==='video'){
    if(method==='DELETE'){
     await db().prepare('DELETE FROM app_settings WHERE key=?').bind(videoSetting).run();
     return json({ok:true});
    }
    const form=await req.json().catch(()=>null) as {url?:unknown}|null;
    const id=youtubeVideoId(form?.url);
    if(!id)fail('Įrašykite galiojančią „YouTube“ vaizdo įrašo nuorodą.');
    await db().prepare('INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
     .bind(videoSetting,id).run();
    return json({videoId:id});
   }
   if(!/^[1-9][0-9]*$/.test(block)||Number(block)>count)fail('Teksto blokas nerastas.',404);
   const save = "INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value";
   const sizeKey=sizeSetting+':'+block;
   if(method==='DELETE'){
    await db().batch([
     db().prepare(save).bind(setting+':'+block,''),
     db().prepare('DELETE FROM app_settings WHERE key IN (?,?)').bind(formatSetting+':'+block,sizeKey),
    ]);
    return json({ok:true});
   }
   const payload=await req.text();
   if(payload.length>80_000)fail('Tekstas per ilgas.',413);
   let data: {text?:unknown;runs?:unknown;size?:unknown}|null;
   try{data=JSON.parse(payload);}catch{fail('Neteisingas teksto formatas.');}
   if(typeof data?.text!=='string'||data.text.length>4000)fail('Įrašykite iki 4000 simbolių.');
   const value=data.runs===undefined?data.text.trim():data.text;
   if(data.runs!==undefined && !validTextRuns(data.runs,value))fail('Neteisingas teksto formatas.');
   if(data.size!==undefined && data.size!=='original' && data.size!=='standard' && data.size!=='larger')
    fail('Pasirinkite teksto dydį.');
   await db().batch([
    db().prepare(save).bind(setting+':'+block,value),
    data.runs===undefined
     ? db().prepare('DELETE FROM app_settings WHERE key=?').bind(formatSetting+':'+block)
     : db().prepare(save).bind(formatSetting+':'+block,JSON.stringify(data.runs)),
    ...(data.size===undefined ? [] : [db().prepare(save).bind(sizeKey,data.size)]),
   ]);
   return json({text:value,runs:data.runs,size:data.size});
  }
  fail('Neteisinga užklausa.',405);
 }
 if(path[0]==='laipsniu-pamoka' && method==='GET' && path.length===2){
  const status = await lessonAccessStatus(req, '/api/'+key);
  if(status===403)return lockedLesson(req,'/api/'+key);
  if(status!==200)fail('Pamoka nerasta.',status);
  const slug=path[1];
  if(!Object.hasOwn(powersLessons,slug))fail('Pamoka nerasta.',404);
  const edition = draftSlug('/api/'+key)
   ? await lessonEdition(db(),'/api/'+key,await studyMaterial(req)) : undefined;
  if(!edition && grade8PartTwoPaths.has('/api/'+key)){
   if((await actor(req))?.role==='teacher')return await draftRoute(db(),req,['grade8-drafts',slug,'editor']);
   // An unfilled topic can still have a complete practice bank.
   if(!await studyMaterial(req))fail('Pamoka nerasta.',404);
  }
  const originals = edition?.sections.some(section => section.figures.some(Boolean))
   ? await originalImages('inline7-'+slug) : undefined;
  return new Response(renderPowersLesson(slug as keyof typeof powersLessons,edition,originals),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});
 }
 if(path[0]==='aibiu-pamoka' && method==='GET' && path.length===2){
  const status = await lessonAccessStatus(req, '/api/'+key);
  if(status===403)return lockedLesson(req,'/api/'+key);
  if(status!==200)fail('Pamoka nerasta.',status);
  const slug=path[1];
  if(!Object.hasOwn(numberSetLessons,slug))fail('Pamoka nerasta.',404);
  return new Response(numberSetLessons[slug as keyof typeof numberSetLessons],{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});
 }
 const a=await actor(req);
 if(key==='visitor-stats'&&['GET','POST'].includes(method))return await visitorAnalytics(req,e,a?.role);
 if(key==='me')return json({user:a,emailReady:a?.role==='teacher'?await emailReady():undefined,teacherPasswordReady:a?.role==='teacher'?Boolean(await db().prepare("SELECT 1 FROM app_settings WHERE key='teacher_password'").first()):undefined});
 if(!a)fail('Prisijunk, kad atidarytum savo erdvę.',401);
 if(key==='teacher/password/reset'&&method==='POST'){
  teacher(a);await loginLimit(req,'teacher-password-reset');
  const data:any=await req.json();validPassword(data.password,true);
  const encoded=await passwordHash(data.password);
  const session=req.headers.get('cookie')?.match(/(?:^|;\\s*)__Host-math_teacher=([A-Za-z0-9_-]{43})(?:;|$)/)?.[1];
  if(!session)fail('Patvirtink tapatybę su Google.',403);
  // Consume the short-lived, session-bound grant atomically; replay cannot change a password.
  const grant=await db().prepare("DELETE FROM app_settings WHERE key=? AND CAST(value AS INTEGER)>? RETURNING key").bind('password_reset:'+await digest(session),Date.now()).first();
  if(!grant)fail('Atkūrimo laikas baigėsi. Dar kartą patvirtink tapatybę su Google.',403);
  await db().batch([
   db().prepare("INSERT INTO app_settings(key,value) VALUES('teacher_password',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(encoded),
   db().prepare('DELETE FROM teacher_sessions'),
   db().prepare("DELETE FROM app_settings WHERE key LIKE 'password_reset:%'")
  ]);
  return teacherSession();
 }
 if(key==='teacher/password'&&method==='POST'){
  teacher(a);const data:any=await req.json();await loginLimit(req,'teacher-password-change');
  const stored=await db().prepare("SELECT value FROM app_settings WHERE key='teacher_password'").first<{value:string}>();
  if(stored&&!await passwordMatches(data.currentPassword,stored.value))fail('Dabartinis slaptažodis netinka.',403);
  validPassword(data.password,true);const encoded=await passwordHash(data.password);
  // Compare-and-swap also prevents two first-time setup requests from overwriting each other.
  if(stored){const changed=await db().prepare("UPDATE app_settings SET value=? WHERE key='teacher_password' AND value=? RETURNING key").bind(encoded,stored.value).first();if(!changed)fail('Slaptažodis jau pakeistas. Bandyk dar kartą.',409);}
  else{const created=await db().prepare("INSERT INTO app_settings(key,value) VALUES('teacher_password',?) ON CONFLICT(key) DO NOTHING RETURNING key").bind(encoded).first();if(!created)fail('Slaptažodis jau nustatytas.',409);}
  await db().prepare('DELETE FROM teacher_sessions').run();return teacherSession();
 }
 if(key==='tasks'&&method==='GET')return json(await listTasks(a));
 if(key==='lesson-code-register' && (method==='GET' || method==='POST')){
  teacher(a);
  if(method==='POST'){
   const isForm = /^(application\/x-www-form-urlencoded|multipart\/form-data)(?:\s*;|$)/i.test(req.headers.get('Content-Type') ?? '');
   const duration = isForm ? (await req.formData()).get('duration') : null;
   if (duration !== null && duration !== '72h' && duration !== '5d') fail('Netinkama kodo galiojimo trukmė.');
   await issueTeacherLessonCode(db(),undefined,duration==='5d');
   return new Response(null,{status:303,headers:{Location:'/api/lesson-code-register','Cache-Control':'private, no-store'}});
  }
  // The owner requested one initial code. This key is idempotent on reload.
  await issueTeacherLessonCode(db(),'initial-request-2026-12-01');
  return renderLessonCodeRegister(db(),url,await teacherTesterCode(e.LESSON_TESTER_CODE));
 }
 if(key==='students'&&method==='GET'){teacher(a);return json((await db().prepare(`SELECT s.id,s.name,s.email,s.active,s.created,s.student_group,s.username,s.service_plan,${creditSQL} AS credits_used FROM students s ORDER BY s.name COLLATE NOCASE`).all()).results);}
 if(key==='students'&&method==='POST'){
  teacher(a);const data:any=await req.json();const name=clean(data.name,80),email=clean(data.email,254).toLowerCase();
  if(!name)fail('Įrašyk mokinio vardą.');if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail('Patikrink el. pašto adresą.');
  const group=data.student_group||'regular';
  if(!['regular','remote'].includes(group))fail('Pasirink mokinių grupę.');
  if(group==='remote')fail('Nuotolinės pagalbos paslauga baigta.',410);
  const login=data.username?await credentials(data):null;if(login&&!login.password)fail('Įrašyk slaptažodį.');
  const c=code(),id=uid();await db().prepare('INSERT INTO students(id,name,email,code_hash,created,student_group,service_plan,username,password_hash) VALUES(?,?,?,?,?,?,?,?,?)').bind(id,name,email||null,await hash(c),now(),group,null,login?.name||null,login?.password||null).run();return json(login?{id,username:login.name}:{id,code:c});
 }
 if(path[0]==='students'&&path.length===2&&method==='DELETE'){
  teacher(a);const id=path[1];
  const student=await db().prepare('SELECT id,email FROM students WHERE id=?').bind(id).first<any>();if(!student)fail('Mokinys nerastas.',404);
  const exclusive="SELECT task_id FROM assignments WHERE student_id=? AND task_id NOT IN (SELECT task_id FROM assignments WHERE student_id!=?)";
  const attachments=(await db().prepare(`SELECT id FROM files WHERE student_id=? OR task_id IN (${exclusive})`).bind(id,id,id).all<{id:string}>()).results;
  // Revoke access before external cleanup. A failed cleanup can safely be retried.
  await db().batch([db().prepare('DELETE FROM sessions WHERE student_id=?').bind(id),db().prepare('UPDATE students SET active=0 WHERE id=?').bind(id)]);
  for(const file of attachments){
   if(e.DEPLOYMENT_TARGET==='cloudflare')await driveTrash(e,file.id);
   else await e.BUCKET?.delete(file.id);
  }
  const taskIds=(await db().prepare(exclusive).bind(id,id).all<{task_id:string}>()).results.map(t=>t.task_id);
  await db().batch([
   db().prepare(`DELETE FROM files WHERE student_id=? OR task_id IN (${exclusive})`).bind(id,id,id),
   db().prepare('DELETE FROM messages WHERE student_id=?').bind(id),
   db().prepare("DELETE FROM notifications WHERE status IN ('pending','failed') AND (instr(body,?)>0 OR (recipient=? AND NOT EXISTS (SELECT 1 FROM students WHERE email=? AND id!=?)))").bind('&student='+id,student.email||'',student.email||'',id),
   db().prepare('DELETE FROM assignments WHERE student_id=?').bind(id),
   ...taskIds.map(task=>db().prepare('DELETE FROM tasks WHERE id=? AND NOT EXISTS (SELECT 1 FROM assignments WHERE task_id=?)').bind(task,task)),
   db().prepare('DELETE FROM students WHERE id=?').bind(id)
  ]);
  return json({ok:true});
 }
 if(path[0]==='students'&&path.length===2&&method==='PATCH'){
  teacher(a);const data:any=await req.json();const id=path[1];const existing=await db().prepare('SELECT id,student_group,service_plan,username,password_hash FROM students WHERE id=?').bind(id).first<any>();if(!existing)fail('Mokinys nerastas.',404);
  if(data.rotate){const c=code();await db().batch([db().prepare('UPDATE students SET code_hash=? WHERE id=?').bind(await hash(c),id),db().prepare('DELETE FROM sessions WHERE student_id=?').bind(id)]);return json({code:c});}
  if(typeof data.active==='boolean'){await db().batch([db().prepare('UPDATE students SET active=? WHERE id=?').bind(data.active?1:0,id),db().prepare('DELETE FROM sessions WHERE student_id=?').bind(id)]);return json({ok:true});}
  const name=clean(data.name,80),email=clean(data.email,254).toLowerCase();if(!name||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail('Patikrink vardą ir el. pašto adresą.');
  if(data.student_group&&data.student_group!==existing.student_group)fail('Mokinio grupė parenkama kuriant prieigą.');
  const plan=existing.student_group==='remote'?(data.service_plan||existing.service_plan):null;
  if(existing.student_group==='remote'&&(!email||!['homework','topics'].includes(plan)))fail('Nuotolinei pagalbai reikia el. pašto ir pasirinkto paketo.');
  const login=data.username!==undefined?await credentials(data,id):null;
  if(login&&!existing.password_hash&&!login.password)fail('Įrašyk slaptažodį.');
  await db().batch([db().prepare('UPDATE students SET name=?,email=?,service_plan=?,username=?,password_hash=? WHERE id=?').bind(name,email||null,plan,login?.name||existing.username||null,login?.password||existing.password_hash||null,id),...(login&&(login.password||login.name!==existing.username)?[db().prepare('DELETE FROM sessions WHERE student_id=?').bind(id)]:[])]);return json({ok:true});
 }
 if(key==='questions'&&method==='POST'){
  if(a.role!=='student')fail('Ši forma skirta mokiniams.',403);
  if(a.student_group==='remote')fail('Nuotolinės pagalbos paslauga baigta.',410);
  const f=await req.formData(),body=clean(f.get('body')),items=await collectFiles(f,false);
  if(!body&&!items.length)fail('Parašyk klausimą arba pridėk uždavinio nuotrauką.');
  const id=uid(),title=clean(f.get('title'),120)||'Klausimas mokytojui';
  await upload(items,id,title,a.name);
  try{await db().batch([db().prepare('INSERT INTO tasks(id,title,body,kind,created) VALUES(?,?,?,?,?)').bind(id,title,body,'question',now()),db().prepare('INSERT INTO assignments(task_id,student_id) VALUES(?,?)').bind(id,a.id),...items.map(x=>fileInsert(x,id,null,a.id))]);}catch(err){await cleanup(items);throw err;}
  const sent=await notify(OWNER,`${a.name} uždavė klausimą`,`${a.name} atsiuntė klausimą: ${title}.\n\nAtidaryti: ${url.origin}/?area=teacher&task=${id}&student=${a.id}\n\nMatematika be streso`);
  return json({id,queued:sent?0:1});
 }
 if(key==='tasks'&&method==='POST'){
  teacher(a);const f=await req.formData();const body=clean(f.get('body'));const items=await collectFiles(f,false);if(!body&&!items.length)fail('Parašyk užduotį arba pridėk nuotrauką.');
  const ids=[...new Set(f.getAll('students').map(String))];if(!ids.length||ids.length>200)fail('Pasirink bent vieną mokinį (iki 200).');
  const people=await db().prepare(`SELECT id,name,email,student_group FROM students WHERE active=1 AND id IN (${ids.map(()=>'?').join(',')})`).bind(...ids).all<any>();
  if(people.results.length!==ids.length)fail('Atnaujink mokinių sąrašą ir pasirink dar kartą.');
  if(people.results.some(s=>s.student_group==='remote'))fail('Nuotolinės pagalbos mokinys pats pateikia užklausą. Atsakyk jo pokalbyje.');
  const id=uid(),title=clean(f.get('title'),120)||body.slice(0,70)||'Užduotis nuotraukoje';
  await upload(items,id,title,'Mokytojas');
  try{await db().batch([db().prepare('INSERT INTO tasks(id,title,body,created) VALUES(?,?,?,?)').bind(id,title,body,now()),...ids.map(sid=>db().prepare('INSERT INTO assignments(task_id,student_id) VALUES(?,?)').bind(id,sid)),...items.map(x=>fileInsert(x,id,null,null))]);}catch(err){await cleanup(items);throw err;}
  let sent=0,queued=0;
  for(const s of people.results){if(s.email){const ok=await notify(s.email,'Nauja matematikos užduotis',`Labas, ${s.name}!\n\nTau paskirta nauja užduotis: ${title}.\nAtidaryk savo mokinio erdvę: ${url.origin}/?area=student&task=${id}\n\nMatematika be streso`);ok?sent++:queued++;}}
  return json({id,sent,queued});
 }
 if(path[0]==='tasks'&&path.length===2&&(method==='DELETE'||method==='PATCH')){
  teacher(a);const id=path[1];
  if(!await db().prepare('SELECT id FROM tasks WHERE id=?').bind(id).first())fail('Užduotis nerasta.',404);
  // Teacher-only list removal: student access, replies, credits and attachments are preserved.
  if(method==='DELETE')await db().prepare('INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO NOTHING').bind('teacher_hidden_task:'+id,now()).run();
  else{
   const data:any=await req.json();if(data.restore!==true)fail('Neteisingas veiksmas.');
   await db().prepare('DELETE FROM app_settings WHERE key=?').bind('teacher_hidden_task:'+id).run();
  }
  return json({ok:true});
 }
 if(path[0]==='tasks'&&path.length===2&&method==='GET'){
  const id=path[1];const sid=a.role==='student'?a.id:url.searchParams.get('student');
  const t=await db().prepare('SELECT * FROM tasks WHERE id=?').bind(id).first();if(!t)fail('Užduotis nerasta.',404);
  let people:any[]=[];
  if(a.role==='teacher')people=(await db().prepare(`SELECT s.id,s.name,(SELECT COUNT(*) FROM messages m WHERE m.task_id=? AND m.student_id=s.id AND m.author='student') AS replies FROM assignments a JOIN students s ON s.id=a.student_id WHERE a.task_id=? ORDER BY s.name`).bind(id,id).all()).results;
  const student=sid||people[0]?.id;if(!student)fail('Pasirink mokinį.');await assigned(a,id,student);
  if(a.role==='student')await db().prepare('UPDATE assignments SET seen=1 WHERE task_id=? AND student_id=?').bind(id,student).run();
  const msgs=(await db().prepare('SELECT * FROM messages WHERE task_id=? AND student_id=? ORDER BY created,id').bind(id,student).all()).results;
  const fs=(await db().prepare('SELECT id,message_id,name,mime,size FROM files WHERE task_id=? AND (message_id IS NULL OR student_id=?)').bind(id,student).all()).results;
  const person=await db().prepare('SELECT student_group FROM students WHERE id=?').bind(student).first<any>();
  return json({task:t,students:people,studentId:student,studentGroup:person?.student_group||'regular',messages:msgs,files:fs});
 }
 if(path[0]==='reply-video'&&method==='POST'){
  teacher(a);
  if(e.DEPLOYMENT_TARGET!=='cloudflare')fail('Vaizdo įrašų saugykla nepasiekiama.',503);
  if(path.length===1){
   const info=await req.json() as {task:string;student:string;size:number};
   const task=clean(info.task,40),sid=clean(info.student,40);
   await assigned(a,task,sid);
   if(!Number.isSafeInteger(info.size)||info.size<12||info.size>200*1024*1024)fail('Vaizdo įrašas gali būti iki 200 MB.');
   const id=uid();
   await db().prepare('INSERT INTO app_settings(key,value) VALUES(?,?)').bind('reply_video:'+id,JSON.stringify({task,sid,size:info.size,offset:0,created:Date.now()})).run();
   return json({id});
  }
  const id=path[1];
  const key='reply_video:'+id;
  const row=await db().prepare('SELECT value FROM app_settings WHERE key=?').bind(key).first<{value:string}>();
  if(!row)fail('Įkėlimas nerastas.',404);
  const stage=JSON.parse(row.value);
  if(Date.now()-stage.created>86400000)fail('Įkėlimo laikas baigėsi.',410);
  await assigned(a,stage.task,stage.sid);
  const offset=Number(req.headers.get('X-Video-Offset'));
  if(stage.driveId||offset<stage.offset)return json({offset:stage.offset});
  const size=Math.min(4*1024*1024,stage.size-stage.offset);
  if(offset!==stage.offset||Number(req.headers.get('Content-Length'))!==size)fail('Neteisinga vaizdo įrašo dalis.');
  const bytes=await req.arrayBuffer();
  if(bytes.byteLength!==size)fail('Neteisingas įrašo dalies dydis.');
  if(!stage.session){
   const sig=new Uint8Array(bytes,0,12);
   const mp4=String.fromCharCode(...sig.slice(4,8))==='ftyp';
   const webm=sig[0]===26&&sig[1]===69&&sig[2]===223&&sig[3]===163;
   if(!mp4&&!webm)fail('Pasirink MP4, MOV arba WebM vaizdo įrašą.');
   const mov=mp4&&String.fromCharCode(...new Uint8Array(bytes,8,4))==='qt  ';
   stage.mime=mov?'video/quicktime':mp4?'video/mp4':'video/webm';
   const task=await db().prepare('SELECT title FROM tasks WHERE id=?').bind(stage.task).first<{title:string}>();
   const student=await db().prepare('SELECT name FROM students WHERE id=?').bind(stage.sid).first<{name:string}>();
   stage.name='Mokytojas – '+student!.name+' – '+id+'.'+(mov?'mov':mp4?'mp4':'webm');
   stage.session=await driveStart(e,{id,name:stage.name,mime:stage.mime,size:stage.size},await driveTaskFolder(e,stage.task,task!.title));
   await db().prepare('UPDATE app_settings SET value=? WHERE key=?').bind(JSON.stringify(stage),key).run();
  }
  const result=await driveChunk(e,stage.session,bytes,offset,stage.size);
  if(result.driveId)stage.driveId=result.driveId;
  stage.offset=result.offset;
  await db().prepare('UPDATE app_settings SET value=? WHERE key=?').bind(JSON.stringify(stage),key).run();
  return json({offset:stage.offset});
 }
 if(key==='messages'&&method==='POST'){
  const f=await req.formData(),task=clean(f.get('task'),40),sid=a.role==='student'?a.id:clean(f.get('student'),40);await assigned(a,task,sid);
  const body=clean(f.get('body'));const items=await collectFiles(f,a.role==='teacher');const videos=[];
  const videoIds=f.getAll('video');
  if(videoIds.length&&a.role!=='teacher')fail('Vaizdo įrašus gali pridėti tik mokytojas.',403);
  if(videoIds.length+items.length>5||new Set(videoIds).size!==videoIds.length)fail('Vienu kartu galima pridėti iki 5 failų.');
  for(const id of videoIds){
   const key='reply_video:'+clean(id,36);
   const row=await db().prepare('SELECT value FROM app_settings WHERE key=?').bind(key).first<{value:string}>();
   const video=row&&JSON.parse(row.value);
   if(!video?.driveId||video.task!==task||video.sid!==sid||Date.now()-video.created>86400000)fail('Vaizdo įrašas dar neįkeltas arba įkėlimo laikas baigėsi.');
   videos.push({...video,id,key});
  }
  if(!body&&!items.length&&!videos.length)fail('Parašyk žinutę arba pridėk failą.');
  const t=await db().prepare('SELECT title FROM tasks WHERE id=?').bind(task).first<any>();
  const s=await db().prepare('SELECT name,email,student_group FROM students WHERE id=?').bind(sid).first<any>();
  const id=uid();await upload(items,task,t.title,a.role==='student'?s.name:'Mokytojas – '+s.name);try{await db().batch([db().prepare('INSERT INTO messages(id,task_id,student_id,author,body,created) VALUES(?,?,?,?,?,?)').bind(id,task,sid,a.role,body,now()),...items.map(x=>fileInsert(x,task,id,sid)),...videos.flatMap(video=>[db().prepare('INSERT INTO drive_objects(key,drive_id) VALUES(?,?)').bind(video.id,video.driveId),fileInsert(video,task,id,sid),db().prepare('DELETE FROM app_settings WHERE key=?').bind(video.key)])]);}catch(err){await cleanup(items);throw err;}
  let queued=0;
  const recipient=a.role==='student'?OWNER:s?.email;
  if(recipient){const title=a.role==='student'?`${s.student_group==='remote'?'Nuotolinė pagalba: ':''}${s.name} pateikė sprendimą`:'Mokytojas atsakė į tavo užduotį';const ok=await notify(recipient,title,`${title}.\nUžduotis: ${t.title}\n\nAtidaryti: ${url.origin}/?area=${a.role==='student'?'teacher':'student'}&task=${task}${a.role==='student'?'&student='+sid:''}\n\nMatematika be streso`);if(!ok)queued++;}
  return json({ok:true,queued});
 }
 if(path[0]==='files'&&path.length===2&&method==='GET'){
  const f=await db().prepare('SELECT * FROM files WHERE id=?').bind(path[1]).first<any>();if(!f)fail('Failas nerastas.',404);
  if(a.role==='student'){if(f.student_id && f.student_id!==a.id)fail('Failas nepasiekiamas.',403);await assigned(a,f.task_id,a.id);}
  const object=e.DEPLOYMENT_TARGET==='cloudflare'?await driveGet(e,f.id,req.headers.get('range')):await e.BUCKET?.get(f.id);if(!object)fail('Failas nerastas.',404);
  const rangeHeaders:Record<string,string>={};
  if('headers' in object){for(const name of ['content-range','content-length','accept-ranges']){const v=object.headers.get(name);if(v)rangeHeaders[name]=v;}}
  return new Response(object.body,{status:'status' in object?object.status:200,headers:{...rangeHeaders,'Content-Type':f.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':`inline; filename*=UTF-8''${encodeURIComponent(f.name)}`}});
 }
 if(key==='notifications'&&method==='GET'){teacher(a);return json({ready:await emailReady(),pending:await db().prepare("SELECT COUNT(*) AS count FROM notifications WHERE status!='sent'").first()});}
 if(key==='notifications/retry'&&method==='POST'){
  teacher(a);if(!await emailReady())fail('Pirmiausia prijunk el. pašto siuntimo paslaugą.');const rows=(await db().prepare("SELECT * FROM notifications WHERE status IN ('pending','failed') AND attempts<5 ORDER BY created LIMIT 20").all()).results;let sent=0;for(const n of rows)if(await deliver(n))sent++;return json({sent});
 }
 return json({error:'Nerasta.'},404);
 }catch(err:any){const status=err.status||500;if(status===500)console.error('Math API failed:',err.message);return json({error:status===500?'Nepavyko atlikti veiksmo. Bandyk dar kartą.':err.message},status);}
}
