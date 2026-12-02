const measurementId = 'G-J6SBMD5WC6';
const preferenceKey = 'math_google_analytics_consent';
const disableKey = 'ga-disable-' + measurementId;

function start() {
  if (location.origin !== 'https://matematikabestreso.lt') return;
  if (location.search || location.hash) return;

  const panel = document.createElement('aside');
  panel.className = 'page-analytics';
  panel.setAttribute('aria-label', 'Google Analytics');
  const controls = document.querySelector('.page-analytics-controls') || document.body;
  controls.append(panel);

  let tag;
  function enable() {
    window[disableKey] = false;
    if (tag) return;

    window.dataLayer ||= [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'granted',
      ad_personalization: 'denied',
    });
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    gtag('js', new Date());
    gtag('config', measurementId, {
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
    });
    tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function button(label, action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.addEventListener('click', action);
    return control;
  }

  function sync() {
    const choice = localStorage.getItem(preferenceKey);
    window[disableKey] = choice !== 'allowed';
    if (choice === 'allowed') enable();
    render(!choice);
  }

  function save(choice) {
    localStorage.setItem(preferenceKey, choice);
    sync();
  }

  function render(edit) {
    panel.replaceChildren();
    panel.classList.toggle('is-collapsed', !edit);
    if (!edit) {
      panel.append(button(controls.classList.contains('locked-analytics-controls') ? 'Google Analytics' : 'Google Analytics pasirinkimas', () => render(true)));
      return;
    }
    const info = document.createElement('p');
    info.textContent = 'Ar leidi „Google Analytics“ naudoti slapukus lankomumo statistikai? Suvestinėse gali būti rodoma lankytojų nuo 18 metų amžiaus grupė ir lytis. ';
    const privacy = document.createElement('a');
    privacy.href = '/privacy';
    privacy.textContent = 'Privatumas';
    info.append(privacy);
    panel.append(info, button('Leisti Google Analytics', () => save('allowed')),
      button('Neleisti Google Analytics', () => save('denied')));
  }

  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  sync();
}

try { start(); } catch { /* Analytics must not interrupt a lesson. */ }
