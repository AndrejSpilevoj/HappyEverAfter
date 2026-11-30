(() => {
  const lesson = document.currentScript.dataset.lesson;
  const endpoint = '/api/lesson-text/' + lesson;
  const imageEndpoint = '/api/lesson-images/' + lesson;
  const imageLists = new Map();
  const blocks = [...document.querySelectorAll('[data-lesson-text]')];

  function render(block, text) {
    block.textContent = text;
    block.hidden = !text;
  }

  function imageList(block) {
    if (imageLists.has(block)) return imageLists.get(block);
    const list = document.createElement('div');
    list.className = 'lesson-images';
    const anchor = block.tagName === 'SUMMARY' ? block.parentElement : block;
    anchor.after(list);
    imageLists.set(block, list);
    return list;
  }

  function showImage(block, image, editable) {
    const list = imageList(block);
    if ([...list.children].some(figure => figure.dataset.imageId === image.id)) return;
    const url = imageEndpoint + '/' + image.block + '/' + image.id;
    const figure = document.createElement('figure');
    figure.dataset.imageId = image.id;
    const picture = document.createElement('img');
    picture.src = url;
    picture.alt = image.alt;
    picture.loading = 'lazy';
    figure.append(picture);
    if (editable) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Pašalinti vaizdą';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      remove.onclick = async () => {
        if (!window.confirm('Pašalinti šį vaizdą iš pamokos?')) return;
        remove.disabled = true;
        try {
          const response = await fetch(url, {method: 'DELETE'});
          if (!response.ok) throw new Error();
          const nextFocus = figure.closest('.lesson-images').previousElementSibling?.querySelector('button');
          figure.remove();
          nextFocus?.focus();
        } catch {
          status.textContent = 'Nepavyko pašalinti vaizdo.';
          remove.disabled = false;
        }
      };
      figure.append(remove, status);
    }
    list.append(figure);
  }

  function addImageEditor(block, controls) {
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = 'Pridėti vaizdą';
    controls.append(add);
    add.onclick = () => {
      const form = document.createElement('form');
      const file = document.createElement('input');
      file.type = 'file';
      file.name = 'image';
      file.accept = 'image/jpeg,image/png,image/webp,image/gif';
      file.required = true;
      const fileLabel = document.createElement('label');
      fileLabel.append('JPG, PNG, WebP arba GIF (iki 1,5 MB)', file);
      const alt = document.createElement('input');
      alt.name = 'alt';
      alt.maxLength = 300;
      const altLabel = document.createElement('label');
      altLabel.append('Trumpas vaizdo aprašas', alt);
      const save = document.createElement('button');
      save.textContent = 'Įkelti';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = 'Atšaukti';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      const close = () => {
        form.remove();
        add.hidden = false;
        add.focus();
      };
      cancel.onclick = close;
      form.onsubmit = async event => {
        event.preventDefault();
        if (file.files[0].size > 1500000) {
          status.textContent = 'Vaizdas turi būti iki 1,5 MB.';
          return;
        }
        const body = new FormData(form);
        save.disabled = cancel.disabled = file.disabled = alt.disabled = true;
        status.textContent = 'Įkeliama…';
        try {
          const response = await fetch(imageEndpoint + '/' + block.dataset.lessonText, {method: 'POST', body});
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          showImage(block, result, true);
          close();
        } catch (error) {
          status.textContent = error.message || 'Nepavyko įkelti vaizdo.';
          save.disabled = cancel.disabled = file.disabled = alt.disabled = false;
        }
      };
      add.hidden = true;
      form.append(fileLabel, altLabel, save, cancel, status);
      controls.append(form);
      file.focus();
    };
  }

  function addEditor(block) {
    const controls = document.createElement('div');
    controls.className = 'lesson-edit-controls';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = '✎ Redaguoti';
    controls.append(edit);

    // Keep the control outside the summary so it does not toggle the disclosure.
    imageList(block).before(controls);
    addImageEditor(block, controls);

    edit.onclick = () => {
      const form = document.createElement('form');
      const input = document.createElement('textarea');
      input.setAttribute('aria-label', 'Pamokos tekstas');
      input.maxLength = 4000;
      input.rows = 4;
      input.value = block.textContent;
      const save = document.createElement('button');
      save.textContent = 'Išsaugoti';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = 'Atšaukti';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      const close = () => {
        form.remove();
        edit.hidden = false;
        edit.focus();
      };
      cancel.onclick = close;
      form.onsubmit = async event => {
        event.preventDefault();
        save.disabled = cancel.disabled = input.readOnly = true;
        status.textContent = 'Išsaugoma…';
        try {
          const response = await fetch(endpoint + '/' + block.dataset.lessonText, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({text: input.value})
          });
          if (!response.ok) throw new Error('Save failed');
          const {text} = await response.json();
          render(block, text);
          close();
        } catch {
          status.textContent = 'Nepavyko išsaugoti. Pabandykite dar kartą.';
          save.disabled = cancel.disabled = input.readOnly = false;
        }
      };
      edit.hidden = true;
      form.append(input, save, cancel, status);
      controls.append(form);
      input.focus();
    };
  }

  const read = async url => {
    const response = await fetch(url, {cache: 'no-store'});
    if (!response.ok) throw new Error('Read failed');
    return response.json();
  };
  read(endpoint).then(async ({blocks: saved, publication}) => {
    for (const block of blocks) {
      const text = saved[block.dataset.lessonText];
      if (typeof text === 'string') render(block, text);
    }
    if (publication) blocks.forEach(addEditor);
    read(imageEndpoint).then(({images}) => {
      const byNumber = new Map(blocks.map(block => [Number(block.dataset.lessonText), block]));
      for (const image of images) {
        const block = byNumber.get(image.block);
        if (block) showImage(block, image, Boolean(publication));
      }
    }).catch(() => {});
    if (!publication) return;
    const {bindPublication} = await import('/lesson-publication.js');
    const controls = document.createElement('div');
    controls.className = 'lesson-edit-controls';
    const status = document.createElement('span');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.publicationPath = publication.path;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    controls.append(status, ' ', button, message);
    document.querySelector('main h1')?.after(controls);
    bindPublication(button, status, message, publication.active);
  }).catch(() => {
    // The original lesson stays readable when the API is unavailable.
  });
})();
