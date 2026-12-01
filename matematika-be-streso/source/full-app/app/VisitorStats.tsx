'use client';
import {useEffect,useState} from 'react';
import {BarChart3,Download,RefreshCw,Users,RotateCcw,Eye} from 'lucide-react';
import {z} from 'zod';
const rowSchema=z.object({name:z.string(),visitors:z.number(),visits:z.number()});
const statsSchema=z.object({
 days:z.number(),since:z.string(),today:z.string(),started:z.string().optional(),
 summary:z.object({visits:z.number(),uniqueVisitors:z.number(),returningVisitors:z.number()}),
 daily:z.array(rowSchema.omit({name:true}).extend({day:z.string()})),
 devices:z.array(rowSchema),cities:z.array(rowSchema),countries:z.array(rowSchema),sources:z.array(rowSchema),pages:z.array(rowSchema),
});
type Row=z.infer<typeof rowSchema>;
type Stats=z.infer<typeof statsSchema>;
async function postStats(body:unknown){const r=await fetch('/api/visitor-stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error('Statistika nepasiekiama.');return r.json();}
const consentKey='math_stats_consent',idKey='math_stats_visitor',sessionKey='math_stats_session';
export function VisitorCounting({ready,publicPage}:{ready:boolean;publicPage:boolean}){
 const [choice,setChoice]=useState('loading');
 useEffect(()=>{
  if(!ready)return;
  try{
   const saved=localStorage.getItem(consentKey);
   if(saved==='excluded'){localStorage.removeItem(consentKey);localStorage.removeItem(idKey);localStorage.removeItem(sessionKey);}
   setChoice(saved==='excluded'?'ask':saved||'ask');
  }catch{setChoice('unavailable');}
 },[ready]);
 useEffect(()=>{
  if(!ready||choice!=='allowed')return;
  let stopped=false;
  const visit=async()=>{
   try{
    if(document.visibilityState!=='visible'||localStorage.getItem(consentKey)!=='allowed')return;
    let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id);}
    const stamp=Date.now();let session:{id:string;last:number}|null=null;try{session=JSON.parse(localStorage.getItem(sessionKey)||'null');}catch{}
    if(!session||!session.id||stamp-session.last>30*60000)session={id:crypto.randomUUID(),last:stamp};
    session.last=stamp;localStorage.setItem(sessionKey,JSON.stringify(session));
    const params = new URLSearchParams(location.search);
    const page = publicPage && !params.has('area') && !params.has('view') ? '/' : undefined;
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    const result=await postStats({visitor:id,session:session.id,referrer,page});
    if(!stopped&&result&&typeof result==='object'&&'excluded' in result&&result.excluded===true){localStorage.setItem(consentKey,'denied');setChoice('denied');}
   }catch{/* Statistics must never interrupt a lesson or login. */}
  };
  let lastActivity=0;
  const activity=()=>{if(Date.now()-lastActivity>120000){lastActivity=Date.now();void visit();}};
  void visit();window.addEventListener('focus',activity);document.addEventListener('visibilitychange',activity);window.addEventListener('pointerdown',activity);
  return()=>{stopped=true;window.removeEventListener('focus',activity);document.removeEventListener('visibilitychange',activity);window.removeEventListener('pointerdown',activity);};
 },[ready,choice,publicPage]);
 async function choose(value:string){
  try{if(value==='denied'){const id=localStorage.getItem(idKey);if(id)await postStats({visitor:id,exclude:true});localStorage.removeItem(idKey);localStorage.removeItem(sessionKey);}localStorage.setItem(consentKey,value);setChoice(value);}catch{setChoice('unavailable');}
 }
 if(!ready||['loading','unavailable'].includes(choice))return null;
 return choice==='ask'?<aside className="analytics-choice" aria-label="Lankomumo statistika"><p>Ar leidi lankomumo statistiką? Ji padeda suprasti, kurias pamokas lankytojai atveria. Saugomas atsitiktinis naršyklės kodas, įrenginio tipas ir apytikslis miestas. IP adresai nesaugomi. <a href="/privacy" target="_blank" rel="noreferrer">Privatumas</a></p><div><button onClick={()=>choose('allowed')}>Leisti statistiką</button><button onClick={()=>choose('denied')}>Neleisti</button></div></aside>:<button className="analytics-preference" onClick={()=>setChoice('ask')}>Statistikos pasirinkimas</button>;
}
const fmt=(n=0)=>new Intl.NumberFormat('lt-LT').format(n);
const deviceLabel=(name:string)=>({phone:'Telefonai',desktop:'Kompiuteriai',tablet:'Planšetės'}[name]||name);
function Breakdown({title,rows,device=false}:{title:string;rows:Row[];device?:boolean}){
 const max=Math.max(1,...rows.map(r=>r.visitors));
 return <section className="glass stats-panel"><h2>{title}</h2>{!rows.length?<p className="stats-empty">Duomenų dar nėra.</p>:rows.map(r=><div className="stats-breakdown-row" key={r.name}><div><span>{device?deviceLabel(r.name):r.name==='XX'?'Nežinoma':r.name}</span><strong>{fmt(r.visitors)}</strong></div><div className="stats-bar-track"><span style={{width:Math.max(2,r.visitors/max*100)+'%'}}/></div></div>)}</section>;
}
export default function VisitorStats(){
 const [days,setDays]=useState(30),[data,setData]=useState<Stats|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 async function load(){
  setLoading(true);setError('');
  const fallback='Nepavyko įkelti statistikos.';
  try{
   const response=await fetch('/api/visitor-stats?days='+days);
   const result:unknown=await response.json();
   if(!response.ok){
    const message=result && typeof result==='object' && 'error' in result && typeof result.error==='string' ? result.error : '';
    throw new Error(message||fallback);
   }
   const stats=statsSchema.safeParse(result);
   if(!stats.success)throw new Error(fallback);
   setData(stats.data);
  }catch(error){setError(error instanceof Error ? error.message : fallback);}
  finally{setLoading(false);}
 }
 useEffect(()=>{void load();},[days]);
 function csv(){
  if(!data)return;const rows=[['Laikotarpis',data.since,data.today],['Rodiklis','Reikšmė'],['Unikalios naršyklės',data.summary.uniqueVisitors],['Apsilankymai',data.summary.visits],['Sugrįžusios naršyklės',data.summary.returningVisitors],[],['Data','Unikalios naršyklės','Apsilankymai'],...data.daily.map(r=>[r.day,r.visitors,r.visits]),...([['Įrenginiai',data.devices],['Miestai',data.cities],['Šalys',data.countries],['Šaltiniai',data.sources]] as const).flatMap(([title,values])=>[[],[title,'Unikalios naršyklės','Apsilankymai'],...values.map(r=>[r.name,r.visitors,r.visits])]),[],['Puslapis','Unikalios naršyklės','Apsilankymai puslapyje'],...data.pages.map(r=>[r.name,r.visitors,r.visits])];
  const safe=(x:unknown)=>{const value=String(x??'');return '"'+(/^[=+@-]/.test(value)?"'"+value:value).replace(/"/g,'""')+'"';};
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(safe).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='lankomumas-'+data.since+'-'+data.today+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const s=data?.summary;
 const daily=data?Array.from({length:days},(_,i)=>{const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Vilnius',year:'numeric',month:'2-digit',day:'2-digit'}).format(Date.now()-(days-1-i)*86400000);return data.daily.find(d=>d.day===day)||{day,visits:0,visitors:0};}):[];
 const max=Math.max(1,...daily.map(d=>d.visitors));
 return <div className="visitor-statistics"><div className="stats-heading"><div><h2>Svetainės lankomumas</h2></div><div className="stats-actions"><label>Laikotarpis<select value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>7 dienos</option><option value={30}>30 dienų</option><option value={90}>90 dienų</option><option value={365}>365 dienos</option></select></label><button className="button glass-button" disabled={loading} onClick={load}><RefreshCw size={18}/>Atnaujinti</button><button className="button glass-button" disabled={!data||loading} onClick={csv}><Download size={18}/>CSV</button></div></div>
 {error&&<p className="notice error" role="alert">{error}</p>}
 {loading?<p className="notice" role="status">Krauname statistiką…</p>:s&&<>
 <div className="stats-metrics">{[[Users,'Unikalūs lankytojai',s.uniqueVisitors],[Eye,'Apsilankymai',s.visits],[RotateCcw,'Sugrįžę lankytojai',s.returningVisitors],[BarChart3,'Sugrįžimo dalis',(s.uniqueVisitors?Math.round(s.returningVisitors/s.uniqueVisitors*100):0)+'%']].map(([Icon,label,value]:any)=><section className="glass stats-metric" key={label}><Icon size={23}/><span>{label}</span><strong>{typeof value==='number'?fmt(value):value}</strong></section>)}</div>
 <section className="glass stats-panel stats-trend"><div className="stats-heading"><div><h2>Lankytojų augimas</h2></div><strong>{data!.since} – {data!.today}</strong></div>{!s.visits?<p className="stats-empty">Duomenų dar nėra.</p>:<><div className="stats-chart" role="img" aria-label="Kasdienio lankomumo diagrama">{daily.map(d=><div className="stats-chart-column" key={d.day} title={d.day+': '+d.visitors+' unikalūs, '+d.visits+' apsilankymų'}><span style={{height:(d.visitors?Math.max(3,d.visitors/max*100):0)+'%'}}/></div>)}</div><div className="stats-chart-dates"><span>{data!.since}</span><span>{data!.today}</span></div></>}</section>
 <div className="stats-grid"><Breakdown title="Įrenginiai" rows={data!.devices} device/><Breakdown title="Iš kur ateina lankytojai" rows={data!.sources}/><Breakdown title="Miestai · apytikslė vieta" rows={data!.cities}/><Breakdown title="Šalys" rows={data!.countries}/></div>
 <section className="glass stats-panel"><h2>Lankomiausi puslapiai</h2>{data!.pages.length === 0
  ? <p className="stats-empty">Puslapių statistikos dar nėra.</p>
  : <div className="stats-table-scroll"><table><thead><tr><th>Puslapis</th><th>Unikalios naršyklės</th><th>Apsilankymai</th></tr></thead>
    <tbody>{data!.pages.map(page => <tr key={page.name}><td>{page.name}</td><td>{fmt(page.visitors)}</td><td>{fmt(page.visits)}</td></tr>)}</tbody></table></div>}
 </section>
 <details className="glass stats-panel stats-daily"><summary>Kasdieniai skaičiai</summary><div className="stats-table-scroll"><table><thead><tr><th>Data</th><th>Unikalūs</th><th>Apsilankymai</th></tr></thead><tbody>{daily.slice().reverse().map(d=><tr key={d.day}><td>{d.day}</td><td>{fmt(d.visitors)}</td><td>{fmt(d.visits)}</td></tr>)}</tbody></table></div></details>
 </>}
 </div>;
}
