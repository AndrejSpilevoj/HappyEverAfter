export function bindPublication(button, status, message, initial, edition) {
  function render(active) {
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? 'Paslėpti' : 'Paskelbti';
    status.textContent = active ? 'Paskelbta' : 'Nepaskelbta';
  }
  render(initial);
  button.addEventListener('click', async () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    if (edition && document.querySelector('.lesson-rich-input, .lesson-edit-controls form:not([hidden])')) {
      message.textContent = 'Pirmiausia išsaugokite pakeitimus arba atšaukite redagavimą.';
      return;
    }
    if (edition && active && !window.confirm('Skelbti pamoką mokiniams? Patikrinkite, ar perrašėte tekstus. Mokiniai matys paliktus brėžinius ir jūsų įkeltus vaizdus. Vadovėlio puslapiai liks privatūs.')) return;
    button.disabled = true;
    message.textContent = '';
    try {
      const response = await fetch('/api/lesson-publication', {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({path: button.dataset.publicationPath, active, edition}),
      });
      if (edition && response.status === 409) {
        message.textContent = (await response.json()).error;
        return;
      }
      if (!response.ok) throw new Error();
      if (edition) location.reload();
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
