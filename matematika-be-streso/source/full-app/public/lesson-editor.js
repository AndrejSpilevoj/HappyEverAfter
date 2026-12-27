(() => {
  const lesson = document.currentScript.dataset.lesson;
  const edition = document.currentScript.dataset.edition;
  const grade = document.currentScript.dataset.grade === '8' ? 8 : 7;
  const endpoint = '/api/lesson-text/' + (edition || lesson);
  const imageEndpoint = '/api/lesson-images/' + (edition || lesson);
  const imageLists = new Map();
  const blocks = [...document.querySelectorAll('[data-lesson-text]')];

  // Lesson images arrive separately and can outlive their original text.
  function hasContent(node) {
    if (node.nodeType === Node.TEXT_NODE) return /\S/.test(node.data);
    if (node.nodeType !== Node.ELEMENT_NODE ||
        node.matches('[hidden], .lesson-edit-controls, script, style, template')) return false;
    return node.matches('img, svg, video, audio, iframe, canvas, object, embed, button, input, select, textarea') ||
      Array.from(node.childNodes).some(hasContent);
  }

  const sections = new Set(blocks.map(block => block.closest('section')));
  for (const section of sections) {
    if (!section || section.hidden || section.id === 'quiz') continue;
    const refresh = () => {
      const empty = !Array.from(section.childNodes).some(hasContent);
      if (section.hidden !== empty) section.hidden = empty;
    };
    new MutationObserver(refresh).observe(section, {
      subtree: true, childList: true, characterData: true, attributeFilter: ['hidden']
    });
    refresh();
  }

  const styles = [
    ['strong','bold','Paryškinti'],
    ['em','italic','Kursyvas'],
    ['u','underline','Pabraukti'],
    ['s','strikeThrough','Perbraukti'],
  ];

  const fractionPattern = /^(-?\d{1,12})\s*\/\s*(\d{1,12})$/;
  const powerPattern = /^(\d{1,12}|[\p{L}])\s*\^\s*(-?\d{1,4})$/u;
  const basePattern = /^(?:\d{1,12}|[\p{L}])$/u;
  function notationElement(kind, left, right) {
    const span = document.createElement('span');
    span.dataset[kind === 'mfrac' ? 'lessonFraction' : 'lessonPower'] =
      left + (kind === 'mfrac' ? '/' : '^') + right;
    span.contentEditable = 'false';
    const math = name => document.createElementNS('http://www.w3.org/1998/Math/MathML', name);
    const expression = math('math');
    const notation = math(kind);
    const first = math(/^\p{L}$/u.test(left) ? 'mi' : 'mn');
    const second = math('mn');
    first.textContent = left.replace('-', '−');
    second.textContent = right.replace('-', '−');
    notation.append(first, second);
    expression.append(notation);
    span.append(expression);
    return span;
  }

  function renderRuns(element, runs) {
    element.replaceChildren(...runs.map(([text, mask]) => {
      const fragment = document.createDocumentFragment();
      let offset = 0;
      for (const match of text.matchAll(/\[\[([^\]\n]{1,32})\]\]/g)) {
        const fraction = match[1].match(fractionPattern);
        const power = match[1].match(powerPattern);
        const notation = fraction && Number(fraction[2]) !== 0
          ? notationElement('mfrac', fraction[1], fraction[2])
          : power && notationElement('msup', power[1], power[2]);
        if (!notation) continue;
        fragment.append(text.slice(offset, match.index), notation);
        offset = match.index + match[0].length;
      }
      fragment.append(text.slice(offset));
      return styles.reduce((node, [tag], index) => {
        if (!(mask & (1 << index))) return node;
        const mark = document.createElement(tag);
        mark.append(node);
        return mark;
      }, fragment);
    }));
  }

  // Keep the draft editable as plain text. MathML stretches a vector arrow
  // over both endpoint letters and renders the short surface-area subscripts.
  function showNotation(block) {
    if (grade !== 8 || !edition) return;
    const nodes = [];
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const math = name => document.createElementNS('http://www.w3.org/1998/Math/MathML', name);
    for (const node of nodes) {
      if (node.parentElement.closest('math, [data-lesson-symbol]')) continue;
      const text = node.data;
      const parts = [];
      let start = 0;
      for (const match of text.matchAll(/([A-Z]{2}|[a-z0])⃗|([SPM])_(pagr|šon|pav|DSC|d)\b/gu)) {
        const span = document.createElement('span');
        span.dataset.lessonSymbol = match[0];
        const expr = math('math');
        const notation = math(match[1] ? 'mover' : 'msub');
        const base = math(match[1] === '0' ? 'mn' : 'mi');
        base.textContent = match[1] || match[2];
        const suffix = math(match[1] ? 'mo' : 'mtext');
        if (match[1]) suffix.setAttribute('stretchy', 'true');
        suffix.textContent = match[1] ? '→' : match[3];
        notation.append(base, suffix);
        expr.append(notation);
        span.append(expr);
        parts.push(text.slice(start, match.index), span);
        start = match.index + match[0].length;
      }
      if (parts.length) node.replaceWith(...parts, text.slice(start));
    }
  }

  function readRuns(element) {
    const runs = [];
    function add(text, mask) {
      if (!text) return;
      const previous = runs.at(-1);
      if (previous?.[1] === mask) previous[0] += text;
      else runs.push([text, mask]);
    }
    const isBlock = node => node instanceof HTMLElement && node.matches('div,p');
    function visitChildren(parent, mask) {
      let previous;
      for (const child of parent.childNodes) {
        if (previous && (isBlock(previous) || isBlock(child))) add('\n', 0);
        visit(child, mask);
        previous = child;
      }
    }
    function visit(node, mask) {
      if (node.nodeType === Node.TEXT_NODE) {
        add(node.data, mask);
        return;
      }
      if (!(node instanceof HTMLElement)) return;
      if (node.dataset.lessonSymbol) {
        add(node.dataset.lessonSymbol, mask);
        return;
      }
      const fraction = node.dataset.lessonFraction?.match(fractionPattern);
      const power = node.dataset.lessonPower?.match(powerPattern);
      if (fraction || power) {
        add('[[' + (fraction ? fraction[1] + '/' + fraction[2] : power[1] + '^' + power[2]) + ']]', mask);
        return;
      }
      if (node.tagName === 'BR') {
        if (node.parentNode.childNodes.length > 1) add('\n', mask);
        return;
      }
      const tagMask = {B:1, STRONG:1, I:2, EM:2, U:4, S:8, STRIKE:8, DEL:8}[node.tagName] || 0;
      visitChildren(node, mask | tagMask);
    }
    visitChildren(element, 0);
    return runs;
  }

  function render(block, text, runs, size) {
    renderRuns(block, runs || [[text, 0]]);
    showNotation(block);
    block.hidden = !text.trim();
    if (size) block.dataset.textSize = size;
    if (block.tagName === 'SUMMARY' && block.hidden) block.parentElement.open = true;
  }

  function widthControl(value) {
    const label = document.createElement('label');
    label.className = 'lesson-image-width';
    const input = document.createElement('input');
    input.type = 'range';
    input.name = 'width';
    input.min = 20;
    input.max = 100;
    input.value = value;
    const meter = document.createElement('output');
    const refresh = () => { meter.textContent = input.value + ' %'; };
    input.addEventListener('input', refresh);
    refresh();
    label.append('Vaizdo plotis ', meter, input);
    return {label, input};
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

  function replaceControl(url, width, onReplace, setBusy, status) {
    const replace = document.createElement('button');
    replace.type = 'button';
    replace.textContent = 'Pakeisti vaizdą';
    const file = document.createElement('input');
    file.type = 'file';
    file.accept = 'image/jpeg,image/png,image/webp,image/gif';
    replace.onclick = () => file.click();
    file.onchange = async () => {
      const selected = file.files[0];
      file.value = '';
      if (!selected) return;
      const body = new FormData();
      body.set('image', selected);
      body.set('width', String(width()));
      setBusy(true);
      try {
        const response = await fetch(url, {method:'PUT', body});
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        onReplace();
        status.textContent = 'Vaizdas pakeistas.';
      } catch (error) {
        status.textContent = error.message || 'Nepavyko pakeisti vaizdo.';
      } finally {
        setBusy(false);
      }
    };
    return replace;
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
    if (image.width != null) picture.style.maxWidth = image.width + '%';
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
      const size = widthControl(image.width ?? 100);
      const saveWidth = document.createElement('button');
      saveWidth.type = 'button';
      saveWidth.textContent = 'Išsaugoti plotį';
      saveWidth.disabled = true;
      size.input.addEventListener('input', () => {
        picture.style.maxWidth = size.input.value + '%';
        saveWidth.disabled = Number(size.input.value) === (image.width ?? 100);
        status.textContent = '';
      });
      saveWidth.onclick = async () => {
        size.input.disabled = saveWidth.disabled = remove.disabled = replace.disabled = true;
        try {
          const response = await fetch(url, {
            method:'PATCH', headers:{'Content-Type':'application/json'},
            body:JSON.stringify({width:Number(size.input.value)}),
          });
          if (!response.ok) throw new Error();
          image.width = (await response.json()).width;
          status.textContent = 'Vaizdo plotis išsaugotas.';
        } catch {
          status.textContent = 'Nepavyko išsaugoti vaizdo pločio.';
          saveWidth.disabled = false;
        } finally {
          size.input.disabled = remove.disabled = replace.disabled = false;
        }
      };
      const replace = replaceControl(url, () => image.width ?? 100, () => {
        picture.src = url + '?v=' + Date.now();
      }, busy => {
        size.input.disabled = remove.disabled = replace.disabled = busy;
        saveWidth.disabled = busy || Number(size.input.value) === (image.width ?? 100);
      }, status);
      figure.append(size.label, saveWidth, replace, remove, status);
    }
    list.append(figure);
  }

  function manageOriginalImages(originals, editable) {
    const selector = 'main .diagram, main img, main svg[role="img"], main figure svg';
    const visuals = [...document.querySelectorAll(selector)].filter(node =>
      !node.closest('header, .lesson-images, .lesson-edit-controls') && !node.parentElement.closest(selector));
    visuals.forEach((original, index) => {
      const slot = index + 1;
      const saved = originals.find(image => image.slot === slot);
      if (saved?.removed) {
        original.remove();
        return;
      }
      const url = imageEndpoint + '/original/' + slot;
      let visual = original;
      let width = saved?.width ?? Number(original.dataset.width || 100);
      const resize = value => {
        if (visual.tagName === 'IMG' || visual.dataset.width) visual.style.maxWidth = value + '%';
        else visual.style.zoom = value + '%';
      };
      const installReplacement = () => {
        const picture = document.createElement('img');
        picture.className = 'lesson-original-replacement';
        picture.alt = original.getAttribute('alt') || original.getAttribute('aria-label') || '';
        picture.src = url + '?v=' + Date.now();
        visual.replaceWith(picture);
        visual = picture;
        resize(width);
      };
      if (saved?.replaced && !original.hasAttribute('data-replacement')) installReplacement();
      else if (saved) resize(width);
      if (!editable || (edition && visual.hasAttribute('hidden'))) return;
      const controls = document.createElement('div');
      controls.className = 'lesson-edit-controls';
      const size = widthControl(width);
      const save = document.createElement('button');
      save.type = 'button';
      save.textContent = 'Išsaugoti plotį';
      save.disabled = true;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Pašalinti vaizdą';
      const status = document.createElement('p');
      status.setAttribute('role','status');
      const setBusy = busy => {
        size.input.disabled = remove.disabled = replace.disabled = busy;
        save.disabled = busy || Number(size.input.value) === width;
      };
      const replace = replaceControl(url, () => width, () => {
        installReplacement();
        controls.querySelector('[data-enlarge]')?.remove();
        size.input.value = String(width);
        size.input.dispatchEvent(new Event('input'));
      }, setBusy, status);
      size.input.addEventListener('input', () => {
        resize(Number(size.input.value));
        save.disabled = Number(size.input.value) === width;
      });
      save.onclick = async () => {
        setBusy(true);
        try {
          const value = Number(size.input.value);
          const response = await fetch(url, {method:'PATCH', headers:{'Content-Type':'application/json'},
            body:JSON.stringify({width:value})});
          if (!response.ok) throw new Error();
          width = value;
          status.textContent = 'Vaizdo plotis išsaugotas.';
        } catch {
          status.textContent = 'Nepavyko išsaugoti vaizdo pločio.';
        } finally {
          setBusy(false);
        }
      };
      remove.onclick = async () => {
        if (!window.confirm('Pašalinti šį vaizdą iš pamokos?')) return;
        setBusy(true);
        try {
          const response = await fetch(url, {method:'DELETE'});
          if (!response.ok) throw new Error();
          visual.remove();
          controls.remove();
        } catch {
          status.textContent = 'Nepavyko pašalinti vaizdo.';
          setBusy(false);
        }
      };
      if (edition && !saved?.replaced && original.dataset.width) {
        const enlarge = document.createElement('button');
        enlarge.type = 'button';
        enlarge.dataset.enlarge = '';
        enlarge.textContent = 'Padidinti';
        enlarge.onclick = () => {
          const dialog = document.createElement('dialog');
          const close = document.createElement('button');
          close.textContent = 'Uždaryti';
          close.onclick = () => dialog.close();
          const copy = original.cloneNode(true);
          copy.style.maxWidth = '100%';
          // Allow wide multi-part drawings to scroll at full size on phones.
          if (copy.tagName === 'IMG') copy.style.minWidth = original.getAttribute('width') + 'px';
          dialog.style.cssText = 'width:min(96vw,960px);max-height:92vh;border:none;border-radius:16px';
          dialog.append(close, copy);
          dialog.onclose = () => dialog.remove();
          document.body.append(dialog);
          dialog.showModal();
        };
        controls.append(enlarge);
      }
      controls.append(size.label, save, replace, remove, status);
      visual.after(controls);
    });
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
      const size = widthControl(70);
      const preview = document.createElement('img');
      preview.className = 'lesson-upload-preview';
      preview.alt = '';
      preview.hidden = true;
      let previewUrl;
      file.addEventListener('change', () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = file.files[0] ? URL.createObjectURL(file.files[0]) : undefined;
        preview.hidden = !previewUrl;
        if (previewUrl) preview.src = previewUrl;
      });
      const previewWidth = () => { preview.style.maxWidth = size.input.value + '%'; };
      size.input.addEventListener('input', previewWidth);
      previewWidth();
      const close = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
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
        save.disabled = cancel.disabled = file.disabled = alt.disabled = size.input.disabled = true;
        status.textContent = 'Įkeliama…';
        try {
          const response = await fetch(imageEndpoint + '/' + block.dataset.lessonText, {method: 'POST', body});
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          showImage(block, result, true);
          close();
        } catch (error) {
          status.textContent = error.message || 'Nepavyko įkelti vaizdo.';
          save.disabled = cancel.disabled = file.disabled = alt.disabled = size.input.disabled = false;
        }
      };
      add.hidden = true;
      form.append(fileLabel, altLabel, size.label, preview, save, cancel, status);
      controls.append(form);
      file.focus();
    };
  }

  function addEditor(block) {
    const controls = document.createElement('div');
    controls.className = 'lesson-edit-controls';
    const edit = document.createElement('button');
    edit.type = 'button';
    const isSummary = block.tagName === 'SUMMARY';
    edit.textContent = isSummary ? 'Redaguoti išskleidžiamą antraštę' : '✎ Redaguoti';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Ištrinti';
    const deleteStatus = document.createElement('p');
    deleteStatus.setAttribute('role','status');
    remove.onclick = async () => {
      if (!window.confirm('Ištrinti šį teksto bloką?')) return;
      edit.disabled = remove.disabled = true;
      try {
        const response = await fetch(endpoint + '/' + block.dataset.lessonText, {method:'DELETE'});
        if (!response.ok) throw new Error();
        render(block, '');
        controls.remove();
      } catch {
        deleteStatus.textContent = 'Nepavyko ištrinti teksto bloko.';
        edit.disabled = remove.disabled = false;
      }
    };
    controls.append(edit, remove, deleteStatus);

    // Keep the heading editor beside the disclosure, outside its clickable label.
    if (isSummary) block.parentElement.before(controls);
    else imageList(block).before(controls);
    addImageEditor(block, controls);

    edit.onclick = () => {
      const form = document.createElement('form');
      const input = document.createElement('div');
      input.className = 'lesson-rich-input';
      input.contentEditable = 'true';
      input.setAttribute('role', 'textbox');
      input.setAttribute('aria-multiline', 'true');
      input.setAttribute('aria-label', 'Pamokos tekstas');
      renderRuns(input, readRuns(block));
      const sizeLabel = document.createElement('label');
      sizeLabel.append('Teksto dydis ');
      const size = document.createElement('select');
      for (const [value,label] of [['original','Pradinis'],['standard','Įprastas'],['larger','Šiek tiek didesnis']]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        size.append(option);
      }
      size.value = block.dataset.textSize || 'original';
      const previewSize = () => { input.dataset.textSize = size.value; };
      size.onchange = previewSize;
      previewSize();
      sizeLabel.append(size);
      const toolbar = document.createElement('div');
      toolbar.className = 'lesson-format-toolbar';
      toolbar.setAttribute('role','group');
      toolbar.setAttribute('aria-label','Teksto formatavimas');
      const selection = window.getSelection();
      let range;
      const remember = () => {
        const current = selection.rangeCount ? selection.getRangeAt(0) : null;
        if (current && input.contains(current.commonAncestorContainer)) range = current.cloneRange();
      };
      document.addEventListener('selectionchange', remember);
      styles.forEach(([tag, command, label], index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.title = label;
        const symbol = document.createElement(tag);
        symbol.textContent = ['B','I','U','S'][index];
        button.append(symbol);
        button.onmousedown = event => event.preventDefault();
        button.onclick = () => {
          input.focus();
          if (range && input.contains(range.commonAncestorContainer)) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
          document.execCommand('styleWithCSS', false, 'false');
          document.execCommand(command);
          remember();
        };
        toolbar.append(button);
      });
      function addNotationButton(kind, label, pattern, prompt, invalidMessage) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.onmousedown = event => event.preventDefault();
        button.onclick = () => {
          input.focus();
          if (range && input.contains(range.commonAncestorContainer)) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
          const selected = selection.toString().trim().replace('−', '-');
          let value = selected;
          if (!pattern.test(value)) {
            const initial = kind === 'msup' && basePattern.test(selected) ? selected + '^' : selected;
            value = window.prompt(prompt, initial);
            if (value === null) return;
          }
          const parts = value.trim().replace('−', '-').match(pattern);
          if (!parts || (kind === 'mfrac' && Number(parts[2]) === 0)) {
            status.textContent = invalidMessage;
            return;
          }
          document.execCommand('insertHTML', false, notationElement(kind, parts[1], parts[2]).outerHTML);
          status.textContent = '';
          remember();
        };
        toolbar.append(button);
      }
      addNotationButton('mfrac', 'Trupmena', fractionPattern,
        'Įrašyk trupmeną su pasviruoju brūkšniu, pvz., 1/64.',
        'Įrašyk trupmeną, kurios vardiklis nėra nulis.');
      addNotationButton('msup', 'Laipsnis', powerPattern,
        'Įrašyk pagrindą ir rodiklį, pvz., 5^2, 5^3 arba x^2.',
        'Įrašyk laipsnį, pvz., 5^2.');
      if (edition) {
        const chapter = lesson.split('-')[0];
        const symbols = ({
          nelygybes:'<>≤≥≠−∈∉∅∞∪∩', procentai:'%€·÷≈−', priklausomybes:'·÷≈∝−',
          tieses:'∠°∥⊥∈∉αβγ', daugiakampiai:'△∠°∥⊥≅αβγ', plotai:'²△∠°⊥π',
          apskritimai:'π²∠°≈', briaunainiai:'²³∠°∥⊥αβ', sukiniai:'π²³≈', statistika:'%°≈∑',
        })[chapter] || '²³·÷−';
        for (const sign of new Set(symbols + '√∛±×')) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = sign;
          button.title = sign === '√' ? 'Kvadratinė šaknis' : 'Įterpti ' + sign;
          button.onmousedown = event => event.preventDefault();
          button.onclick = () => {
            input.focus();
            if (range && input.contains(range.commonAncestorContainer)) {
              selection.removeAllRanges();
              selection.addRange(range);
            }
            document.execCommand('insertText', false, sign);
            remember();
          };
          toolbar.append(button);
        }
      }
      input.onpaste = event => {
        event.preventDefault();
        document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));
      };
      input.ondrop = event => event.preventDefault();
      const save = document.createElement('button');
      save.textContent = 'Išsaugoti';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = 'Atšaukti';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      const close = () => {
        document.removeEventListener('selectionchange',remember);
        form.remove();
        edit.hidden = remove.hidden = false;
        edit.focus();
      };
      cancel.onclick = close;
      form.onsubmit = async event => {
        event.preventDefault();
        const runs = readRuns(input);
        const text = runs.map(run => run[0]).join('');
        if (text.length > 4000) {
          status.textContent = 'Įrašykite iki 4000 simbolių.';
          return;
        }
        save.disabled = cancel.disabled = size.disabled = true;
        for (const button of toolbar.children) button.disabled = true;
        input.contentEditable = 'false';
        status.textContent = 'Išsaugoma…';
        try {
          const response = await fetch(endpoint + '/' + block.dataset.lessonText, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({text, runs, size:size.value})
          });
          if (!response.ok) throw new Error('Save failed');
          const saved = await response.json();
          render(block, saved.text, saved.runs, saved.size);
          close();
        } catch {
          status.textContent = 'Nepavyko išsaugoti. Pabandykite dar kartą.';
          save.disabled = cancel.disabled = size.disabled = false;
          for (const button of toolbar.children) button.disabled = false;
          input.contentEditable = 'true';
        }
      };
      edit.hidden = remove.hidden = true;
      form.append(toolbar, sizeLabel, input, save, cancel, status);
      controls.append(form);
      input.focus();
    };
  }

  function insertLessonVideo(title, initialVideoId, editable) {
    if (!title || (!initialVideoId && !editable)) return title;
    const section = document.createElement('div');
    section.className = 'lesson-video';
    let currentId = initialVideoId;
    let player;
    const renderVideo = () => {
      player?.remove();
      if (!/^[A-Za-z0-9_-]{11}$/.test(currentId || '')) return;
      player = document.createElement('iframe');
      player.src = 'https://www.youtube-nocookie.com/embed/' + currentId;
      player.title = '„YouTube“ vaizdo įrašas · ' + title.textContent;
      player.loading = 'lazy';
      player.allowFullscreen = true;
      player.allow = 'encrypted-media; picture-in-picture';
      section.prepend(player);
    };
    renderVideo();
    if (editable) {
      const controls = document.createElement('div');
      controls.className = 'lesson-edit-controls';
      const edit = document.createElement('button');
      const remove = document.createElement('button');
      edit.type = remove.type = 'button';
      remove.textContent = 'Pašalinti vaizdo įrašą';
      const status = document.createElement('p');
      status.setAttribute('role','status');
      const form = document.createElement('form');
      form.hidden = true;
      const label = document.createElement('label');
      label.textContent = '„YouTube“ nuoroda ';
      const input = document.createElement('input');
      input.type = 'url';
      input.required = true;
      input.maxLength = 2048;
      input.placeholder = 'https://www.youtube.com/watch?v=…';
      label.append(input);
      const save = document.createElement('button');
      save.textContent = 'Išsaugoti';
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = 'Atšaukti';
      const refresh = () => {
        edit.textContent = currentId ? 'Pakeisti „YouTube“ vaizdo įrašą' : 'Pridėti „YouTube“ vaizdo įrašą';
        edit.hidden = !form.hidden;
        remove.hidden = !form.hidden || !currentId;
      };
      const close = () => { form.hidden = true; refresh(); edit.focus(); };
      edit.onclick = () => {
        status.textContent = '';
        input.value = currentId ? 'https://www.youtube.com/watch?v=' + currentId : '';
        form.hidden = false;
        refresh();
        input.focus();
      };
      cancel.onclick = close;
      const write = async (method, body) => {
        edit.disabled = remove.disabled = input.disabled = save.disabled = cancel.disabled = true;
        try {
          const response = await fetch(endpoint + '/video', {
            method, headers:{'Content-Type':'application/json'}, body,
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error);
          currentId = result.videoId;
          renderVideo();
          close();
          status.textContent = currentId ? 'Vaizdo įrašas išsaugotas.' : 'Vaizdo įrašas pašalintas.';
        } catch (error) {
          status.textContent = error.message || 'Nepavyko išsaugoti vaizdo įrašo.';
        } finally {
          edit.disabled = remove.disabled = input.disabled = save.disabled = cancel.disabled = false;
        }
      };
      form.onsubmit = event => {
        event.preventDefault();
        write('PUT', JSON.stringify({url:input.value}));
      };
      remove.onclick = () => {
        if (window.confirm('Pašalinti šį vaizdo įrašą iš pamokos?')) write('DELETE');
      };
      form.append(label, save, cancel);
      controls.append(edit, remove, form, status);
      section.append(controls);
      refresh();
    }
    title.after(section);
    return section;
  }

  const read = async url => {
    const response = await fetch(url, {cache: 'no-store'});
    if (!response.ok) throw new Error('Read failed');
    return response.json();
  };
  blocks.forEach(showNotation);
  read(endpoint).then(async ({blocks: saved, formatting, sizes, videoId, publication}) => {
    for (const block of blocks) {
      const text = saved[block.dataset.lessonText];
      if (typeof text === 'string') render(block, text, formatting?.[block.dataset.lessonText], sizes?.[block.dataset.lessonText]);
    }
    const underTitle = insertLessonVideo(document.querySelector('main h1'), videoId, Boolean(publication));
    if (publication) blocks.filter(block => !block.hidden).forEach(addEditor);
    read(imageEndpoint).then(({images, originals = []}) => {
      manageOriginalImages(originals, Boolean(publication));
      const byNumber = new Map(blocks.map(block => [Number(block.dataset.lessonText), block]));
      for (const image of images) {
        const block = byNumber.get(image.block);
        if (block) showImage(block, image, Boolean(publication));
      }
    }).catch(() => {});
    if (!publication) return;
    import('/lesson-question-bank.js').then(({mountQuestionBank}) => mountQuestionBank(lesson)).catch(() => {});
    const {bindPublication} = edition ? await import('/lesson-publication.js?v=inline7-v2')
      : await import('/lesson-publication.js');
    const controls = document.createElement('div');
    controls.className = 'lesson-edit-controls';
    const status = document.createElement('span');
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.publicationPath = publication.path;
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    controls.append(status, ' ', button, message);
    underTitle?.after(controls);
    if (edition && !publication.active) {
      const book = document.createElement('a');
      book.href = '/api/grade' + grade + '-drafts/' + lesson + '/reference';
      book.textContent = 'Vadovėlis';
      book.target = '_blank';
      book.rel = 'noopener';
      controls.insertBefore(book, message);
    }
    bindPublication(button, status, message, publication.active, edition);
  }).catch(() => {
    // The original lesson stays readable when the API is unavailable.
  });
})();
