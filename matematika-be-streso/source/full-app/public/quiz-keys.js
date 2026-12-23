// Keep the normal text field available for physical keyboards and screen readers.
export function attachKeys(group, input, pad) {
  group.setAttribute('role','group');
  group.setAttribute('aria-label','Atsakymo ženklai');
  for (const key of pad.keys) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = key;
    button.addEventListener('click', () => {
      if (input.disabled || input.readOnly) return;
      if (pad.mode === 'prefix') {
        const bound = input.value.replace(/^\s*x?\s*[<>≤≥]?=?\s*/i, '').trim();
        input.value = key + ' ' + bound;
      } else if (pad.mode === 'insert') {
        if (input.value.length < input.maxLength || input.selectionStart !== input.selectionEnd) {
          input.setRangeText(key, input.selectionStart, input.selectionEnd, 'end');
        }
      } else input.value = key;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus({preventScroll:true});
    });
    group.append(button);
  }
  if (pad.note) {
    const note = document.createElement('span');
    note.textContent = pad.note;
    group.append(note);
  }
}
