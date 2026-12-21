(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const setup = byId('setup'), start = byId('start'), options = byId('options');
  const before = byId('before'), after = byId('after');
  const table = byId('table'), center = byId('center'), feedback = byId('feedback');
  const previousCard = byId('previous'), next = byId('next'), progress = byId('progress');
  const voice = byId('voice'), preview = byId('preview');
  const footer = document.querySelector('footer');
  const key = 'mnemonica.neighbors.voice.v1';
  const delay = 10000;
  const synth = window.speechSynthesis;
  const names = ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine',
    'Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty'];
  const ranks = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
  const suits = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' };
  let voices = [], preferred = '';
  let deck, bag = [], index = -1;
  let timeout, animation, deadline, remaining = delay;
  let advancing = false, speechId = 0, speechTimeout;

  function numberName(n) {
    return names[n] || tens[Math.floor(n / 10)] + (n % 10 ? '-' + names[n % 10].toLowerCase() : '');
  }

  function cardName(code) {
    const rank = code.slice(0, -1);
    return (ranks[rank] || names[Number(rank)]) + ' of ' + suits[code.slice(-1)];
  }

  // This game reads the same stack as the study grid, indexed by position.
  async function loadDeck() {
    start.disabled = true;
    start.textContent = 'Loading cards…';
    try {
      const response = await fetch('Flip_Code.csv');
      if (!response.ok) throw new Error('Missing stack');
      const rows = (await response.text()).trim().split(/\r?\n/).slice(1);
      const codes = rows.map((row, i) => {
        const parts = row.split(',').map(s => s.trim());
        if (parts.length !== 2 || Number(parts[0]) !== i + 1 || !/^(10|[2-9JQKA])[CDHS]$/.test(parts[1])) {
          throw new Error('Invalid card');
        }
        return parts[1];
      });
      if (codes.length !== 52 || new Set(codes).size !== 52) throw new Error('Invalid stack');
      byId('fan').innerHTML = [codes[5], codes[6], codes[7]].map(cardSVG).join('');
      deck = codes;
      start.textContent = 'Start game';
      byId('notice').textContent = synth ? '' : 'Voice unavailable. You can still practice visually.';
    } catch {
      byId('notice').textContent = 'Could not load the cards. Check your connection.';
      start.textContent = 'Try again';
    }
    start.disabled = false;
  }

  try {
    const preferences = JSON.parse(localStorage.getItem(key));
    if (typeof preferences?.voice === 'string') preferred = preferences.voice;
    if (typeof preferences?.before === 'boolean') before.checked = preferences.before;
    if (typeof preferences?.after === 'boolean') after.checked = preferences.after;
  } catch { /* The game also works without storage. */ }
  // Safari can supply the installed voices asynchronously. Avoid character and effects voices.
  function refreshVoices() {
    if (!synth?.getVoices) return;
    const novelty = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
    const priority = ['daniel', 'serena', 'ava', 'karen', 'moira', 'samantha', 'nicky', 'aaron', 'alex'];
    function score(v) {
      const quality = /premium|natural|neural/i.test(v.name) ? 2 : /enhanced/i.test(v.name) ? 1 : 0;
      const rank = priority.findIndex(name => v.name.toLowerCase().startsWith(name));
      return quality * 100 + (rank < 0 ? 0 : priority.length - rank);
    }
    voices = synth.getVoices()
      .filter(v => /^en([-_]|$)/i.test(v.lang) && !novelty.test(v.name))
      .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
    const choices = voices.map(v => {
      const region = v.lang.split(/[-_]/)[1];
      return new Option(v.name + (region ? ' · ' + region : ''), v.voiceURI);
    });
    voice.replaceChildren(...choices, new Option('Device voice', 'default'));
    const match = preferred === 'default' || voices.some(v => v.voiceURI === preferred);
    voice.value = match ? preferred : (voices[0]?.voiceURI || 'default');
    voice.disabled = !voices.length;
  }
  refreshVoices();
  synth?.addEventListener?.('voiceschanged', refreshVoices);
  byId('voices').hidden = !synth;
  for (const control of [before, after, voice]) {
    control.addEventListener('change', () => {
      if (control === voice) {
        stopSpeech();
        preferred = voice.value;
      }
      try {
        localStorage.setItem(key, JSON.stringify({ before: before.checked, after: after.checked, voice: preferred }));
      } catch { /* Retain the current choices in memory. */ }
    });
  }

  function stopSpeech() {
    speechId++;
    clearTimeout(speechTimeout);
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  }

  function speak(words, done) {
    const token = ++speechId;
    clearTimeout(speechTimeout);
    function finish(failed) {
      if (token !== speechId) return;
      speechId++;
      clearTimeout(speechTimeout);
      if (failed) {
        if (synth && (synth.speaking || synth.pending)) synth.cancel();
        byId('notice').textContent = 'Voice unavailable. Check your English voice and audio settings.';
        if (!table.hidden && before.checked) feedback.textContent = index + 1;
      }
      // A silent or unavailable voice must never trap the player on a card.
      if (done) speechTimeout = setTimeout(done, failed ? 850 : 180);
    }
    if (!synth || !window.SpeechSynthesisUtterance) return finish(true);
    try {
      const phrase = new SpeechSynthesisUtterance(words);
      const chosen = voices.find(v => v.voiceURI === voice.value);
      if (chosen) phrase.voice = chosen;
      phrase.lang = chosen?.lang.replace('_', '-') || 'en-GB';
      phrase.rate = 1;
      phrase.onend = () => finish(false);
      phrase.onerror = () => finish(true);
      speechTimeout = setTimeout(() => finish(true), 5000);
      synth.speak(phrase);
    } catch { finish(true); }
  }

  preview.addEventListener('click', () => {
    stopSpeech();
    if (!voices.length) refreshVoices();
    if (deck) byId('notice').textContent = '';
    speak((before.checked ? 'Seven. ' : '') + 'Ace of spades.' + (after.checked ? ' Seven.' : ''));
  });

  // Draw each card once per shuffled deck, including the two ends of the stack.
  function draw() {
    if (!bag.length) {
      bag = deck.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      const last = bag.length - 1;
      if (bag[last] === index) [bag[0], bag[last]] = [bag[last], bag[0]];
    }
    return bag.pop();
  }

  function reveal() {
    // Read a face-up fan from the bottom left to the top right.
    const following = deck[(index + 1) % deck.length];
    const previous = deck[(index + deck.length - 1) % deck.length];
    previousCard.querySelector('.art').innerHTML = cardSVG(previous);
    next.querySelector('.art').innerHTML = cardSVG(following);
    table.classList.add('revealed');
    byId('message').textContent = 'Previous on the left, ' + cardName(previous) + '. Next on the right, ' + cardName(following) + '.';
  }

  function stopClock() {
    clearTimeout(timeout);
    animation?.cancel();
    animation = null;
  }

  function play() {
    const name = cardName(deck[index]);
    center.innerHTML = cardSVG(deck[index]);
    center.setAttribute('aria-label', name + '. Next round');
    feedback.textContent = '';
    const words = (before.checked ? numberName(index + 1) + '. ' : '') + name + '.';
    byId('message').textContent = words;
    // The first call runs directly in the Start tap for iPhone Safari.
    speak(words);
    if (table.classList.contains('revealed')) {
      reveal();
      return;
    }
    deadline = performance.now() + remaining;
    timeout = setTimeout(reveal, remaining);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation = progress.animate([
        { transform: 'scaleX(' + remaining / delay + ')' },
        { transform: 'scaleX(0)' }
      ], { duration: remaining, fill: 'forwards' });
    }
  }

  function nextCard() {
    advancing = false;
    options.disabled = false;
    table.classList.remove('revealed');
    index = draw();
    remaining = delay;
    play();
  }

  center.addEventListener('click', () => {
    if (advancing) return;
    stopClock();
    if (!after.checked) {
      stopSpeech();
      nextCard();
      return;
    }
    advancing = true;
    options.disabled = true;
    feedback.textContent = index + 1;
    byId('message').textContent = 'Position ' + (index + 1);
    // If tapped early, let the card name finish before saying its position.
    speak(numberName(index + 1) + '.', nextCard);
  });

  function showSetup(show) {
    document.querySelector('main').classList.toggle('settings', show && index !== -1);
    setup.hidden = !show;
    table.hidden = footer.hidden = options.hidden = show;
  }

  function pause() {
    if (table.hidden) { stopSpeech(); return; }
    remaining = Math.max(0, deadline - performance.now());
    stopClock();
    stopSpeech();
    showSetup(true);
    start.textContent = advancing ? 'Next card' : 'Resume game';
  }

  options.addEventListener('click', () => {
    pause();
    (voice.disabled || !synth ? before : voice).focus({ preventScroll: true });
  });
  start.addEventListener('click', () => {
    if (!deck) return loadDeck();
    stopSpeech();
    if (!voices.length) refreshVoices();
    showSetup(false);
    if (index === -1 || advancing) nextCard();
    else play();
    center.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  window.addEventListener('pagehide', pause);
  loadDeck();
})();
