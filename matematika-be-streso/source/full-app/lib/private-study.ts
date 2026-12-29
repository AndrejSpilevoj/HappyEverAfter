import { changeGrants, grants, isReader } from './study-access';

type Block = {
  heading?: string; text?: string; table?: string[][]; figure?: string; caption?: string;
  number?: string; answer?: string; solution?: string;
};
type Lesson = {title:string; pages:string; blocks:Block[]};
type Chapter = {version:string; lessons:Lesson[]};
const storageKey = 'private_study_chapter_9';
const root = '/api/mokausi';
const headers = {
  'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow, noarchive',
  'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
};
const esc = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'","&#39;");
const math = (s:string) => esc(s).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g,
  '<span class="system"><span>$1</span><span>$2</span></span>');
const missing = () => new Response('Nerasta.',{status:404,headers});
const error = (message:string,status=400) => Response.json({error:message},{status,headers});
const numeric = (v:string) => /^[1-9]\d{0,3}$/.test(v);

function validLessons(list:unknown): list is Lesson[] {
  const valid = (v:unknown): v is string => typeof v==='string' && v.length<=50000 && !v.includes('\0');
  return Array.isArray(list) && list.length>0 && list.length<=90 && list.every(l =>
    l && valid(l.title) && l.title.trim() && valid(l.pages) && Array.isArray(l.blocks) &&
    l.blocks.length>0 && l.blocks.length<=500 && l.blocks.every((b:Block) =>
      b && (b.text || b.heading || b.figure || b.table) &&
      Object.entries(b).every(([k,v])=> k==='table'
        ? Array.isArray(v) && v.every(row=>Array.isArray(row) && row.every(valid))
        : ['text','heading','number','answer','solution','caption','figure'].includes(k) && valid(v)) &&
      Boolean(b.number)===Boolean(b.answer?.trim()) && (!b.solution || b.answer) &&
      (!b.figure || (b.figure.startsWith('<svg ') && b.figure.endsWith('</svg>') &&
        !/<\/?(?!svg\b|g\b|path\b|rect\b|circle\b|line\b|polygon\b|polyline\b|ellipse\b|text\b)[A-Za-z]|\bon\w+\s*=|href\s*=|url\(/i.test(b.figure)))));
}

async function save(db:D1Database,req:Request) {
  const limit=1_000_000;
  if (Number(req.headers.get('content-length'))>limit) return error('Per didelis failas.',413);
  const bytes=await req.arrayBuffer();
  if (bytes.byteLength>limit) return error('Per didelis failas.',413);
  let input;
  try { input=JSON.parse(new TextDecoder().decode(bytes)); } catch { return error('Netinkamas failas.'); }
  if (!validLessons(input?.lessons) || typeof input.version!=='string') return error('Patikrinkite pamokų struktūrą ir atsakymus.');
  const value=JSON.stringify({version:crypto.randomUUID(), lessons:input.lessons});
  const result=input.version
    ? await db.prepare("UPDATE app_settings SET value=? WHERE key=? AND json_extract(value,'$.version')=? RETURNING key")
        .bind(value,storageKey,input.version).first()
    : await db.prepare('INSERT INTO app_settings(key,value) VALUES(?,?) ON CONFLICT(key) DO NOTHING RETURNING key')
        .bind(storageKey,value).first();
  return result ? Response.json({ok:true},{headers}) : error('Pamokos pasikeitė. Atnaujinkite puslapį.',409);
}

function page(title:string,html:string,reader=false) {
  return new Response(`<!doctype html><html lang="lt"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · Matematika be streso</title>
  <link rel="stylesheet" href="/mokausi.css"><script defer src="/mokausi.js"></script></head>
  <body><header><nav aria-label="Pagrindinė navigacija"><a href="/" class="logo"><img src="/logo.webp" alt="Matematika be streso"></a>
  <a href="/pamokos">Pamokos ir testai</a>${reader?'<button id="leave">Atsijungti</button>':''}</nav></header>
  <main>${html}</main></body></html>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}

function draw(b:Block,i:number) {
  const body=(b.heading?'<h2>'+esc(b.heading)+'</h2>':'')+
    (b.text?'<p>'+math(b.text)+'</p>':'')+
    (b.table?'<div class="scroll"><table>'+b.table.map((row,j)=>{
      const tag=j?'td':'th';
      return '<tr>'+row.map(cell=>'<'+tag+'>'+math(cell)+'</'+tag+'>').join('')+'</tr>';
    }).join('')+'</table></div>':'')+
    // Use an isolated image, never inline an imported SVG into the document.
    (b.figure?'<figure><img alt="'+esc(b.caption||'Brėžinys')+'" src="data:image/svg+xml;charset=utf-8,'+
       esc(encodeURIComponent(b.figure))+'"></figure>':'');
  if (!b.number) return '<section class="'+(!b.text && !b.table && !b.figure?'section-title':'theory')+'">'+body+'</section>';
  return `<article id="u${i+1}"><div class="label">${b.number==='?'?'Klausimas':b.number==='Įvadas'?'Įvadas':b.number==='★'?'★':'Užduotis '+esc(b.number)}</div>${body}
  <button class="check" aria-expanded="false" aria-controls="a${i+1}" data-answer="${i+1}">Rodyti atsakymą</button>
  <div id="a${i+1}" class="answer" aria-live="polite" hidden></div></article>`;
}

async function adminPanel(db:D1Database,version:string) {
  const access=await grants(db);
  return `<details class="admin"><summary>Tvarkyti privačias pamokas</summary>
  <form id="readers" data-generation="${esc(access.generation)}">
  <label for="emails">„Gmail“ adresai, kuriems leidžiama mokytis</label>
  <textarea id="emails" rows="2" maxlength="1024" spellcheck="false">${esc(access.readers.join('\n'))}</textarea>
  <p>Įrašykite iki dviejų adresų. Šios paskyros matys visas pamokas ir testus, taip pat ir nepaskelbtus. Išsaugojus reikės prisijungti iš naujo.</p>
  <button>Išsaugoti prieigą</button></form>
  <form id="import" data-version="${esc(version)}">
  <label for="file">Privatus 9 klasės pamokų failas</label>
  <input type="file" id="file" required accept=".json,application/json">
  <button>${version?'Pakeisti pamokas':'Įkelti pamokas'}</button></form><p id="message" role="status"></p></details>`;
}

export async function studyRoute(db:D1Database,req:Request,path:string[],teacher:boolean) {
  if(req.method==='PUT'){
    if(!teacher)return error('Reikia mokytojo prisijungimo.',403);
    if(path.length!==2)return missing();
    if(path[1]==='pamokos')return save(db,req);
    if(path[1]==='prieiga'){
      if(Number(req.headers.get('content-length'))>4096)return error('Netinkama užklausa.',413);
      const input=await req.json().catch(()=>null) as {readers:unknown;generation:unknown}|null;
      return await changeGrants(db,input?.readers,input?.generation)
        ? Response.json({ok:true},{headers}) : error('Patikrinkite adresus arba atnaujinkite puslapį.',409);
    }
    return missing();
  }
  if (req.method!=='GET')return missing();
  if (!teacher && !await isReader(db,req)) {
    if(path.length!==1)return missing();
    return page('Prisijungti',`<section class="theory login"><h1>Privačios pamokos</h1>
    <p>Pasirink „Google“ paskyrą, kuriai mokytojas suteikė prieigą.</p>
    <a class="primary" href="/api/google/study/start">Prisijungti su „Google“</a>
    <a href="/?area=teacher">Mokytojo prisijungimas</a></section>`);
  }
  const row=await db.prepare('SELECT value FROM app_settings WHERE key=?').bind(storageKey).first<{value:string}>();
  const {version,lessons}:Chapter=row?JSON.parse(row.value):{version:'',lessons:[]};
  const base='<div class="label">9 klasė · Privačios pamokos</div>';
  if(path.length===1){
    const cards=lessons.map((l,i)=>`<li><a href="${root}/${i+1}"><span>${String(i+1).padStart(2,'0')}</span>
      <strong>${esc(l.title)}</strong><small>${esc(l.pages)} p.</small></a></li>`).join('');
    return page('9 klasė',base+'<h1>Lygčių sistemos</h1>'+
      (cards?'<ol>'+cards+'</ol>':'<p>Pamokos ruošiamos.</p>')+
      (teacher?await adminPanel(db,version):''),!teacher);
  }
  if (!numeric(path[1]))return missing();
  const index=Number(path[1])-1, l=lessons[index];
  if (!l)return missing();
  if(path.length===4 && path[2]==='atsakymas' && numeric(path[3])){
    if(new URL(req.url).searchParams.get('v')!==version)return error('Pamoka pasikeitė. Atnaujink puslapį.',409);
    const b=l.blocks[Number(path[3])-1];
    if(!b?.answer)return missing();
    return Response.json({answer:math(b.answer),solution:b.solution?math(b.solution):''},{headers});
  }
  if(path.length!==2)return missing();
  const nav=`<nav class="step" aria-label="Pamokų seka">
    ${index?'<a href="'+root+'/'+index+'">← Ankstesnė</a>':''}
    <a href="${root}">Visos pamokos</a>
    ${index+1<lessons.length?'<a href="'+root+'/'+(index+2)+'">Kita pamoka →</a>':''}</nav>`;
  return page(l.title,`<a href="${root}">← Lygčių sistemos</a><div class="label">9 klasė · ${esc(l.pages)} p. · ${index+1} iš ${lessons.length}</div>
    <h1>${esc(l.title)}</h1>${l.blocks.some(b=>b.number)?'<p class="note">Spręsk sąsiuvinyje. Po kiekvienos užduoties gali pasitikrinti atsakymą ir bandyti dar kartą.</p>':''}
    <div data-version="${esc(version)}" id="lesson">${l.blocks.map(draw).join('')}</div>${nav}`,!teacher);
}
