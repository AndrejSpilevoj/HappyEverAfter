// Same editor for the teacher's private offline book and authenticated app.
(async function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const root = byId('draft-app');
  const grade = document.currentScript?.dataset.grade === '8' ? 8 : 7;
  const embedded = byId('grade' + grade + '-pack');
  const offline = Boolean(embedded);
  const base = '/api/grade' + grade + '-drafts';
  const max = 65536;
  const heading = '<script id="grade' + grade + '-pack" type="application/json">';
  const end = '<' + '/script>';
  const safeJSON = value => JSON.stringify(value).replace(/</g, '\\u003c');
  const fold = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  const validText = s => typeof s === 'string' && s.length <= max && !s.includes('\0');
  const validEntry = d => d && validText(d.text) && validText(d.reference) && validText(d.example)
    && typeof d.source === 'string' && d.source.trim() && d.source.length <= 240
    && Array.isArray(d.images) && d.images.length <= 4 && d.images.every(p =>
      typeof p === 'string' && p.length < 1400000 && p.startsWith('data:image/jpeg;base64,/9j/'));
  const storage = {
    read(key) { try { return localStorage.getItem(key); } catch { return null; } },
    write(key, s) { try { localStorage.setItem(key, s); return true; } catch { return false; } },
  };
  async function api(path, body) {
    const response = await fetch(base + path, {cache:'no-store', credentials:'same-origin',
      ...(body === undefined ? {} : {method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)})});
    if (response.status === 404 && body?.revision === 0) throw Object.assign(new Error('Pamoka nepasiekiama.'), {conflict:true});
    if (response.status === 409) throw Object.assign(new Error('Juodraštis arba pamokos būsena pasikeitė. Nukopijuokite pataisas prieš atnaujindami puslapį.'), {conflict:true});
    if (!response.ok) throw new Error(response.status === 403 ? 'Prisijunkite kaip mokytojas.' :
      'Juodraštis nepasiekiamas. Patikrinkite ryšį ir pamokos būseną.');
    return response.json();
  }
  const shortSymbols = {
    2:'² ³ ⁿ ⁻¹ 10ⁿ · ÷ − √ ∛', 3:'% € · ÷ − ≈ ² ⁿ', 4:'< > ≤ ≥ ≠ − ∈ ∉ ∅ ∞',
    5:'· ÷ ≈ ≠ − ² ∝ →', 6:'∠ ° ∥ ⟂ ∈ ∉ ∩ ≠', 7:'△ ∠ ° ∥ ⟂ ≠ ≅ ²',
    8:'² cm² m² ½ · △ ⟂ ∥', 9:'π ° ≈ ² cm² · ∠ ⌀', 10:'² ³ cm² cm³ ⅓ ⟂ ∥ ·',
    11:'π ² ³ ⅓ cm² cm³ · ≈', 12:'% ° ≈ ≤ ≥ · ∈ ÷'
  };
  const moreSymbols = '√ ∛ ² ³ ⁿ ᵐ ᵗ ⌣ ₘ ₙ ₜ ⁰ ¹ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁽ ⁾ ₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ ½ ⅓ ¼ ⅔ ¾ · × ÷ − ± ≈ ≠ = < > ≤ ≥ ∞ ∈ ∉ ∩ ∪ ∅ ℕ ℤ ℚ ℝ ⇒ ⇔ → ∥ ⟂ △ ∠ ° π α β γ Δ'.split(' ');
  const button = (label, action, title = label) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.title = title; b.onclick = action; return b;
  };
  try {
    const pack = offline ? JSON.parse(embedded.textContent) : await api('');
    const list = pack.index;
    if (!Array.isArray(list) || !list.length) throw new Error('Nėra nepaskelbtų pamokų.');
    const key = slug => 'mbs' + grade + ':' + pack.edition + ':' + slug;
    const edits = new Map();
    const volatile = new Set();
    if (offline) {
      for (const {slug} of list) {
        try {
          const saved = JSON.parse(storage.read(key(slug)));
          if (saved && validText(saved.text) && validText(saved.example)) edits.set(slug, {text:saved.text, example:saved.example});
        } catch { /* The untouched source in the package is always available. */ }
      }
    }
    const start = offline ? storage.read(key('@last')) || pack.last : location.pathname.split('/')[3];
    let current, doc, mode = 'text', busy = false, dirty = false, large = false;
    let shown = list;
    const offlineLogo = byId('offline-logo');
    root.innerHTML = '<header><img id="brand" alt="Matematika be streso"><div id="brandTitle">' + grade + ' klasė <span>·</span> Juodraščiai</div>' +
      '<div class="grow"></div><button id="contents">Pamokos</button>' +
      (offline ? '<button class="primary" id="export">Atsisiųsti kopiją</button>' :
        '<a href="/pamokos#' + grade + '-klase">Katalogas</a><button id="choose">Importuoti</button><input id="file" type="file" accept=".html,text/html" hidden>') +
      '</header><div id="notice" role="status" hidden></div>' +
      '<main><nav id="menu" aria-label="Nepaskelbtos pamokos"><div class="search"><input id="find" aria-label="Ieškoti pamokos" type="search" placeholder="Ieškoti pamokos"><div id="count"></div></div><div id="rows"></div></nav>' +
      '<section class="lesson"><div class="line"><strong id="topic"></strong><span class="tag">Tik mokytojui</span>' +
      '<div class="grow"></div><button id="prev" aria-label="Ankstesnė pamoka">←</button><button id="next" aria-label="Kita pamoka">→</button></div>' +
      '<h1 id="name"></h1><div id="missing" hidden></div><div id="workspace">' +
      '<div id="correction" hidden></div><div class="controls"><div class="switch"><button id="theory">Paaiškinimas</button><button id="practice">Užduoties pavyzdys</button></div>' +
      '<div class="grow"></div><button id="toggle">Slėpti šaltinį</button>' +
      (offline ? '' : '<a id="quiz" target="_blank" rel="noopener">Testo užduotys ↗</a>') +
      '</div><div id="panes"><article><div id="tools" aria-label="Matematiniai ženklai"></div><div id="extra" hidden></div>' +
      '<textarea id="writing" spellcheck="true" maxlength="65536" aria-label="Redaguojamas tekstas"></textarea>' +
      '<footer><span id="status" role="status"></span><div class="grow"></div><button id="copy">Kopijuoti</button>' +
      (offline ? '' : '<button id="save" class="primary">Išsaugoti</button>') +
      '</footer></article><aside id="source"><div class="refHead"><div id="ref"></div><div id="refButtons"></div></div><div id="original"></div></aside></div>' +
      '<p id="note"></p></div></section></main>';
    byId('brand').src = offline ? offlineLogo.textContent : '/logo.webp';
    const writing = byId('writing');
    const status = s => { byId('status').textContent = s; };
    const notice = (s = '') => { byId('notice').textContent = s; byId('notice').hidden = !s; };
    function lock(value) {
      busy = value; writing.readOnly = value;
      for (const name of ['save','choose','prev','next','theory','practice','export']) {
        if (byId(name)) byId(name).disabled = value;
      }
      if (!value) {
        byId('prev').disabled = shown.indexOf(current) <= 0;
        byId('next').disabled = !shown.includes(current) || shown.indexOf(current) === shown.length-1;
        if (!offline) byId('save').disabled = !dirty;
      }
    }
    function renderMenu() {
      const q = fold(byId('find').value.trim());
      shown = list.filter(l => fold(l.id + ' ' + l.title + ' ' + l.topic).includes(q));
      byId('count').textContent = q ? 'Rasta pamokų · ' + shown.length : 'Nepaskelbtos pamokos · ' + list.length;
      const rows = byId('rows');
      rows.replaceChildren();
      let previous;
      for (const row of shown) {
        if (previous !== row.topic) {
          const title = document.createElement('h2');
          title.textContent = row.topic; rows.append(title); previous = row.topic;
        }
        const item = button(row.title, () => openLesson(row), row.title);
        const n = document.createElement('span'); n.textContent = row.id;
        item.prepend(n);
        if (row === current) item.setAttribute('aria-current','page');
        rows.append(item);
      }
      if (!busy) lock(false);
    }
    function record() {
      doc[mode] = writing.value;
      dirty = true;
      if (offline) {
        const value = {text:doc.text, example:doc.example};
        edits.set(current.slug, value);
        if (storage.write(key(current.slug), JSON.stringify(value))) {
          volatile.delete(current.slug); status('Išsaugota naršyklėje');
        } else {
          volatile.add(current.slug); status('Atsisiųskite kopiją prieš užverdami langą.');
        }
      } else {
        byId('save').disabled = false; status('Neišsaugoti pakeitimai');
      }
    }
    function insert(symbol) {
      if (busy || !doc) return;
      const {selectionStart:a,selectionEnd:b} = writing;
      const selected = writing.value.slice(a,b);
      let chunk = symbol, left = 0, right = 0;
      if (symbol === '√' || symbol === '∛') {
        chunk = symbol + '(' + selected + ')'; left = right = 1;
      } else if (symbol === 'a/b') {
        chunk = '(' + (selected || 'a') + ')/' + '(b)';
        left = selected ? 2 : 6; right = left - 1;
      } else if (symbol === 'xⁿ' || symbol === 'xₙ') {
        const chars = symbol === 'xⁿ' ? '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁽⁾' : '₀₁₂₃₄₅₆₇₈₉₊₋₋₍₎';
        chunk = Array.from(selected || '2', ch => chars['0123456789+-−()'.indexOf(ch)] || ch).join('');
        if (!selected) left = 1;
      }
      if (writing.value.length - (b-a) + chunk.length > max) return status('Tekstas per ilgas.');
      writing.focus();
      writing.setRangeText(chunk,a,b,'end');
      writing.setSelectionRange(a + chunk.length - left, a + chunk.length - right);
      record();
    }
    function symbols() {
      const tools = byId('tools'), extra = byId('extra');
      const tip = {'√':'Kvadratinė šaknis','∛':'Kubinė šaknis','xⁿ':'Pažymėtus skaitmenis kelti į viršų',
        'xₙ':'Pažymėtus skaitmenis nuleisti žemyn','a/b':'Trupmena'};
      function symbolButton(s) {
        const b = button(s, () => insert(s), tip[s] || s);
        b.onmousedown = e => e.preventDefault(); return b;
      }
      const chapter = shortSymbols[current.id.split('.')[0]].split(' ');
      const inLesson = moreSymbols.filter(s => !chapter.includes(s) && (doc.reference + doc.example).includes(s));
      const main = new Set([...inLesson.slice(0,3),...chapter,'√','a/b','xⁿ','xₙ']);
      const more = button('Daugiau', () => {
        extra.hidden = !extra.hidden; more.setAttribute('aria-expanded',String(!extra.hidden));
        more.textContent = extra.hidden ? 'Daugiau' : 'Mažiau';
      });
      more.setAttribute('aria-expanded','false');
      tools.replaceChildren(...Array.from(main, symbolButton), more);
      extra.hidden = true;
      extra.replaceChildren(...moreSymbols.filter(s => !main.has(s)).map(symbolButton));
    }
    function setMode(next) {
      if (!doc) return;
      mode = next;
      byId('correction').hidden = !(current.id === '2.8' && mode === 'text');
      byId('correction').textContent = 'Pastaba mokytojui. Patikslinkite vadovėlio teiginį apie skaičiaus eilę. Kai 1 ≤ x < 10, eilė lygi nuliui. Pavyzdžiui, 5 = 5 · 10⁰.';
      writing.value = doc[mode]; writing.scrollTop = 0;
      byId('theory').setAttribute('aria-pressed',String(mode === 'text'));
      byId('practice').setAttribute('aria-pressed',String(mode === 'example'));
      byId('note').textContent = mode === 'example'
        ? 'Šią užduotį galite keisti. Ji nepriklauso testo užduočių bankui.'
        : offline ? 'Pataisos saugomos šioje naršyklėje. Norėdami jas perkelti, atsisiųskite visų pamokų kopiją.'
        : 'Išsaugotas juodraštis lieka privatus. Testo užduotys nesikeičia.';
    }
    function reference() {
      const container = byId('original');
      const pages = offline ? doc.images.length : doc.pages;
      const originalPage = grade === 8 || Number(current.id.split('.')[0]) >= 7;
      byId('ref').textContent = doc.source;
      const tabs = byId('refButtons');
      tabs.replaceChildren();
      let image;
      const zoom = button('Didinti', () => {
        large = !large; image.classList.toggle('zoom',large); zoom.textContent = large ? 'Mažinti' : 'Didinti';
      });
      function show(index) {
        for (const b of tabs.children) if (b !== zoom) b.setAttribute('aria-pressed',String(b.dataset.index === String(index)));
        container.replaceChildren(); container.scrollTop = container.scrollLeft = 0;
        large = false; zoom.textContent = 'Didinti'; zoom.hidden = index === -1;
        if (index >= 0) {
          image = document.createElement('img');
          image.alt = (originalPage ? 'Vadovėlio puslapis ' : 'Pamokos schema ') + (index + 1);
          image.src = offline ? doc.images[index] : base + '/' + current.slug + '/page/' + index;
          image.onclick = () => zoom.click();
          container.append(image);
        } else {
          const ref = document.createElement('div'); ref.className = 'reference'; ref.textContent = doc.reference;
          container.append(ref);
        }
      }
      for (let n=-1;n<pages;n++) {
        const first = Number(doc.source.match(grade === 8 ? /p\. (\d+)/ : /PDF (\d+)/)?.[1]) || 1;
        const label = n === -1 ? 'Pradinis tekstas' : originalPage ? 'Psl. ' + (first+n) : 'Schema';
        const b = button(label, () => show(n)); b.dataset.index = String(n); tabs.append(b);
      }
      if (pages) tabs.append(zoom);
      show(pages ? 0 : -1);
    }
    function clearDraft() {
      doc = null; writing.value = ''; byId('original').replaceChildren(); byId('ref').textContent = '';
      byId('workspace').hidden = true; byId('missing').hidden = false; byId('missing').textContent = 'Įkeliama…';
    }
    async function openLesson(row) {
      if (busy || !row) return;
      if (dirty && !offline && !(await save())) return;
      lock(true); clearDraft(); current = row;
      byId('topic').textContent = row.id + '  ·  ' + row.topic;
      byId('name').textContent = row.title;
      if (matchMedia('(max-width: 900px)').matches) menu(false);
      renderMenu();
      byId('rows').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
      try {
        if (offline) {
          const item = pack.lessons[row.slug];
          if (!validEntry(item)) throw new Error('Netinkamas pamokos įrašas.');
          doc = {...item, ...edits.get(row.slug)};
          storage.write(key('@last'),row.slug);
        } else {
          doc = (await api('/' + row.slug)).draft;
          byId('quiz').href = '/pamokos/' + row.slug + '#uzduociu-bankas';
          history.replaceState(null, '', base + '/' + row.slug + '/editor');
        }
        dirty = false;
        if (!doc) {
          byId('missing').textContent = 'Šios pamokos juodraščio dar nėra. Spauskite „Importuoti“ ir pasirinkite ' + grade + ' klasės juodraščių HTML failą.';
          return;
        }
        byId('missing').hidden = true; byId('workspace').hidden = false;
        symbols(); setMode('text'); reference();
        status(offline ? (volatile.has(row.slug) ? 'Atsisiųskite kopiją.' : edits.has(row.slug) ? 'Išsaugota naršyklėje' : 'Privatus juodraštis') : 'Išsaugota · ' + doc.revision + ' versija');
      } catch (e) { byId('missing').textContent = e.message; }
      finally { lock(false); }
    }
    async function save() {
      if (offline || !dirty || !doc) return true;
      if (busy) return false;
      lock(true);
      try {
        const result = await api('/' + current.slug, {text:doc.text,example:doc.example,revision:doc.revision});
        doc.revision = result.revision; dirty = false; status('Išsaugota · ' + result.revision + ' versija'); return true;
      } catch (e) { status(e.message); return false; }
      finally { lock(false); }
    }
    function menu(show) {
      byId('menu').hidden = !show; byId('contents').setAttribute('aria-expanded',String(show));
    }
    function download() {
      const lessons = Object.fromEntries(list.map(({slug}) => [slug, {...pack.lessons[slug],...edits.get(slug)}]));
      const data = {...pack,lessons,last:current.slug,edition:Date.now().toString(36)};
      const html = ['<!doctype html><html lang="lt">',document.head.outerHTML,'<body><div id="draft-app"></div>',
        offlineLogo.outerHTML,heading,safeJSON(data),end,byId('draft-code').outerHTML,'</body></html>'];
      const url = URL.createObjectURL(new Blob(html,{type:'text/html;charset=utf-8'}));
      const link = document.createElement('a'); link.href = url; link.download = 'Matematika-' + grade + '-juodrasciai-' + data.edition + '.html';
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      notice('Paruošta visų pamokų kopija. Prieš užverdami langą patikrinkite atsisiųstą failą.');
    }
    async function importFile(file) {
      if (!file || busy || !(await save())) return;
      lock(true);
      let done = 0, skipped = 0;
      try {
        if (file.size > 90 * 1024 * 1024) throw new Error('Failas per didelis.');
        const contents = await file.text();
        const pos = contents.indexOf(heading), stop = contents.indexOf(end,pos + heading.length);
        if (pos < 0 || stop < 0) throw new Error('Pasirinkite ' + grade + ' klasės juodraščių HTML failą.');
        // Never load the selected document in a browser or execute any of its code.
        const data = JSON.parse(contents.slice(pos+heading.length,stop));
        if (data.version !== 1 || !data.lessons) throw new Error('Netinkama failo versija.');
        const pending = list.filter(l => Object.hasOwn(data.lessons,l.slug));
        if (!pending.length || pending.some(l => !validEntry(data.lessons[l.slug]) || data.lessons[l.slug].id !== l.id))
          throw new Error('Netinkami pamokų duomenys.');
        if (!confirm('Importuoti tik trūkstamus juodraščius? Patikrinsime ' + pending.length + ' pamokas. Esami juodraščiai, testai ir paskelbtos pamokos nesikeis.')) return;
        for (const l of pending) {
          const {text,reference,example,source,images} = data.lessons[l.slug];
          notice('Tikrinama ' + (done+skipped+1) + ' iš ' + pending.length + ' · ' + l.title);
          try { await api('/' + l.slug, {text,reference,example,source,images,revision:0}); done++; }
          catch (e) { if (!e.conflict) throw e; skipped++; }
        }
        notice('Sukurta juodraščių · ' + done + '. Praleista · ' + skipped + '.');
      } catch (e) { notice('Importas sustabdytas. Sukurta · ' + done + '. ' + e.message); }
      finally { lock(false); byId('file').value = ''; if (done || skipped) await openLesson(current); }
    }
    byId('find').oninput = renderMenu;
    byId('contents').onclick = () => menu(byId('menu').hidden);
    byId('prev').onclick = () => openLesson(shown[shown.indexOf(current)-1]);
    byId('next').onclick = () => openLesson(shown[shown.indexOf(current)+1]);
    byId('theory').onclick = () => setMode('text');
    byId('practice').onclick = () => setMode('example');
    byId('toggle').onclick = () => {
      byId('source').hidden = !byId('source').hidden;
      byId('toggle').textContent = byId('source').hidden ? 'Rodyti šaltinį' : 'Slėpti šaltinį';
    };
    byId('copy').onclick = async () => {
      try { await navigator.clipboard.writeText(writing.value); status('Nukopijuota'); }
      catch { writing.focus(); writing.select(); status('Paspauskite ⌘C arba Ctrl+C.'); }
    };
    writing.oninput = record;
    window.addEventListener('beforeunload', e => {
      if (offline ? volatile.size : dirty || busy) { e.preventDefault(); e.returnValue = true; }
    });
    if (offline) byId('export').onclick = download;
    else {
      byId('save').onclick = save;
      byId('choose').onclick = () => byId('file').click();
      byId('file').onchange = e => importFile(e.target.files[0]);
    }
    window.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!busy) { if (offline) download(); else save(); } }
    });
    menu(!matchMedia('(max-width: 900px)').matches);
    const first = list.find(l => l.slug === start);
    if (!first && !offline) throw new Error('Pamoka nepasiekiama.');
    await openLesson(first || list[0]);
  } catch (e) { root.textContent = 'Nepavyko atverti juodraščių. ' + e.message; }
})();
