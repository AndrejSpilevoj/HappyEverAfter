(() => {
  const root = '/api/mokausi';
  const byId = id => document.getElementById(id);
  const close = button => {
    const box = byId(button.getAttribute('aria-controls'));
    box.replaceChildren();
    box.hidden = true;
    button.setAttribute('aria-expanded','false');
    button.textContent = 'Rodyti atsakymą';
  };
  document.querySelectorAll('button.check').forEach(button => {
    button.addEventListener('click', async () => {
      if (button.getAttribute('aria-expanded') === 'true') {
        close(button);
        return;
      }
      button.disabled = true;
      const box = byId(button.getAttribute('aria-controls'));
      try {
        const version = byId('lesson').dataset.version;
        const response = await fetch(location.pathname+'/atsakymas/'+button.dataset.answer+'?v='+encodeURIComponent(version),{cache:'no-store'});
        if (!response.ok) throw new Error();
        const {answer,solution} = await response.json();
        // Content is escaped and only the server's equation spans are markup.
        const text = document.createElement('p');
        text.innerHTML = answer;
        box.replaceChildren(text);
        if (solution) {
          const details = document.createElement('details');
          const summary = document.createElement('summary');
          summary.textContent = 'Kaip spręsti?';
          const steps = document.createElement('p');
          steps.innerHTML = solution;
          details.append(summary,steps);
          box.append(details);
        }
        button.textContent = 'Slėpti ir bandyti dar kartą';
        button.setAttribute('aria-expanded','true');
      } catch {
        box.textContent = 'Atnaujink pamoką arba prisijunk dar kartą.';
      } finally {
        box.hidden = false;
        button.disabled = false;
      }
    });
  });
  window.addEventListener('pageshow', event => {if (event.persisted) location.reload();});
  byId('leave')?.addEventListener('click', async () => {
    const response = await fetch('/api/logout',{method:'POST'});
    if (response.ok) location.replace(root);
    else alert('Nepavyko atsijungti. Bandyk dar kartą.');
  });
  for (const id of ['import','readers']) {
    const form = byId(id);
    form?.addEventListener('submit',async event => {
      event.preventDefault();
      const upload = id === 'import';
      if (upload && form.dataset.version && !confirm('Pakeisti esamas privačias 9 klasės pamokas?')) return;
      const button = form.querySelector('button');
      button.disabled = true;
      try {
        const data = upload
          ? {version:form.dataset.version,lessons:JSON.parse(await byId('file').files[0].text())}
          : {generation:form.dataset.generation,readers:byId('emails').value};
        const response = await fetch(root+(upload?'/pamokos':'/prieiga'),{
          method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
        });
        if (!response.ok) {
          byId('message').textContent = (await response.json()).error;
          return;
        }
        byId('message').textContent = 'Išsaugota.';
        location.reload();
      } catch {
        byId('message').textContent = 'Nepavyko išsaugoti. Patikrinkite failą ir ryšį.';
      } finally { button.disabled = false; }
    });
  }
})();
