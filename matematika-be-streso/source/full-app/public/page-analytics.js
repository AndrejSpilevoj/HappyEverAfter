const tracker = document.querySelector('script[data-page][src="/page-analytics.js"]');
const page = tracker.dataset.page;
const consentKey = 'math_stats_consent';
const visitorKey = 'math_stats_visitor';
const sessionKey = 'math_stats_session';
const panel = document.createElement('aside');
panel.setAttribute('aria-label', 'Lankomumo statistika');
panel.className = 'page-analytics';
const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = '/page-analytics.css';
document.head.append(style);
const controls = document.querySelector('.page-analytics-controls') || document.body;
controls.append(panel);

async function send(payload) {
  const response = await fetch('/api/visitor-stats', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  });
  if (!response.ok) throw new Error('Statistika nepasiekiama.');
}

async function visit() {
  try {
    if (document.visibilityState !== 'visible' || localStorage.getItem(consentKey) !== 'allowed') return;
    const visitor = localStorage.getItem(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, visitor);
    let session;
    try { session = JSON.parse(localStorage.getItem(sessionKey)); } catch {}
    const now = Date.now();
    if (!session?.id || now - session.last > 30 * 60_000) session = { id: crypto.randomUUID() };
    session.last = now;
    localStorage.setItem(sessionKey, JSON.stringify(session));
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    await send({ visitor, session: session.id, page, referrer });
  } catch { /* Analytics must not interrupt a lesson. */ }
}

function button(label, action) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.addEventListener('click', action);
  return control;
}

function render(preferences = false) {
  panel.replaceChildren();
  const choice = localStorage.getItem(consentKey);
  const collapsed = !preferences && (choice === 'allowed' || choice === 'denied');
  panel.classList.toggle('is-collapsed', collapsed);
  if (collapsed) {
    panel.append(button(controls.classList.contains('locked-analytics-controls') ? 'Statistika' : 'Statistikos pasirinkimas', () => render(true)));
    return;
  }
  const info = document.createElement('p');
  info.textContent = 'Ar leidi rinkti lankomumo statistiką? Ji padeda suprasti, kurias pamokas lankytojai atveria. ';
  const privacy = document.createElement('a');
  privacy.href = '/privacy';
  privacy.textContent = 'Privatumas';
  info.append(privacy);
  const allow = button('Leisti statistiką', () => {
    localStorage.setItem(consentKey, 'allowed');
    render();
    void visit();
  });
  const deny = button('Neleisti', async () => {
    allow.disabled = deny.disabled = true;
    localStorage.setItem(consentKey, 'denied');
    try {
      const visitor = localStorage.getItem(visitorKey);
      if (visitor) await send({ visitor, exclude: true });
      localStorage.removeItem(visitorKey);
      localStorage.removeItem(sessionKey);
      render();
    } catch {
      info.textContent = 'Ankstesnių įrašų pašalinti nepavyko. Paspausk „Neleisti“, kad bandytum dar kartą.';
      allow.disabled = deny.disabled = false;
    }
  });
  panel.append(info, allow, deny);
}

try {
  render();
  void visit();
  let lastActivity = Date.now();
  function activity() {
    if (Date.now() - lastActivity < 120_000) return;
    lastActivity = Date.now();
    void visit();
  }
  document.addEventListener('pointerdown', activity);
  document.addEventListener('visibilitychange', () => void visit());
  window.addEventListener('pageshow', event => { if (event.persisted) void visit(); });
  window.addEventListener('storage', event => { if (event.key === consentKey) render(); });
} catch { panel.remove(); }
