const fields = [
  ['expression', 'Užduotis arba matematinis reiškinys', 500],
  ['answer', 'Teisingas atsakymas', 32],
  ['hint', 'Patarimas', 1000],
  ['solution', 'Sprendimas ir paaiškinimas', 1500],
];

export function mountQuestionBank(lesson) {
  const start = document.getElementById('start');
  if (!start) return;
  const endpoint = '/api/lesson-question-bank/' + encodeURIComponent(lesson);
  const panel = document.createElement('section');
  panel.className = 'lesson-question-bank';
  panel.id = 'uzduociu-bankas';
  panel.innerHTML = `<h2>Užduočių bankas</h2>
    <p data-count></p>
    <div class="bank-actions">
      <button type="button" data-add>Pridėti užduotį</button>
      <button type="button" data-preview>Testo peržiūra</button>
    </div>
    <p role="status"></p>
    <div data-editor></div>
    <details><summary>Visos užduotys</summary><ol></ol></details>`;
  start.before(panel);
  const count = panel.querySelector('[data-count]');
  const status = panel.querySelector('[role=status]');
  const editor = panel.querySelector('[data-editor]');
  const list = panel.querySelector('ol');
  const add = panel.querySelector('[data-add]');
  const preview = panel.querySelector('[data-preview]');
  let bank, busy = false;

  function button(label, action) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    control.onclick = action;
    return control;
  }

  function setBusy(value) {
    busy = value;
    for (const control of panel.querySelectorAll('button')) control.disabled = value;
    add.disabled = value || !bank;
    preview.disabled = value || !bank || bank.questions.filter(question => question.enabled).length < bank.testSize;
  }

  async function request(method, id, fields) {
    const response = await fetch(endpoint + (id ? '/' + encodeURIComponent(id) : ''), {
      method,
      cache: 'no-store',
      headers: {'Content-Type': 'application/json'},
      body: method === 'GET' ? undefined : JSON.stringify({revision: bank.revision, ...fields}),
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error), {status: response.status});
    return data;
  }

  function render() {
    const enabled = bank.questions.filter(question => question.enabled).length;
    const shortage = Math.max(0, bank.testSize - enabled);
    count.textContent = `Įjungta ${enabled} iš ${bank.questions.length}. Testui reikia ${bank.testSize} užduočių.`;
    if (shortage) count.append(` Trūksta įjungtų užduočių (${shortage}).`);
    count.classList.toggle('bank-shortage', shortage > 0);
    list.replaceChildren(...[...bank.questions].sort((a, b) => a.difficulty - b.difficulty).map(question => {
      const row = document.createElement('li');
      const heading = document.createElement('h3');
      heading.textContent = question.expression;
      const meta = document.createElement('p');
      meta.textContent = `Sudėtingumas ${question.difficulty}/10 · ${question.enabled ? 'Įjungta' : 'Išjungta'}`;
      row.append(heading, meta);
      for (const [key, label] of fields.slice(1)) {
        const line = document.createElement('p');
        const title = document.createElement('strong');
        title.textContent = label + ' ';
        line.append(title, question[key]);
        row.append(line);
      }
      const actions = document.createElement('div');
      actions.className = 'bank-actions';
      actions.append(
        button('Redaguoti', () => openEditor(question)),
        button(question.enabled ? 'Išjungti' : 'Įjungti', () =>
          save('PATCH', question.id, {enabled: !question.enabled}, 'Būsena išsaugota.')),
        button('Ištrinti', () => {
          if (window.confirm('Visam laikui ištrinti šią užduotį?\n\n' + question.expression)) {
            save('DELETE', question.id, {}, 'Užduotis ištrinta.');
          }
        }),
      );
      row.append(actions);
      return row;
    }));
  }

  async function load() {
    setBusy(true);
    status.textContent = 'Įkeliamas užduočių bankas…';
    try {
      bank = await request('GET');
      editor.replaceChildren();
      render();
      status.textContent = '';
    } catch {
      status.textContent = 'Nepavyko įkelti užduočių banko. ';
      status.append(button('Bandyti dar kartą', load));
    } finally {
      setBusy(false);
    }
  }

  async function save(method, id, fields, message) {
    if (busy) return;
    setBusy(true);
    status.textContent = 'Išsaugoma…';
    try {
      bank = await request(method, id, fields);
      editor.replaceChildren();
      render();
      status.textContent = message;
      status.tabIndex = -1;
      status.focus();
    } catch (error) {
      status.textContent = error.status ? error.message : 'Nepavyko išsaugoti. Pabandykite dar kartą.';
      if (error.status === 409) {
        status.append(' ', button('Įkelti naujausią banką', load));
      }
    } finally {
      setBusy(false);
    }
  }

  function openEditor(question) {
    const form = document.createElement('form');
    const heading = document.createElement('h3');
    heading.textContent = question ? 'Redaguoti užduotį' : 'Nauja užduotis';
    form.append(heading);
    const note = document.createElement('p');
    const guidance = {
      'kvadratine-saknis': 'Naudokite √9 = □, √□ = 3 arba „Kvadrato plotas 9 cm². Koks jo perimetras centimetrais?“ formato užduotis. Didžiausias kvadratas – 225.',
      'kubine-saknis': 'Naudokite ∛27 = □, ∛(−27) = □, ∛(1/27) = □ arba užduotis apie kubo briaunos ilgį ir paviršiaus plotą. Rinkitės žinomus kubus nuo −125 iki 125.',
      'saknys': 'Įrašykite sveikąjį atsakymą. Užduotis turi būti išsprendžiama be skaičiuotuvo.',
    };
    note.textContent = guidance[lesson] || 'Užduotis turi būti išsprendžiama be skaičiuotuvo.';
    form.append(note);
    for (const [key, label, limit] of fields) {
      const field = document.createElement('label');
      const input = document.createElement(key === 'answer' ? 'input' : 'textarea');
      input.name = key;
      input.maxLength = limit;
      input.required = true;
      input.value = question?.[key] ?? '';
      field.append(label, input);
      form.append(field);
    }
    const difficulty = document.createElement('label');
    difficulty.innerHTML = 'Sudėtingumas (1 – lengviausia, 10 – sunkiausia)<input name="difficulty" type="number" min="1" max="10" required>';
    difficulty.querySelector('input').value = question?.difficulty ?? 1;
    const enabled = document.createElement('label');
    enabled.innerHTML = '<input name="enabled" type="checkbox"> Įtraukta į testą';
    enabled.querySelector('input').checked = question?.enabled ?? true;
    const actions = document.createElement('div');
    actions.className = 'bank-actions';
    const submit = document.createElement('button');
    submit.textContent = 'Išsaugoti';
    actions.append(submit, button('Atšaukti', () => {
      editor.replaceChildren();
      add.focus();
    }));
    form.append(difficulty, enabled, actions);
    form.onsubmit = event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      save(question ? 'PUT' : 'POST', question?.id, {
        ...values, difficulty: Number(values.difficulty), enabled: values.enabled === 'on',
      }, 'Užduotis išsaugota.');
    };
    editor.replaceChildren(form);
    form.querySelector('textarea').focus();
  }

  add.onclick = () => openEditor();
  preview.onclick = () => start.dispatchEvent(new Event('lesson-test-preview'));
  if (location.hash === '#' + panel.id) {
    panel.querySelector('details').open = true;
    panel.scrollIntoView({block: 'start'});
  }
  load();
}
