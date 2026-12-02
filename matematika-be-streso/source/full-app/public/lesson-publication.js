export function bindPublication(button, status, message, initial) {
  function render(active) {
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? 'Paslėpti' : 'Paskelbti';
    status.textContent = active ? 'Paskelbta' : 'Nepaskelbta';
  }
  render(initial);
  button.addEventListener('click', async () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    button.disabled = true;
    message.textContent = '';
    try {
      const response = await fetch('/api/lesson-publication', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({path: button.dataset.publicationPath, active}),
      });
      if (!response.ok) throw new Error();
      render((await response.json()).active);
      message.textContent = 'Pamokos būsena išsaugota.';
    } catch {
      message.textContent = 'Nepavyko išsaugoti pamokos būsenos. Bandykite dar kartą.';
    } finally {
      button.disabled = false;
    }
  });
}

const message = document.getElementById('publication-message');
if (message) {
  for (const button of document.querySelectorAll('button[data-publication-path]')) {
    bindPublication(button, button.parentElement.querySelector('[data-publication-status]'),
      message, button.getAttribute('aria-pressed') === 'true');
  }
}
