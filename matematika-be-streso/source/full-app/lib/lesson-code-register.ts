import { teacherLessonCodes } from './teacher-lesson-codes';
import { codeHash, ensureAccessCodes } from './access-codes';
import { ensureLessonPublication, lessonByPath } from './lesson-publication';

const escape = (value:string) => value.replace(/[&<>"']/g, ch =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]!);
const date = new Intl.DateTimeFormat('lt-LT', {
  dateStyle:'medium', timeStyle:'short', timeZone:'Europe/Vilnius',
});

export async function renderLessonCodeRegister(db:D1Database, url:URL, tester:{code:string;expires:number}|null) {
  await Promise.all([ensureAccessCodes(db), ensureLessonPublication(db)]);
  const position = url.searchParams.get('page') ?? '1';
  const page = /^[1-9]\d{0,5}$/.test(position) ? Number(position) : 1;
  const {results} = await db.prepare(
    "SELECT c.hash,c.recipient,c.paths,c.expires,n.body,n.created AS created,c.id AS id FROM lesson_access_codes c "+
    "JOIN lesson_orders o ON o.id=c.order_id "+
    "LEFT JOIN notifications n ON n.id='lesson-codes-'||o.id "+
    "WHERE substr(o.session_id,1,8)='cs_live_' "+
    "UNION ALL SELECT o.code_hash,n.recipient,p.paths,o.expires_at,n.body,n.created,o.id "+
    "FROM lesson_orders o JOIN notifications n ON n.id='lesson-'||o.id "+
    "LEFT JOIN lesson_order_publication p ON p.order_id=o.id "+
    "WHERE o.kind<>'codes' AND o.code_hash IS NOT NULL AND substr(o.session_id,1,8)='cs_live_' "+
    "ORDER BY created DESC,id LIMIT 51 OFFSET ?"
  ).bind((page-1)*50).all<{hash:string;recipient:string;paths:string|null;expires:number|null;body:string|null}>();
  const byBody = new Map<string,Promise<Map<string,string>>>();
  const rows = await Promise.all(results.slice(0,50).map(async row => {
    const body = row.body ?? '';
    if (!byBody.has(body)) byBody.set(body, Promise.all(
      (body.match(/\b[A-F0-9]{32}\b/g) ?? []).map(async code => [await codeHash(code),code] as const)
    ).then(items => new Map(items)));
    const code = (await byBody.get(body))?.get(row.hash);
    const lessons = (JSON.parse(row.paths ?? '[]') as string[]).map(path => lessonByPath.get(path)?.title ?? path);
    return '<tr><td>'+escape(row.recipient)+'</td><td>'+(code ? '<code>'+escape(code)+'</code>' : 'Kodas neišliko')+
      '</td><td>'+escape(lessons.join(', ') || 'Dar neaktyvuota')+'</td><td>'+
      (row.expires === null ? '—' : date.format(row.expires))+'</td></tr>';
  }));
  const testerLine = tester
    ? '<p><code>'+escape(tester.code)+'</code></p><p>Galioja iki '+date.format(tester.expires)+' (Vilniaus laiku).</p>'
    : '';
  const temporaryRows = (await teacherLessonCodes(db)).map(({code,expires,activated}) => '<tr><td><code>'+escape(code)+
    '</code></td><td>'+(expires!==null && expires<=Date.now()?'Pasibaigęs':activated?'Aktyvuotas':'Neaktyvuotas')+
    '</td><td>'+(expires===null?'—':date.format(expires))+'</td></tr>');
  const temporary = '<section class="card" style="overflow-x:auto"><h2>Laikinas mokytojo kodas</h2>'+
    '<p>Kodas atrakina visas paskelbtas pamokas ir testus. Kiekvienam mokiniui sukurkite atskirą kodą.</p>'+
    '<p>72 val. kodas galioja nuo pirmo panaudojimo. 5 dienų kodas galioja nuo sukūrimo.</p>'+
    '<form method="post" action="/api/lesson-code-register">'+
    '<button class="action secondary" type="submit" name="duration" value="72h">Sukurti 72 val. kodą</button> '+
    '<button class="action secondary" type="submit" name="duration" value="5d">Sukurti 5 dienų kodą</button></form>'+
    (temporaryRows.length ? '<table><thead><tr><th>Kodas</th><th>Būsena</th><th>Galioja iki</th></tr></thead>'+
      '<tbody>'+temporaryRows.join('')+'</tbody></table>' : '')+'</section>';
  const list = rows.length ? '<table><thead><tr><th>Pirkėjo el. paštas</th><th>Kodas</th><th>Aktyvuotos pamokos</th>'+
    '<th>Galioja iki</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>' : '<p>Šiame puslapyje pirkimų nėra.</p>';
  const pagination = (page>1?'<a class="action secondary" href="?page='+(page-1)+'">Ankstesnis</a> ':'')+
    (results.length>50?'<a class="action secondary" href="?page='+(page+1)+'">Kitas</a>':'');
  return new Response('<!doctype html><html lang="lt"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Prieigos kodai · Matematika be streso</title>'+
    '<link rel="stylesheet" href="/pamoku-katalogas.css"><main class="code-register"><p><a href="/?area=teacher">← Mokytojo erdvė</a></p>'+
    '<h1>Prieigos kodai</h1>'+temporary+
    (tester ? '<section class="card"><h2>Bandomasis kodas</h2>'+testerLine+'</section>' : '')+
    '<section class="card" style="overflow-x:auto"><h2>Įsigyti kodai</h2>'+list+'</section><p>'+pagination+'</p></main></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store',
      'X-Content-Type-Options':'nosniff','Content-Security-Policy':"frame-ancestors 'none'"}});
}
