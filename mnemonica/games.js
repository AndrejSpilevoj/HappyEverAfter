

(() => {
  const root = document.getElementById('mnemonica-placement');
  const mode = document.body.dataset.game;
  const deck = '4C 2H 7D 3C 4H 6D AS 5H 9S 2S QH 3D QC 8H 6S 5S 9H KC 2D JH 3S 8S 6H 10C 5D KD 2C 3H 8D 5C KS JD 8C 10S KH JC 7S 10H AD 4S 7H 4D AC 9C JS QD 7C QS 10D 6C AH 9D'.split(' ');
  const suitNames = { C: 'clubs', H: 'hearts', D: 'diamonds', S: 'spades' };
  const ranks = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King', T: '10' };
  const form = root.querySelector('form');
  const input = root.querySelector('input');
  const game = root.querySelector('.game');
  const placementCard = root.querySelector('.placement-board .target');
  const positionCard = root.querySelector('.position-card');
  const positionBoard = root.querySelector('.position-board');
  const target = positionCard || placementCard;
  const rows = [...root.querySelectorAll('.row')];
  const status = root.querySelector('.status');

  const placementBoard = root.querySelector('.placement-board');
  const ring = root.querySelector('.ring');
  const perimeter = [
    [1,1], [1,2], [1,3], [1,4], [1,5], [2,5], [3,5], [4,5],
    [5,5], [5,4], [5,3], [5,2], [5,1], [4,1], [3,1], [2,1]
  ];
  let count;
  let position, correct, drag, timer, locked;
  let flashes = [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function showCard(element, index) {
    const key = deck[index].slice(-1);
    const rank = deck[index].slice(0, -1);
    element.innerHTML = cardSVG(deck[index]);
    element.setAttribute('aria-label', (ranks[rank] || rank) + ' of ' + suitNames[key]);
  }

  function round(message = '') {
    locked = false;
    const placement = mode === 'placement';
    const available = Array.from(
      { length: placement ? count - 2 : count },
      (_, index) => placement ? index + 1 : index
    );
    const candidates = available.length > 1 ? available.filter(index => index !== position) : available;
    position = shuffle(candidates)[0];
    showCard(target, position);
    if (placement) {
      placementBoard.classList.toggle('around', count >= 9);
      ring.replaceChildren();
    }
    if (!placement) {
      positionCard.disabled = true;
      renderNumbers();
    } else if (count >= 9) {
      rows.forEach(row => row.replaceChildren());
      renderRing();
    } else {
      renderColumns();
    }
    status.textContent = message + 'Card: ' + target.getAttribute('aria-label') + '.';
  }

  const numberSlots = [
    [1,1], [1,2], [1,3], [1,4], [1,5],
    [2,1], [2,5], [3,1], [3,5], [4,1], [4,5], [5,1], [5,5],
    [6,1], [6,2], [6,3], [6,4], [6,5]
  ];
  const numberButtons = (positionBoard ? numberSlots : []).map(([row, column]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.gridArea = row + ' / ' + column;
    button.addEventListener('click', () => answer(button));
    positionBoard.append(button);
    return button;
  });

  function renderNumbers() {
    const indices = deck.map((_, index) => index);
    const learned = shuffle(indices.slice(0, count).filter(index => index !== position));
    const remaining = shuffle(indices.slice(count));
    const choices = shuffle([position, ...learned.concat(remaining).slice(0, numberButtons.length - 1)]);
    numberButtons.forEach((button, index) => {
      button.disabled = false;
      button.textContent = choices[index] + 1;
      if (choices[index] === position) correct = button;
    });
  }

  function makeTile(card) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    tile.setAttribute('role', 'img');
    showCard(tile, card);
    return tile;
  }

  function makeGap(label) {
    const gap = document.createElement('button');
    gap.type = 'button';
    gap.className = 'gap';
    gap.setAttribute('aria-label', label);
    gap.addEventListener('click', () => answer(gap));
    return gap;
  }

  function renderRing() {
    const pair = Math.floor(Math.random() * 8);
    const cards = shuffle(deck.slice(0, count).map((_, index) => index)
      .filter(index => Math.abs(index - position) > 1)).slice(0, 6);
    // The bottom and left edges run in reverse around the perimeter.
    const expected = pair < 4 ? [position + 1, position - 1] : [position - 1, position + 1];
    const tiles = Array.from({ length: 8 }, (_, index) => makeTile(
      index === pair ? expected[0] : index === (pair + 1) % 8 ? expected[1] : cards.pop()
    ));
    perimeter.forEach(([row, column], slot) => {
      const index = Math.floor(slot / 2);
      let element = tiles[index];
      if (slot % 2) {
        const labels = [tiles[index], tiles[(index + 1) % 8]].map(tile => tile.getAttribute('aria-label'));
        if (index >= 4) labels.reverse();
        element = makeGap('Place card between ' + labels.join(' and '));
        if (index === pair) correct = element;
      }
      element.style.gridArea = row + ' / ' + column;
      ring.append(element);
    });
  }

  function renderColumns() {
    const distractors = shuffle(deck.slice(0, count).map((_, index) => index)
      .filter(index => Math.abs(index - position) > 1)).slice(0, 4);
    const total = distractors.length + 2;
    const firstLength = Math.max(2, Math.ceil(total / 2));
    const lengths = shuffle([firstLength, total - firstLength]);
    const validRows = lengths.map((length, index) => length >= 2 ? index : -1).filter(index => index >= 0);
    const pairRow = shuffle(validRows)[0];

    rows.forEach((row, index) => {
      const hasPair = pairRow === index;
      const cards = distractors.splice(0, lengths[index] - (hasPair ? 2 : 0));
      if (hasPair) cards.splice(Math.floor(Math.random() * (cards.length + 1)), 0, position + 1, position - 1);
      row.replaceChildren();
      cards.forEach((card, slot) => {
        const tile = makeTile(card);
        if (slot > 0) {
          const label = 'Place card below ' + row.lastElementChild.getAttribute('aria-label') +
            ' and above ' + tile.getAttribute('aria-label');
          const gap = makeGap(label);
          if (cards[slot - 1] === position + 1 && card === position - 1) correct = gap;
          row.append(gap);
        }
        row.append(tile);
      });
    });
  }

  function answer(gap) {
    if (locked) return;
    flashes.forEach(animation => animation.cancel());
    flashes = [];
    if (gap !== correct) {
      status.textContent = mode === 'placement' ? 'Try another blank card.' : 'Try another number.';
      flashes = [target, gap].map(element => element.animate(
        [{ background: '#f6a4af', filter: 'sepia(.7) saturate(3) hue-rotate(305deg)' }, { offset: .6, background: '#f6a4af', filter: 'sepia(.7) saturate(3) hue-rotate(305deg)' }, {}],
        { duration: 1000 }
      ));
      return;
    }
    locked = true;
    if (mode === 'position') {
      const order = position + 1;
      const moveFocus = document.activeElement === gap;
      numberButtons.forEach(button => { button.disabled = true; });
      flip(() => {
        positionCard.classList.add('reveal');
        positionCard.textContent = order;
        positionCard.setAttribute('aria-label', 'Stack position ' + order + '. Next card');
        status.textContent = 'Correct! Position ' + order + '. Tap the card for the next one.';
      }, () => {
        positionCard.disabled = false;
        if (moveFocus) positionCard.focus();
      });
      return;
    }
    gap.classList.add('solved');
    showCard(gap, position);
    const order = position + 1;
    const restoreFocus = document.activeElement === gap;
    flip(() => {
      target.classList.add('reveal');
      target.textContent = order;
      target.setAttribute('aria-label', 'Stack position ' + order);
      status.textContent = 'Correct! Position ' + order + '.';
    }, () => {
      timer = setTimeout(() => {
        flip(() => {
          target.classList.remove('reveal');
          round();
          locked = true;
        }, () => {
          locked = false;
          if (restoreFocus) root.querySelector('.gap').focus();
        });
      }, 2000);
    });
  }

  function flip(changeFace, finish) {
    if (reducedMotion.matches) {
      changeFace();
      finish();
      return;
    }
    const edge = 'perspective(500px) rotateY(90deg)';
    const flat = 'perspective(500px) rotateY(0deg)';
    const leaving = target.animate([{ transform: flat }, { transform: edge }], { duration: 160, fill: 'forwards' });
    flashes.push(leaving);
    timer = setTimeout(() => {
      changeFace();
      leaving.cancel();
      const arriving = target.animate(
        [{ transform: 'perspective(500px) rotateY(-90deg)' }, { transform: flat }],
        { duration: 160 }
      );
      flashes.push(arriving);
      timer = setTimeout(finish, 160);
    }, 160);
  }

  positionCard?.addEventListener('click', () => {
    if (positionCard.disabled || !positionCard.classList.contains('reveal')) return;
    const moveFocus = document.activeElement === positionCard;
    positionCard.disabled = true;
    flip(() => {
      positionCard.classList.remove('reveal');
      round();
      locked = true;
    }, () => {
      locked = false;
      if (moveFocus) numberButtons[0].focus();
    });
  });

  placementCard?.addEventListener('pointerdown', event => {
    if (locked || !event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY };
    target.setPointerCapture(event.pointerId);
    target.classList.add('dragging');
  });
  placementCard?.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    target.style.transform = 'translate(' + (event.clientX - drag.x) + 'px,' + (event.clientY - drag.y) + 'px)';
  });
  function clearDrag() {
    drag = null;
    target.style.transform = '';
    target.classList.remove('dragging');
  }
  placementCard?.addEventListener('pointerup', event => {
    if (!drag || !event.isPrimary) return;
    const tree = root.getRootNode();
    const hit = (tree.elementFromPoint ? tree : document).elementFromPoint(event.clientX, event.clientY);
    const gap = hit?.closest('.gap');
    clearDrag();
    if (gap && root.contains(gap)) answer(gap);
  });
  placementCard?.addEventListener('lostpointercapture', clearDrag);

  input.min = mode === 'placement' ? 3 : 1;
  input.placeholder = input.min + '–52';
  form.addEventListener('submit', event => {
    event.preventDefault();
    count = input.valueAsNumber;
    if (!Number.isInteger(count) || count < Number(input.min) || count > deck.length) return;
    position = -1;
    form.hidden = true;
    game.hidden = false;
    round();
    game.querySelector('.home-link').focus();
  });

  function stopReveal() {
    clearTimeout(timer);
    flashes.forEach(animation => animation.cancel());
    flashes = [];
    target.classList.remove('reveal');
    clearDrag();
  }

  root.querySelector('.shuffle').addEventListener('click', () => {
    stopReveal();
    round();
  });
})();
