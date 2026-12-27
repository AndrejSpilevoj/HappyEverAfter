'use client';
import {useState,useEffect,useRef} from 'react';
import {Play,ArrowUpRight,ArrowLeft,ChevronRight,X,Check,Plus,Camera,Upload,Send,LogOut,LockKeyhole,Users,FileText,Mic,Video,Square,Mail,RefreshCw,Menu,Search,Copy,Loader2,Trash2,MessageCircle,Printer} from 'lucide-react';
import VisitorStats,{VisitorCounting} from './VisitorStats';
import HomePage from './HomePage';
const EMAIL='andrej.spilevoj@gmail.com';
type Group='regular'|'remote';
type Plan='homework'|'topics';
type User={role:'teacher'|'student';name:string;id?:string;student_group?:Group;service_plan?:Plan|null;credits_used?:number};
const progress=(n=0)=>n>0?(n-1)%4+1:0;
type Student={id:string;name:string;email:string|null;active:number;replies?:number;student_group?:Group;service_plan?:Plan|null;username?:string|null;credits_used?:number};
type Task={id:string;title:string;body:string;created:string;replies:number;recipients?:number;kind?:string;last_author?:string;student_group?:Group;student_id?:string;student_name?:string};
const inquiry=(t:Task)=>!!t.kind&&t.kind!=='task';
const kindLabel=(t:Task)=>t.kind==='homework'?'Namų darbo patikra':t.kind==='topic'?'Temos paaiškinimas':'Mokinio klausimas';
type Media={id:string;message_id:string|null;name:string;mime:string};
type Detail={task:Task;studentId:string;studentGroup?:Group;students:Student[];files:Media[];messages:{id:string;author:string;body:string;created:string}[]};
const date=(s:string)=>new Date(s).toLocaleDateString('lt-LT',{month:'short',day:'numeric'});
async function api(path:string,method='GET',body?:any){const r=await fetch('/api/'+path,{method,headers:body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{},body:body instanceof FormData?body:body?JSON.stringify(body):undefined});const d:any=r.headers.get('Content-Type')?.includes('application/json')?await r.json():{error:r.status===413?'Failai per dideli. Bendras dydis turi būti iki 25 MB.':'Nepavyko atlikti veiksmo. Pabandyk dar kartą.'};if(!r.ok)throw new Error(d.error||'Nepavyko. Pabandyk dar kartą.');return d;}
function Brand({home}:{home:()=>void}){return <button className="brand" onClick={home} aria-label="Matematika be streso – pradžia"><img src="/logo.webp" alt="Matematika be streso"/></button>;}
function Geometry(){return <div className="geometry" aria-hidden="true"><svg className="geo-one" viewBox="0 0 170 170"><circle cx="75" cy="85" r="48"/><path d="M10 85H150M75 150V15m-5 6 5-6 5 6"/><text x="151" y="82">x</text><text x="81" y="20">y</text></svg><svg className="geo-two" viewBox="0 0 170 170"><path d="M22 136H142V35Zm104 0v-16h16"/><text x="76" y="154">a</text><text x="150" y="94">b</text><text x="69" y="74">c</text></svg><svg className="geo-three" viewBox="0 0 170 170"><path d="M35 55h75v75H35Zm0 0 30-30h75v75l-30 30m0-75 30-30M35 130l30-30V25m0 75h75"/></svg><svg className="geo-four" viewBox="0 0 170 170"><circle cx="85" cy="85" r="58"/><ellipse cx="85" cy="85" rx="58" ry="17"/><ellipse cx="85" cy="85" rx="22" ry="58"/></svg></div>;}
function Modal({title,close,children}:{title:string;close:()=>void;children:React.ReactNode}){const ref=useRef<HTMLDivElement>(null);useEffect(()=>{const previous=document.activeElement as HTMLElement,old=document.body.style.overflow;document.body.style.overflow='hidden';ref.current?.querySelector<HTMLElement>('button,input')?.focus();function keys(e:KeyboardEvent){if(e.key==='Escape')close();if(e.key==='Tab'){const a=ref.current?.querySelectorAll<HTMLElement>('button,a[href],input,textarea,select');if(!a?.length)return;const first=a[0],last=a[a.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}document.addEventListener('keydown',keys);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',keys);previous?.focus();};},[]);useEffect(()=>{ref.current?.querySelector<HTMLElement>('.close')?.focus();},[title]);return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&close()}><div ref={ref} className="dialog glass" role="dialog" aria-modal="true" aria-label={title}><button className="icon close" aria-label="Uždaryti" onClick={close}><X size={20}/></button>{children}</div></div>;}
export default function MathSite(){
 const [trackingReady,setTrackingReady]=useState(false);
 const [user,setUser]=useState<User|null>(null),[area,setArea]=useState(false),[modal,setModal]=useState<'role'|'login'|'teacher'|null>(null),[mobile,setMobile]=useState(false),[emailReady,setEmailReady]=useState(false),[teacherPasswordReady,setTeacherPasswordReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function me(){const [d,options]=await Promise.all([api('me'),api('login/options')]);setUser(d.user);setTrackingReady(true);setEmailReady(d.emailReady);setTeacherPasswordReady(options.teacherPasswordReady);return d.user;}
 useEffect(()=>{me().then(u=>{const q=new URLSearchParams(location.search);if(u?.role==='student'&&!q.has('lesson'))setArea(true);else if(q.has('area')){if(u)setArea(true);else setModal(q.get('area')==='teacher'?'teacher':'login');}}).catch(()=>{});},[]);
 async function login(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');const f=new FormData(e.currentTarget),teacher=modal==='teacher';try{await api(teacher?'teacher/login':'login','POST',teacher?{email:f.get('username'),password:f.get('password')}:{username:f.get('username'),password:f.get('password')});await me();setModal(null);setArea(true);}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 async function logout(){await api('logout','POST');setUser(null);setArea(false);history.replaceState(null,'','/');}
 function space(){setMobile(false);setError('');user?setArea(true):setModal('role');}
 function home(){setArea(false);setMobile(false);history.replaceState(null,'','/');}
 const privateEntry=<button
  type="button"
  className="private-entry"
  aria-label={user?.role==='teacher'?'Mokytojo erdvė':user?'Mano erdvė':'Privatus prisijungimas'}
  title={user?.role==='teacher'?'Mokytojo erdvė':user?'Mano erdvė':'Privatus prisijungimas'}
  onClick={space}
 ><LockKeyhole size={21} aria-hidden="true"/></button>;
 const loginTitle=modal==='teacher'?'Mokytojo prisijungimas':modal==='login'?'Mokinio prisijungimas':'Privatus prisijungimas';
 return <>{area&&user&&<Geometry/>}<div className={area&&user?"site-shell":"site-shell public-home"}>
 <header className="header glass">
  <Brand home={home}/>
  <nav aria-label="Pagrindinė navigacija">
   <a className="nav-link" href="/pamokos">Pamokos ir testai</a>
   {privateEntry}
  </nav>
  <div className="header-tools">
   <button className="icon mobile-menu" aria-label="Atidaryti meniu" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<Menu/>}</button>
   {privateEntry}
  </div>
  {mobile&&<div className="mobile-nav glass"><a className="nav-link" href="/pamokos">Pamokos ir testai</a></div>}
 </header>{area&&user?<Workspace user={user} emailReady={emailReady} teacherPasswordReady={teacherPasswordReady} refreshUser={me} logout={logout} home={home}/>:<HomePage/>}{area&&<VisitorCounting ready={trackingReady} publicPage={false}/>}<footer><a href="https://lt.linkedin.com/in/andrej-spilevoj" target="_blank" rel="noopener noreferrer">Apie mane<ArrowUpRight size={20}/></a>{!area&&<VisitorCounting ready={trackingReady} publicPage/>}</footer></div>
 {modal&&<Modal title={loginTitle} close={()=>setModal(null)}>
  <h2>{loginTitle}</h2>
  {modal==='role'?<div className="login-roles">
   <button type="button" className="button primary" onClick={()=>setModal('login')}>Mokinys</button>
   <button type="button" className="button primary" onClick={()=>setModal('teacher')}>Mokytojas</button>
  </div>:<>
   <form key={modal} onSubmit={login}>
    <label>{modal==='teacher'?'El. paštas':'Prisijungimo vardas'}
     <input name="username" type={modal==='teacher'?'email':'text'} required maxLength={modal==='teacher'?254:32} autoComplete="username" autoCapitalize="none" spellCheck={false}/>
    </label>
    <label>Slaptažodis<input name="password" type="password" required maxLength={128} autoComplete="current-password"/></label>
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="button primary full" disabled={busy}>{busy&&<Loader2 className="spin" size={18}/>}Prisijungti</button>
   </form>
   {modal==='teacher'&&<>
    <p className="login-help"><a href="/api/google/reset/start" target="_top">Pamiršai slaptažodį?</a></p>
    {!teacherPasswordReady&&<p className="login-help">Pirmą kartą <a href="/signin-with-chatgpt?return_to=%2F%3Farea%3Dteacher" target="_top">prisijunk su Google</a> ir nustatyk svetainės slaptažodį.</p>}
   </>}
   <button type="button" className="button subtle login-role-back" disabled={busy} onClick={()=>{setError('');setModal('role');}}><ArrowLeft size={16}/>Grįžti</button>
  </>}
 </Modal>}
 </>;
}
function TeacherPassword({ready,reset=false,close,saved}:{ready:boolean;reset?:boolean;close:()=>void;saved:()=>Promise<unknown>}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);if(f.get('password')!==f.get('repeat')){setError('Slaptažodžiai nesutampa.');return;}setBusy(true);setError('');try{await api(reset?'teacher/password/reset':'teacher/password','POST',{currentPassword:f.get('current'),password:f.get('password')});await saved();if(reset)history.replaceState(null,'','/?area=teacher');close();}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return <Modal title="Mokytojo slaptažodis" close={close}><h2>{reset?'Atkurti slaptažodį':ready?'Keisti slaptažodį':'Nustatyti slaptažodį'}</h2><p className="muted">Prisijungimo el. paštas: {EMAIL}</p><form onSubmit={submit}>{ready&&!reset&&<label>Dabartinis slaptažodis<input name="current" type="password" required autoComplete="current-password" maxLength={128}/></label>}<label>Naujas slaptažodis<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password"/></label><label>Pakartok slaptažodį<input name="repeat" type="password" required minLength={12} maxLength={128} autoComplete="new-password"/></label><p className="hint">Bent 12 simbolių.</p>{error&&<p className="error" role="alert">{error}</p>}<button className="button primary full" disabled={busy}>{busy&&<Loader2 className="spin" size={17}/>}Išsaugoti</button></form></Modal>;
}
function Workspace({user,emailReady,teacherPasswordReady,refreshUser,logout,home}:{user:User;emailReady:boolean;teacherPasswordReady:boolean;refreshUser:()=>Promise<unknown>;logout:()=>void;home:()=>void}){
 const teacher=user.role==='teacher',remote=user.student_group==='remote';
 const [group,setGroup]=useState<Group>('regular'),[tab,setTab]=useState('tasks'),[tasks,setTasks]=useState<Task[]>([]),[students,setStudents]=useState<Student[]>([]),[detail,setDetail]=useState<Detail|null>(null),[composer,setComposer]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[loading,setLoading]=useState(true),[filter,setFilter]=useState('all'),[settings,setSettings]=useState(false),[account,setAccount]=useState(false);
 const [removing,setRemoving]=useState<string|null>(null),[removedTask,setRemovedTask]=useState<Task|null>(null);
 const selected=useRef<{id:string;sid:string}|null>(null);
 async function removeTask(t:Task){
  setRemoving(t.id);setError('');
  try{await api('tasks/'+t.id,'DELETE');setTasks(current=>current.filter(x=>x.id!==t.id));setRemovedTask(t);}
  catch(e:any){setError(e.message);}finally{setRemoving(null);}
 }
 async function restoreTask(){
  if(!removedTask)return;setRemoving(removedTask.id);
  try{await api('tasks/'+removedTask.id,'PATCH',{restore:true});setRemovedTask(null);await load();}
  catch(e:any){setError(e.message);}finally{setRemoving(null);}
 }
 async function load(){setTasks(await api('tasks'));if(teacher)setStudents(await api('students'));setLoading(false);}
 async function open(id:string,sid?:string){try{const d=await api('tasks/'+id+(sid?'?student='+sid:''));setDetail(d);if(teacher)setGroup(d.studentGroup||'regular');if((d.studentGroup||'regular')==='regular')setTab(inquiry(d.task)?'questions':'tasks');selected.current={id,sid:d.studentId};setComposer(false);}catch(e:any){setError(e.message);}}
 useEffect(()=>{load().then(()=>{const q=new URLSearchParams(location.search);if(teacher&&q.get('reset')==='password')setAccount(true);if(teacher&&q.get('view')==='statistics')setTab('statistics');if(q.get('group')==='remote')setGroup('remote');if(q.get('task'))open(q.get('task')!,q.get('student')||undefined);}).catch(e=>{setError(e.message);setLoading(false);});const timer=setInterval(()=>{load().catch(()=>{});if(selected.current)open(selected.current.id,selected.current.sid);},30000);return()=>clearInterval(timer);},[]);
 function back(){setDetail(null);selected.current=null;history.replaceState(null,'','/?area='+user.role+(teacher?'&group='+group:''));load().catch(()=>{});}
 function switchGroup(g:Group){setGroup(g);setDetail(null);selected.current=null;setComposer(false);setFilter('all');setTab('tasks');history.replaceState(null,'','/?area=teacher&group='+g);}
 const groupStudents=students.filter(s=>(s.student_group||'regular')===group);
 const groupTasks=tasks.filter(t=>(!teacher||(t.student_group||'regular')===group)&&((teacher?group==='remote':remote)||inquiry(t)===(tab==='questions')));
 const pending=(t:Task)=>inquiry(t)?t.last_author!=='teacher':teacher?t.replies<(t.recipients||1):t.replies===0;
 const visible=groupTasks.filter(t=>filter==='all'||(filter==='pending'?pending(t):!pending(t)));
 function chooseTab(next: 'tasks'|'students'|'questions'|'statistics'){
  back();setComposer(false);setFilter('all');setTab(next);
  if(next==='statistics')history.replaceState(null,'','/?area=teacher&view=statistics');
 }
 const showRemote=teacher?group==='remote':remote;
 return <main className={teacher?"workspace teacher-workspace":"workspace"}>{removedTask&&<div className="notice" role="status"><span>Užduotis „{removedTask.title}“ pašalinta iš tavo sąrašo. Mokinių darbai išsaugoti.</span><button className="button subtle" disabled={!!removing} onClick={restoreTask}>Atšaukti</button></div>}
  {!teacher&&<div className="workspace-title"><div><button className="back-link" onClick={home}><ArrowLeft size={14}/>Į pradžią</button><h1>Labas, {user.name}!</h1><p className="muted">{remote?'Čia rasi ankstesnes užklausas ir atsakymus.':''}</p></div><div className="account-actions"><button className="button subtle" onClick={logout}><LogOut size={17}/>Atsijungti</button></div></div>}{teacher&&!teacherPasswordReady&&<div className="notice"><span>Nustatyk mokytojo slaptažodį.</span><button className="button primary" onClick={()=>setAccount(true)}>Nustatyti</button></div>}
  {error&&<div className="notice error" role="alert">{error}<button className="icon" aria-label="Uždaryti" onClick={()=>setError('')}><X size={16}/></button></div>}
  {notice&&<div className="notice success" role="status">{notice}<button className="icon" aria-label="Uždaryti" onClick={()=>setNotice('')}><X size={16}/></button></div>}
  {teacher&&!emailReady&&<div className="email-notice"><Mail size={17}/><span>El. pašto pranešimai dar neįjungti. Užduotys ir atsakymai išsaugomi.</span><button onClick={()=>setSettings(true)}>Prijungimo informacija<ArrowUpRight size={13}/></button></div>}
  {teacher&&<section className="teacher-navigation">
   <nav aria-label="Mokytojo navigacija" className="teacher-nav-links">
    <button aria-pressed={tab==='tasks'} onClick={()=>chooseTab('tasks')}>{showRemote?'Užklausos':'Užduotys'}</button>
    <button aria-pressed={tab==='students'} onClick={()=>chooseTab('students')}>Mokiniai</button>
    {!showRemote&&<button aria-pressed={tab==='questions'} onClick={()=>chooseTab('questions')}>Klausimai</button>}
    <a href="/pamokos">Pamokų valdymas</a>
    <a href="/api/lesson-code-register">Prieigos kodai</a>
    <button aria-pressed={tab==='statistics'} onClick={()=>chooseTab('statistics')}>Statistika</button>
    <details className="teacher-account"><summary>Paskyra</summary><div>
     <button onClick={event=>{event.currentTarget.closest('details')?.removeAttribute('open');setAccount(true);}}>Slaptažodis</button>
     <button onClick={logout}>Atsijungti</button>
    </div></details>
   </nav>
   <div className="teacher-section-heading">
    <h1>{tab==='statistics'?'Statistika':tab==='students'?'Mokiniai':tab==='questions'?'Klausimai':showRemote?'Užklausos':'Užduotys'}</h1>
    <div className="teacher-section-actions">
     {students.some(s=>s.student_group==='remote')&&<button className="button subtle" onClick={()=>switchGroup(group==='remote'?'regular':'remote')}>{group==='remote'?'Mano mokiniai':'Ankstesni mokiniai'}</button>}
     {tab==='tasks'&&!composer&&!showRemote&&<button className="button primary" onClick={()=>{back();setComposer(true);}}><Plus size={16}/>Nauja užduotis</button>}
     {tab==='tasks'&&showRemote&&<button className="button subtle" onClick={()=>chooseTab('students')}>Valdyti prieigas</button>}
    </div>
   </div>
  </section>}
  {!teacher&&!remote&&<div className="tabs student-section-tabs"><button className={tab==='tasks'?'active':''} onClick={()=>{setTab('tasks');setComposer(false);setFilter('all');back();}}><FileText size={18}/>Užduotys</button><button className={tab==='questions'?'active':''} onClick={()=>{setTab('questions');setComposer(false);setFilter('all');back();}}><MessageCircle size={18}/>Klausimai</button></div>}
  {!teacher&&!remote&&!composer&&<div className="student-toolbar"><button className="button primary" onClick={()=>{back();setTab('questions');setComposer(true);}}><MessageCircle size={18}/>Paklausk mokytojo</button></div>}
  {teacher&&tab==='statistics'?<VisitorStats/>:teacher&&tab==='students'?<Students key={group} group={group} students={groupStudents} refresh={load} report={setNotice}/>:composer?<TaskComposer students={groupStudents} remoteHelp={remote} question={!teacher} cancel={()=>setComposer(false)} done={async r=>{setComposer(false);setNotice(!teacher?(r.queued?'Užklausa išsaugota. El. pašto pranešimas mokytojui laukia išsiuntimo.':'Užklausa išsiųsta mokytojui.'):r.queued?'Užduotis paskirta. El. pašto pranešimų dar nepavyko išsiųsti.':'Užduotis paskirta pasirinktiems mokiniams.');await load();open(r.id);}}/>:detail?<Thread user={user} data={detail} back={back} select={sid=>open(detail.task.id,sid)} refresh={()=>{open(detail.task.id,detail.studentId);load().catch(()=>{});}}/>:<>
   <div className="task-list-head"><h2>{showRemote?'Pagalbos užklausos':tab==='questions'?'Klausimai mokytojui':teacher?'Paskirtos užduotys':'Tavo užduotys'}</h2><div className="mini-tabs">{[['all','Visos'],['pending',showRemote||tab==='questions'?'Laukia mokytojo':'Laukia atsakymo'],['replied','Atsakyta']].map(([v,t])=><button className={filter===v?'active':''} onClick={()=>setFilter(v)} key={v}>{t}</button>)}</div></div>
   {loading?<div className="empty glass"><Loader2 className="spin"/>Krauname…</div>:!visible.length?<div className="empty glass"><div className="empty-icon"><FileText size={27}/></div><h3>{groupTasks.length?'Šiame sąraše kol kas tuščia.':tab==='questions'?'Klausimų dar nėra.':showRemote?'Pradėkime nuo klausimo.':teacher?'Pirma užduotis prasideda čia.':'Kol kas naujų užduočių nėra.'}</h3><p>{tab==='questions'?(teacher?'Čia matysi mokinių atsiųstus klausimus ir galėsi į juos atsakyti.':'Įkelk užduoties nuotrauką ir parašyk, kas neaišku.'):showRemote?(teacher?'Čia atsiras mokinių užklausos.':'Nufotografuok užduotį arba parašyk klausimą.'):teacher?'Pridėk mokinius, parašyk užduotį arba įkelk jos nuotrauką.':'Kai mokytojas paskirs užduotį, ji atsiras šioje vietoje.'}</p>{teacher&&tab!=='questions'&&<button className="button primary" onClick={()=>!showRemote&&groupStudents.some(s=>s.active)?setComposer(true):setTab('students')}><Plus size={16}/>{!showRemote&&groupStudents.some(s=>s.active)?'Sukurti užduotį':'Pridėti mokinį'}</button>}</div>:<div className="task-cards">{visible.map(t=><div className="task-card-row" key={t.id}><button className="task-card glass" onClick={()=>open(t.id)}><div className="task-icon"><FileText size={21}/></div><div className="task-info"><span className="task-date">{date(t.created)}{inquiry(t)?' · '+kindLabel(t):''}</span><h3>{teacher&&inquiry(t)?<>{t.student_name}{showRemote?` (${progress(students.find(s=>s.id===t.student_id)?.credits_used)}/4)`:''} · </>:null}{t.title}</h3><p>{t.body||'Užduotis nuotraukoje'}</p></div><span className={'status '+(!pending(t)?'answered':'')}>{inquiry(t)?(t.last_author==='teacher'?'Mokytojas atsakė':'Laukia mokytojo'):teacher?`${t.replies} iš ${t.recipients} atsakė`:t.last_author==='teacher'?'Mokytojas atsakė':t.replies?'Sprendimas pateiktas':'Laukia atsakymo'}</span><ChevronRight size={17}/></button>{teacher&&<button className="icon task-trash" disabled={removing===t.id} aria-label={'Pašalinti užduotį iš mano sąrašo: '+t.title} title="Pašalinti iš mano sąrašo" onClick={()=>removeTask(t)}>{removing===t.id?<Loader2 size={21} className="spin"/>:<Trash2 size={21}/>}</button>}</div>)}</div>}
  </>}
  {account&&<TeacherPassword reset={typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('reset')==='password'} ready={teacherPasswordReady} close={()=>setAccount(false)} saved={refreshUser}/>}
  {settings&&<Modal title="El. pašto pranešimai" close={()=>setSettings(false)}><Mail className="blue"/><h2>El. pašto pranešimai</h2><p className="prose">Pranešimai siunčiami iš {EMAIL} per mokytojo Gmail paskyrą. Svetainė neskaito pašto dėžutės.</p><p className="hint">Tavo gavėjo adresas: {EMAIL}.</p><a className="button primary" href="/api/google/email/start" target="_top">{emailReady?'Prijungti Gmail iš naujo':'Prijungti Gmail siuntimui'}</a><button className="button glass-button" onClick={async()=>{try{const r=await api('notifications/retry','POST');setNotice(`Išsiųsta pranešimų: ${r.sent}.`);}catch(e:any){setError(e.message);}setSettings(false);}}><RefreshCw size={15}/>Siųsti laukiančius pranešimus</button></Modal>}
 </main>;
}
function Students({students,refresh,report,group}:{group:Group;students:Student[];refresh:()=>Promise<void>;report:(s:string)=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[edit,setEdit]=useState<Student|null>(null),[access,setAccess]=useState<{name:string;username:string;password:string;email:string}|null>(null),[copied,setCopied]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget,f=new FormData(form);setBusy(true);setError('');try{const data={name:String(f.get('name')),email:String(f.get('email')||''),username:String(f.get('username')),password:String(f.get('password')||''),student_group:group};await api(edit?'students/'+edit.id:'students',edit?'PATCH':'POST',data);if(data.password){setAccess({...data,username:data.username.normalize('NFKC').toLowerCase().trim()});setCopied(false);}setEdit(null);form.reset();await refresh();report('Prisijungimas išsaugotas.');}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 const accessText=access?`Labas, ${access.name}!\n\nPrisijungimo vardas: ${access.username}\nSlaptažodis: ${access.password}\n\n${typeof window!=='undefined'?window.location.origin:'https://matematikabestreso.lt'}/?area=student`:'';
 return <div className="students-layout"><section className="glass panel"><h2>{edit?'Mokinio duomenys':group==='remote'?'Ankstesni mokiniai':'Naujas mokinys'}</h2>{(group!=='remote'||edit)&&<form key={edit?.id||'new'} onSubmit={submit}><label>Vardas, pavardė<input name="name" required maxLength={80} defaultValue={edit?.name||''}/></label><label>El. paštas<input name="email" type="email" required={group==='remote'} maxLength={254} defaultValue={edit?.email||''}/></label><label>Prisijungimo vardas<input name="username" required minLength={3} maxLength={32} defaultValue={edit?.username||''} autoComplete="off" autoCapitalize="none" spellCheck={false}/></label><label>{edit?.username?'Naujas slaptažodis':'Slaptažodis'}<input name="password" type="password" required={!edit?.username} minLength={8} maxLength={128} autoComplete="new-password"/></label><p className="hint">{edit?.username?'Palik slaptažodį tuščią, jei jo nekeiti.':'Slaptažodis – bent 8 simboliai.'}</p>{error&&<p className="error" role="alert">{error}</p>}<button className="button primary full" disabled={busy}>{busy?<Loader2 className="spin" size={18}/>:<Check size={18}/>}Išsaugoti</button>{edit&&<button type="button" className="button subtle full" onClick={()=>setEdit(null)}>Atšaukti</button>}</form>}</section>
 <section className="glass panel"><h2>{group==='remote'?'Ankstesni mokiniai':'Mano mokiniai'}</h2>{!students.length?<p className="muted">Mokinių dar nėra.</p>:students.map(student=><div className={'student-row '+(!student.active?'inactive':'')} key={student.id}><span className="avatar">{student.name[0].toUpperCase()}</span><div className="student-details"><strong>{student.name}{group==='remote'&&<span className="credit-count" title={`Iš viso panaudota taškų: ${student.credits_used||0}`}> ({progress(student.credits_used)}/4)</span>}</strong><span>{student.username||'Reikia nustatyti prisijungimą'}{!student.active?' · Išjungta':''}</span>{student.email&&<span>{student.email}</span>}<div className="row-actions"><button onClick={()=>{setEdit(student);setError('');}}>{student.username?'Redaguoti':'Nustatyti prisijungimą'}</button>{student.email&&<a href={'mailto:'+student.email}>Parašyti</a>}<button disabled={busy} style={{color:'#9b3434',borderColor:'#d9aaaa'}} onClick={async()=>{if(!window.confirm(`Ištrinti mokinį „${student.name}“? Bus pašalintas prisijungimas, jo pokalbiai ir privatūs failai. Šio veiksmo atšaukti negalima.`))return;setBusy(true);setError('');try{await api('students/'+student.id,'DELETE');if(edit?.id===student.id)setEdit(null);if(access?.name===student.name)setAccess(null);await refresh();report('Mokinys ištrintas.');}catch(e:any){setError(e.message);}finally{setBusy(false);}}}>Ištrinti</button></div></div></div>)}</section>
 {access&&<Modal title="Mokinio prisijungimas" close={()=>setAccess(null)}><h2>{access.name}</h2><p className="muted">Prisijungimas paruoštas.</p><div className="access-details"><p>Prisijungimo vardas <strong>{access.username}</strong></p><p>Slaptažodis <strong>{access.password}</strong></p></div><button className="button primary full" onClick={async()=>{try{await navigator.clipboard.writeText(accessText);setCopied(true);}catch{setCopied(false);}}}><Copy size={18}/>{copied?'Nukopijuota':'Kopijuoti prisijungimą'}</button>{access.email&&<a className="button glass-button full code-email" href={'mailto:'+access.email+'?subject='+encodeURIComponent('Matematika be streso – prisijungimas')+'&body='+encodeURIComponent(accessText)}><Mail size={18}/>Paruošti laišką</a>}<p className="hint">Slaptažodis rodomas tik dabar.</p></Modal>}
 </div>;
}
const largeReplyVideo=(file:File)=>file.size>25*1024*1024&&(file.type.startsWith('video/')||/\.(mp4|mov|webm)$/i.test(file.name));
async function uploadReplyVideo(file:File,task:string,student:string){
 const {id}=await api('reply-video','POST',{task,student,size:file.size});
 for(let offset=0;offset<file.size;){
  const chunk=file.slice(offset,offset+4*1024*1024);
  const response=await fetch('/api/reply-video/'+id,{method:'POST',headers:{'X-Video-Offset':String(offset)},body:chunk});
  const result=await response.json();
  if(!response.ok){
   const message=result && typeof result==='object' && 'error' in result && typeof result.error==='string' ? result.error : '';
   throw new Error(message||'Nepavyko įkelti vaizdo įrašo.');
  }
  if(!result || typeof result!=='object' || !('offset' in result) || result.offset!==offset+chunk.size){
   throw new Error('Nepavyko įkelti viso vaizdo įrašo. Pabandyk dar kartą.');
  }
  offset=result.offset;
 }
 return id;
}
function FilePicker({files,setFiles,teacher=false}:{files:File[];setFiles:(f:File[])=>void;teacher?:boolean}){const [urls,setUrls]=useState<string[]>([]),[error,setError]=useState('');useEffect(()=>{const u=files.map(f=>URL.createObjectURL(f));setUrls(u);return()=>u.forEach(URL.revokeObjectURL);},[files]);function add(list:FileList|null){if(!list)return;const next=[...files,...Array.from(list)];if(next.length>5){setError('Galima pridėti iki 5 failų.');return;}if(teacher&&next.some(f=>largeReplyVideo(f)&&f.size>200*1024*1024)){setError('Vaizdo įrašas gali būti iki 200 MB.');return;}const regular=teacher?next.filter(f=>!largeReplyVideo(f)):next;if(regular.reduce((n,f)=>n+f.size,0)>25*1024*1024){setError('Bendras failų dydis turi būti iki 25 MB.');return;}if(regular.some(f=>f.size>(teacher?25:10)*1024*1024)){setError(teacher?'Vienas failas gali būti iki 25 MB.':'Viena nuotrauka gali būti iki 10 MB.');return;}if(next.some(f=>/heic|heif/i.test(f.type+f.name))){setError('HEIC nuotrauką išsaugok kaip JPG ir įkelk dar kartą.');return;}setError('');setFiles(next);}
return <div className="file-picker"><div className="upload-actions"><label className="button glass-button file-button"><Camera size={16}/>Fotografuoti<input type="file" accept="image/*" capture="environment" onChange={e=>{add(e.target.files);e.target.value='';}}/></label><label className="button glass-button file-button"><Upload size={16}/>{teacher?'Pridėti failą':'Įkelti nuotrauką'}<input type="file" accept={teacher?'image/*,audio/*,video/mp4,video/quicktime,video/webm,.mov':'image/*'} multiple onChange={e=>{add(e.target.files);e.target.value='';}}/></label></div>{!!files.length&&<div className="attachment-previews">{files.map((f,i)=><div className="attachment-preview" key={urls[i]||i}>{f.type.startsWith('image/')?<img src={urls[i]} alt={f.name}/>:<div className="media-icon">{f.type.startsWith('audio/')?<Mic/>:<Video/>}</div>}<span>{f.name}</span><button type="button" className="icon remove-file" aria-label={'Pašalinti '+f.name} onClick={()=>setFiles(files.filter((_,j)=>j!==i))}><X size={14}/></button></div>)}</div>}{error&&<p className="error" role="alert">{error}</p>}<p className="hint">Iki 5 failų. {teacher?'Vaizdo įrašas iki 200 MB. Kiti failai kartu iki 25 MB.':'JPG, PNG, WebP, GIF · iki 10 MB nuotraukai.'}</p></div>;
}
function TaskComposer({students,cancel,done,question=false,remoteHelp=false}:{remoteHelp?:boolean;question?:boolean;students:Student[];cancel:()=>void;done:(r:any)=>void}){
 const active=students.filter(s=>s.active);const [files,setFiles]=useState<File[]>([]),[selected,setSelected]=useState<string[]>([]),[helpType,setHelpType]=useState('homework'),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setError('');if(!question&&!selected.length){setError('Pasirink mokinį.');return;}const f=new FormData(e.currentTarget);if(remoteHelp)f.set('help_type',helpType);selected.forEach(id=>f.append('students',id));files.forEach(file=>f.append('files',file));setBusy(true);try{done(await api(question?'questions':'tasks','POST',f));}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return <form onSubmit={submit} className="composer"><div className="composer-heading"><h2>{question?(remoteHelp?'Nauja užklausa':'Paklausk mokytojo'):'Nauja užduotis'}</h2><button type="button" className="button subtle" onClick={cancel}>Atšaukti</button></div>{remoteHelp&&<div className="help-type-options" aria-label="Pagalbos tipas">{[['homework','Namų darbai','1 taškas'],['topic','Nauja tema','2 taškai']].map(([value,label,cost])=><label className={'help-type '+(helpType===value?'selected':'')} key={value}><input type="radio" name="help_type" value={value} checked={helpType===value} onChange={()=>setHelpType(value)}/><span><strong>{label}</strong><small>{cost}</small></span></label>)}</div>}<div className={'composer-layout '+(question?'question-composer':'')}><section className="glass panel"><label>Pavadinimas<input name="title" maxLength={120} placeholder="Pvz., Trupmenos"/></label><label>{question?'Kas neaišku?':'Užduotis'}<textarea name="body" rows={5} maxLength={5000} placeholder={question?"Parašyk, kuri vieta neaiški ir ką jau bandei…":"Parašyk arba pridėk nuotrauką…"}/></label><FilePicker files={files} setFiles={setFiles}/></section><section className="glass panel recipients">{question?<><h3>{remoteHelp&&helpType==='topic'?'Paaiškinsiu temą':'Padėsiu išsiaiškinti'}</h3><p className="muted">{remoteHelp?'Atsakymą gausi vaizdo įrašu.':'Atsiųsk užduotį ir savo klausimą.'}</p>{remoteHelp&&<p className="hint">Papildomai klausk tame pačiame pokalbyje – taškai nesikeis.</p>}</>:<><h3>Kam skirti?</h3>{!active.length?<p className="muted">Pirmiausia pridėk mokinį.</p>:<><label className="checkbox all"><input type="checkbox" checked={selected.length===active.length} onChange={e=>setSelected(e.target.checked?active.map(s=>s.id):[])}/>Visiems</label><div className="recipient-list">{active.map(student=><label className={'checkbox '+(selected.includes(student.id)?'checked':'')} key={student.id}><input type="checkbox" checked={selected.includes(student.id)} onChange={e=>setSelected(e.target.checked?[...selected,student.id]:selected.filter(id=>id!==student.id))}/>{student.name}</label>)}</div></>}</>}{error&&<p className="error" role="alert">{error}</p>}<button className="button primary full" disabled={busy||(!question&&!selected.length)}>{busy?<Loader2 className="spin" size={18}/>:<Send size={18}/>}Siųsti</button></section></div></form>;
}
function StudentPhoto({file,src,attach}:{file:Media;src:string;attach:(file:File)=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [rotation,setRotation]=useState(0);
 const [zoom,setZoom]=useState(1);
 const [ratio,setRatio]=useState(1);
 const picture=useRef<HTMLImageElement>(null);
 const ink=useRef<HTMLCanvasElement>(null);
 const [pen,setPen]=useState('');
 const [problem,setProblem]=useState('');
 const strokes=useRef<{color:string;points:{x:number;y:number}[]}[]>([]);
 const activePointer=useRef<number|null>(null);
 function redraw(){
  const canvas=ink.current,ctx=canvas?.getContext('2d');
  if(!canvas||!ctx)return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.lineWidth=Math.max(canvas.width,canvas.height)/350;
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const {color,points} of strokes.current){
   ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(points[0].x-.01,points[0].y);
   for(const p of points)ctx.lineTo(p.x,p.y);
   ctx.stroke();
  }
 }
 function draw(event:React.PointerEvent<HTMLCanvasElement>,start:boolean){
  if(!pen||!event.isPrimary)return;
  const canvas=event.currentTarget,rect=canvas.getBoundingClientRect();
  if(start){activePointer.current=event.pointerId;canvas.setPointerCapture(event.pointerId);strokes.current.push({color:pen,points:[]});}
  if(activePointer.current!==event.pointerId)return;
  const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
  const [a,b]=rotation===90?[y,1-x]:rotation===180?[1-x,1-y]:rotation===270?[1-y,x]:[x,y];
  strokes.current[strokes.current.length-1].points.push({x:a*canvas.width,y:b*canvas.height});redraw();
 }
 async function save(){
  try{
   const source=picture.current,overlay=ink.current;
   if(!source?.naturalWidth||!overlay||!strokes.current.length)throw new Error('Pirmiausia pažymėk nuotrauką.');
   const copy=document.createElement('canvas');
   copy.width=sideways?overlay.height:overlay.width;copy.height=sideways?overlay.width:overlay.height;
   const ctx=copy.getContext('2d');if(!ctx)throw new Error('Nepavyko paruošti nuotraukos.');
   ctx.fillStyle='white';ctx.fillRect(0,0,copy.width,copy.height);
   ctx.translate(copy.width/2,copy.height/2);ctx.rotate(rotation*Math.PI/180);
   for(const layer of [source,overlay])ctx.drawImage(layer,-overlay.width/2,-overlay.height/2,overlay.width,overlay.height);
   const blob=await new Promise<Blob|null>(resolve=>copy.toBlob(resolve,'image/jpeg',.93));
   if(!blob)throw new Error('Nepavyko išsaugoti nuotraukos.');
   attach(new File([blob],'Pazymetas-sprendimas.jpg',{type:'image/jpeg'}));dialog.current?.close();
  }catch(error){setProblem(error instanceof Error?error.message:'Nepavyko pridėti nuotraukos.');}
 }
 const sideways=rotation%180!==0;
 const displayRatio=sideways?1/ratio:ratio;
 function open(){
  setRotation(0);
  setZoom(1);
  dialog.current?.showModal();
 }
 return <>
  <button type="button" className="photo-view-trigger" onClick={open} aria-label={'Padidinti nuotrauką: '+file.name}>
   <img src={src} alt={file.name} loading="lazy"/>
  </button>
  <dialog ref={dialog} className="student-photo-dialog" aria-label="Mokinio nuotrauka">
   <div className="student-photo-toolbar">
    <button type="button" onClick={()=>setRotation(value=>(value+270)%360)}>↶ Pasukti kairėn</button>
    <button type="button" onClick={()=>setRotation(value=>(value+90)%360)}>↷ Pasukti dešinėn</button>
    <button type="button" aria-label="Sumažinti" disabled={zoom<=1} onClick={()=>setZoom(value=>value/1.5)}>−</button>
    <button type="button" aria-label="Pritaikyti prie ekrano" onClick={()=>setZoom(1)}>{Math.round(zoom*100)} %</button>
    <button type="button" aria-label="Padidinti" disabled={zoom>=5} onClick={()=>setZoom(value=>value*1.5)}>+</button>
    <button type="button" onClick={()=>dialog.current?.close()}>Uždaryti</button>
   </div>
   <div className="student-photo-toolbar">
    <button type="button" aria-pressed={!pen} onClick={()=>setPen('')}>Slinkti</button>
    {Object.entries({'Raudona':'#dc2626','Mėlyna':'#2563eb','Žalia':'#16803c','Oranžinė':'#dc7500'}).map(([label,color])=><button type="button" title={label} aria-label={label} aria-pressed={pen===color} key={color} onClick={()=>setPen(color)}><span style={{color}}>●</span></button>)}
    <button type="button" onClick={()=>{strokes.current.pop();redraw();}}>Atšaukti brūkšnį</button>
    <button type="button" onClick={save}>Pridėti prie atsakymo</button>
    {problem&&<span role="alert">{problem}</span>}
   </div>
   <div className="student-photo-scroll" tabIndex={0} aria-label="Nuotraukos peržiūra">
    <div className="student-photo-frame" style={{width:`min(${zoom*100}cqw, ${zoom*100*displayRatio}cqh)`,aspectRatio:displayRatio}}>
     <img ref={picture} src={src} alt={file.name} loading="lazy" onLoad={event=>{
      const {naturalWidth,naturalHeight}=event.currentTarget;
      if(naturalHeight){setRatio(naturalWidth/naturalHeight);const canvas=ink.current;if(canvas){const scale=Math.min(1,3200/Math.max(naturalWidth,naturalHeight));canvas.width=Math.max(1,Math.round(naturalWidth*scale));canvas.height=Math.max(1,Math.round(naturalHeight*scale));redraw();}}
     }} style={{width:sideways?`${100/displayRatio}%`:'100%',transform:`translate(-50%, -50%) rotate(${rotation}deg)`}}/>
     <canvas ref={ink} aria-label="Žymėjimas pieštuku" style={{position:'absolute',top:'50%',left:'50%',width:sideways?`${100/displayRatio}%`:'100%',height:'auto',transform:`translate(-50%, -50%) rotate(${rotation}deg)`,pointerEvents:pen?'auto':'none',touchAction:'none',cursor:'crosshair'}} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e,false)} onLostPointerCapture={()=>{activePointer.current=null;}}/>
    </div>
   </div>
  </dialog>
 </>;
}
function Attachment({file,attach}:{file:Media;attach?:(file:File)=>void}){const src='/api/files/'+file.id;return <div className="saved-attachment">{file.mime.startsWith('image/')?attach?<StudentPhoto file={file} src={src} attach={attach}/>:<a href={src} target="_blank" rel="noreferrer"><img src={src} alt={file.name} loading="lazy"/></a>:file.mime.startsWith('audio/')?<audio controls src={src} preload="metadata"/>:<video controls src={src} preload="metadata" playsInline/>}<a className="attachment-name" href={src} target="_blank" rel="noreferrer">{file.name}<ArrowUpRight size={12}/></a></div>;}
function Thread({user,data,back,select,refresh}:{user:User;data:Detail;back:()=>void;select:(s:string)=>void;refresh:()=>void}){const [files,setFiles]=useState<File[]>([]),[body,setBody]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');function attachPhoto(photo:File){
 if(files.length>=5||files.filter(file=>!largeReplyVideo(file)).reduce((sum,file)=>sum+file.size,photo.size)>25*1024*1024)throw new Error('Atsakyme telpa iki 5 failų. Nuotraukų ir kitų ne vaizdo failų riba – 25 MB.');
 setFiles(current=>[...current,photo]);
 }const teacher=user.role==='teacher';const stagedVideos=useRef(new WeakMap<File,{task:string;student:string;id:string}>());const printRef=useRef<HTMLDivElement>(null);const [printing,setPrinting]=useState(false);async function printTask(){setPrinting(true);setError('');try{const images=Array.from(printRef.current?.querySelectorAll<HTMLImageElement>('img')||[]);await Promise.all(images.map(img=>img.decode()));
 for(const img of images.filter(img=>img.classList.contains('worksheet-image'))){
  // Lighten predominantly black monochrome screenshots for paper; keep originals untouched.
  try{const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const ctx=canvas.getContext('2d');if(!ctx)continue;ctx.drawImage(img,0,0,64,64);const pixels=ctx.getImageData(0,0,64,64).data;let dark=0,chroma=0,visible=0;
   for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]<128)continue;visible++;const r=pixels[i],g=pixels[i+1],b=pixels[i+2];if((r+g+b)/3<65)dark++;chroma+=Math.max(r,g,b)-Math.min(r,g,b);}
   img.classList.toggle('worksheet-dark',visible>0&&dark/visible>.6&&chroma/visible<30);
  }catch{/* A readable original remains available if image inspection is unsupported. */}
 }
 window.print();}catch{setError('Nepavyko įkelti visų nuotraukų spausdinimui. Pabandyk dar kartą.');}finally{setPrinting(false);}}useEffect(()=>{setFiles([]);setBody('');setError('');},[data.studentId,data.task.id]);async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');const f=new FormData();f.set('task',data.task.id);f.set('student',data.studentId);f.set('body',body);try{for(const file of files){if(teacher&&largeReplyVideo(file)){const task=data.task.id,student=data.studentId;let staged=stagedVideos.current.get(file);if(staged?.task!==task||staged.student!==student){staged={task,student,id:await uploadReplyVideo(file,task,student)};stagedVideos.current.set(file,staged);}f.append('video',staged.id);}else f.append('files',file);}await api('messages','POST',f);setFiles([]);setBody('');refresh();}catch(e:any){setError(e.message);}finally{setBusy(false);}}
return <div className="thread"><div className="task-printout" ref={printRef}>
 <div className="worksheet-header"><img className="worksheet-logo" src="/logo.webp" alt="Matematika be streso"/><div><strong>MATEMATIKOS UŽDUOTIS</strong><span>matematikabestreso.lt</span></div></div>
 <div className="worksheet-title"><span>SAVARANKIŠKAS DARBAS</span><h1>{data.task.title}</h1></div>
 <div className="worksheet-student"><span>Vardas, pavardė <i/></span><span>Data <i/></span></div>
 {data.task.body&&<p className="worksheet-instructions">{data.task.body}</p>}
 <div className="worksheet-images">{data.files.filter(f=>!f.message_id&&f.mime.startsWith('image/')).map(f=><figure key={f.id}><img className="worksheet-image" src={'/api/files/'+f.id} alt="Užduoties nuotrauka"/></figure>)}</div>
 <div className="worksheet-solution"><h2>Sprendimas</h2><div/><div/><div/><div/></div>
 <div className="worksheet-footer"><strong>Matematika be streso</strong><span>matematikabestreso.lt</span></div>
 </div><button className="back-link" onClick={back}><ArrowLeft size={15}/>{inquiry(data.task)?'Visi klausimai':'Visos užduotys'}</button><button className="button glass-button print-task-button" onClick={printTask} disabled={printing}><Printer size={19}/>{printing?'Ruošiama…':'Spausdinti užduotį'}</button><div className="thread-heading"><div><span className="eyebrow">{date(data.task.created)}</span><h2>{data.task.title}</h2></div>{teacher&&<label className="student-select">Mokinio atsakymai<select value={data.studentId} onChange={e=>select(e.target.value)}>{data.students.map(s=><option value={s.id} key={s.id}>{s.name}{s.replies?' · atsakė':''}</option>)}</select></label>}</div><div className="thread-layout"><section className="glass panel task-detail"><h3>{inquiry(data.task)?kindLabel(data.task):'Užduotis'}</h3>{data.task.body&&<p className="pre-wrap">{data.task.body}</p>}{data.files.filter(f=>!f.message_id).map(f=><Attachment file={f} key={f.id} attach={teacher&&inquiry(data.task)?attachPhoto:undefined}/>)}<div className="private-note"><LockKeyhole size={13}/>Sprendimus mato tik mokinys ir mokytojas.</div></section><section className="discussion"><div className="message-stream" aria-live="polite">{!data.messages.length&&<div className="message-empty"><FileText size={20}/><p>{inquiry(data.task)?(teacher?'Pridėk savo atsakymą.':'Atsakymą rasi čia.'):(teacher?'Mokinys dar nepateikė sprendimo. Gali parašyti jam pirmas.':'Sprendimą užrašyk ant popieriaus, nufotografuok ir atsiųsk čia.')}</p></div>}{data.messages.map(m=><article className={'message glass '+(m.author==='teacher'?'from-teacher':'')} key={m.id}><div className="message-meta"><strong>{m.author==='teacher'?'Mokytojas':teacher?data.students.find(s=>s.id===data.studentId)?.name:'Tu'}</strong><time>{date(m.created)} · {new Date(m.created).toLocaleTimeString('lt-LT',{hour:'2-digit',minute:'2-digit'})}</time></div>{m.author!=='teacher'&&m.body&&<p className="pre-wrap">{m.body}</p>}{data.files.filter(f=>f.message_id===m.id).map(f=><Attachment key={f.id} file={f} attach={teacher&&m.author==='student'?attachPhoto:undefined}/>)}{m.author==='teacher'&&m.body&&<p className="pre-wrap">{m.body}</p>}</article>)}</div><form className="glass panel reply-composer" onSubmit={submit}><h3>{teacher?'Atsakymas':'Tavo žinutė'}</h3><label className="sr-only" htmlFor="reply">Komentaras</label><textarea id="reply" value={body} onChange={e=>setBody(e.target.value)} maxLength={5000} rows={3} placeholder={teacher?'Paaiškink, padrąsink arba pridėk įrašą…':'Komentaras (nebūtina)'}/><FilePicker files={files} setFiles={setFiles} teacher={teacher}/>{teacher&&<Recorder add={f=>setFiles(prev=>[...prev,f].slice(0,5))}/>}<div className="reply-bottom"><span className="hint">{teacher?'Tekstas, nuotrauka, balso ar vaizdo įrašas.':'Galima pridėti kelias sprendimo nuotraukas.'}</span><button className="button primary" disabled={busy||(!body.trim()&&!files.length)}>{busy?<Loader2 className="spin" size={15}/>:<Send size={15}/>} Siųsti</button></div>{error&&<p className="error" role="alert">{error}</p>}</form></section></div></div>;
}
function Recorder({add}:{add:(f:File)=>void}){const [recording,setRecording]=useState<string|null>(null),[error,setError]=useState('');const recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null),preview=useRef<HTMLVideoElement>(null);function stop(){if(recorder.current?.state==='recording')recorder.current.stop();if(timer.current)clearTimeout(timer.current);}useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);if(recorder.current?.state==='recording'){recorder.current.onstop=null;recorder.current.stop();}stream.current?.getTracks().forEach(t=>t.stop());},[]);async function start(video:boolean){setError('');if(!navigator.mediaDevices||!window.MediaRecorder){setError('Ši naršyklė nepalaiko įrašymo. Įrašyk telefonu ir pridėk failą.');return;}try{const s=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{width:640,height:480}:false});stream.current=s;const mime=(video?['video/webm','video/mp4']:['audio/webm','audio/mp4']).find(t=>MediaRecorder.isTypeSupported(t));const r=new MediaRecorder(s,mime?{mimeType:mime}:undefined);recorder.current=r;const chunks:BlobPart[]=[];r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};r.onstop=()=>{s.getTracks().forEach(t=>t.stop());if(timer.current)clearTimeout(timer.current);const type=r.mimeType.split(';')[0],b=new Blob(chunks,{type});if(b.size>(video?200:25)*1024*1024)setError('Įrašas per didelis. Pabandyk trumpesnį.');else add(new File([b],`${video?'paaiskinimas':'balso-zinute'}-${Date.now()}.${type.includes('mp4')?'mp4':'webm'}`,{type}));setRecording(null);};r.start();setRecording(video?'video':'audio');timer.current=setTimeout(stop,video?60000:120000);if(video)setTimeout(()=>{if(preview.current){preview.current.srcObject=s;preview.current.play().catch(()=>{});}},50);}catch{stream.current?.getTracks().forEach(t=>t.stop());setError('Nepavyko įjungti kameros ar mikrofono. Patikrink leidimus arba pridėk jau įrašytą failą.');}}
return <div className="recorder">{recording?<><div className="recording"><span className="recording-dot"/>Įrašoma {recording==='video'?'iki 1 min.':'iki 2 min.'}<button type="button" className="button subtle" onClick={stop}><Square size={13} fill="currentColor"/>Baigti įrašą</button></div>{recording==='video'&&<video ref={preview} muted playsInline className="recording-preview"/>}</>:<div className="upload-actions"><button type="button" className="button subtle" onClick={()=>start(false)}><Mic size={16}/>Įrašyti balsą</button><button type="button" className="button subtle" onClick={()=>start(true)}><Video size={16}/>Įrašyti vaizdą</button></div>}{error&&<p className="error" role="alert">{error}</p>}</div>;
}
