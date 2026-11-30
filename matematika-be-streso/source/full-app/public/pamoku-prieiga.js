let topics = [];
const params = new URLSearchParams(location.search);
const purchase = document.getElementById('purchase');
const grade = purchase.elements.namedItem('grade');
const topicList = document.getElementById('purchase-topics');
const selection = document.getElementById('selection');
const terms = document.getElementById('terms');
const selectedLessons = document.getElementById('selected-lessons');
const checkoutFields = document.getElementById('checkout-fields');
const checkout = document.getElementById('checkout');
const studentEmail = document.getElementById('student-email');
let checkoutAction = 'checkout';
let checkoutReady = false;
let submitting = false;
let offer;
let selectedOption;
const lessonChoices = new Map();

function updateSummary() {
  terms.hidden = !offer;
  terms.textContent = offer ? grade.value + ' klasė · ' + offer.summary : '';
  selectedLessons.hidden = lessonChoices.size < 2;
  selectedLessons.replaceChildren();
  if (!selectedLessons.hidden) {
    for (const lesson of lessonChoices.values()) {
      const item = document.createElement('li');
      item.textContent = lesson.title;
      selectedLessons.append(item);
    }
  }
  checkoutFields.hidden = !(offer && checkoutReady);
  checkout.disabled = checkoutFields.hidden || submitting;
}

function selectOffer(option, nextOffer) {
  for (const lesson of lessonChoices.values()) lesson.button.setAttribute('aria-pressed', 'false');
  lessonChoices.clear();
  selectedOption?.setAttribute('aria-pressed', 'false');
  selectedOption = option;
  selectedOption?.setAttribute('aria-pressed', 'true');
  offer = nextOffer;
  updateSummary();
}

function toggleLesson(button, title, choice) {
  selectedOption?.setAttribute('aria-pressed', 'false');
  selectedOption = undefined;
  if (lessonChoices.delete(choice.id)) {
    button.setAttribute('aria-pressed', 'false');
  } else {
    lessonChoices.set(choice.id, {button, title, choice});
    button.setAttribute('aria-pressed', 'true');
  }
  const count = lessonChoices.size;
  offer = lessonChoices.values().next().value?.choice;
  if (count > 1) {
    offer = {
      kind: 'lessons', id: [...lessonChoices.keys()].join(','),
      summary: 'Pasirinktos pamokos (' + count + ') · ' + count + ' € · 72 val.',
    };
  }
  updateSummary();
}

function offerButton(label, price, nextOffer) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'purchase-option';
  button.dataset.offer = nextOffer.kind + ':' + nextOffer.id;
  button.setAttribute('aria-pressed', 'false');
  const title = document.createElement('span');
  title.textContent = label;
  const amount = document.createElement('strong');
  amount.textContent = price;
  button.append(title, amount);
  button.addEventListener('click', () => {
    if (nextOffer.kind === 'lesson') {
      toggleLesson(button, label, nextOffer);
      return;
    }
    if (nextOffer.kind === 'grade') {
      topicList.querySelectorAll('details[open]').forEach(item => { item.open = false; });
    }
    selectOffer(button, nextOffer);
  });
  return button;
}

function updateTopics() {
  selection.hidden = !grade.value;
  topicList.replaceChildren();
  selectOffer(undefined, undefined);
  if (!grade.value) return;

  for (const topic of topics.filter(entry => String(entry.grade) === grade.value)) {
    const details = document.createElement('details');
    details.setAttribute('name', 'purchase-topic');
    details.dataset.topic = topic.id;
    const heading = document.createElement('summary');
    heading.textContent = topic.name;
    const options = document.createElement('div');
    options.className = 'purchase-options';
    options.append(offerButton('Paskelbtos temos pamokos', '5 €', {
      kind: 'topic', id: topic.id, summary: topic.name + ' · Paskelbtos temos pamokos · 5 € · 7 dienos',
    }));
    topic.lessons.forEach((title, index) => {
      if (!title) return;
      options.append(offerButton(title, '1 €', {
        kind: 'lesson', id: topic.id + '-' + (index + 1), summary: topic.name + ' · ' + title + ' · 1 € · 72 val.',
      }));
    });
    details.append(heading, options);
    details.addEventListener('toggle', () => {
      if (details.open && selectedOption && !details.contains(selectedOption)) selectOffer(undefined, undefined);
    });
    topicList.append(details);
  }
  topicList.append(offerButton('Paskelbtos klasės pamokos', '20 €', {
    kind: 'grade', id: grade.value, summary: 'Paskelbtos klasės pamokos · 20 € · 3 mėn.',
  }));
}

document.getElementById('grade-choice').addEventListener('change', updateTopics);

async function loadBooking() {
  const fieldset = document.getElementById('grade-choice');
  try {
    const response = await fetch('/api/lesson-publication/booking', {cache: 'no-store'});
    if (!response.ok) throw new Error();
    ({topics} = await response.json());
  } catch {
    checkoutStatus.textContent = 'Nepavyko įkelti pamokų. Atnaujinkite puslapį.';
    return;
  }
  if (!topics.length) {
    if (!params.has('mokejimas')) checkoutStatus.textContent = 'Šiuo metu pamokų įsigyti negalima.';
    return;
  }
  fieldset.hidden = false;
  for (const radio of fieldset.querySelectorAll('input')) {
    radio.disabled = !topics.some(topic => String(topic.grade) === radio.value);
    radio.closest('label').hidden = radio.disabled;
  }
  // Existing topic and lesson links open the corresponding list and restore the choice.
  const linkedTopic = topics.find(topic => topic.id === params.get('tema')) ??
    (!params.has('tema') && (params.has('pamoka') || params.get('planas') === 'tema') ? topics.find(topic => topic.id === 'saknu') : undefined);
  if (linkedTopic) grade.value = String(linkedTopic.grade);
  else if (topics.some(topic => String(topic.grade) === params.get('klase'))) grade.value = params.get('klase');
  updateTopics();
  if (linkedTopic) {
    const details = topicList.querySelector('[data-topic="' + linkedTopic.id + '"]');
    details.open = true;
    const lessonNumber = Number(params.get('pamoka'));
    if (params.get('planas') === 'tema') details.querySelector('[data-offer^="topic:"]').click();
    else if (Number.isInteger(lessonNumber) && linkedTopic.lessons[lessonNumber - 1]) {
      details.querySelector('[data-offer="lesson:' + linkedTopic.id + '-' + lessonNumber + '"]').click();
    }
  } else if (grade.value && params.get('planas') === 'kursas') {
    topicList.querySelector('[data-offer^="grade:"]').click();
  } else if (grade.value && params.has('pamokos')) {
    const ids = new Set(params.get('pamokos').split(','));
    const matching = [...topicList.querySelectorAll('[data-offer^="lesson:"]')]
      .filter(button => ids.has(button.dataset.offer.slice('lesson:'.length)));
    if (matching.length && matching.length === ids.size) {
      matching[0].closest('details').open = true;
      matching.forEach(button => button.click());
    }
  }
  if (!params.has('mokejimas')) checkoutStatus.textContent = 'Apmokėjimas dar ruošiamas.';
  await showCheckout();
}

async function paymentRequest(action, body) {
  const response = await fetch('/api/lesson-payments/' + action, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Nepavyko. Bandykite dar kartą.');
  return data;
}
const checkoutStatus = document.getElementById('checkout-status');
async function showCheckout() {
  try {
    if (params.get('sandbox') === '1') {
      const response = await fetch('/api/lesson-payments/live-checkout?sandbox=1', {cache: 'no-store'});
      if (response.ok && (await response.json()).sandbox) {
        checkoutAction = 'live-checkout?sandbox=1';
        checkout.textContent = 'Bandomasis mokėjimas';
        checkoutReady = true;
        updateSummary();
        checkoutStatus.textContent = 'Stripe bandymas. Pinigai nenuskaičiuojami.';
      } else {
        checkoutStatus.textContent = 'Bandomasis mokėjimas pasiekiamas prisijungus mokytojui ir prijungus el. paštą.';
      }
      return;
    }
    const liveResponse = await fetch('/api/lesson-payments/live-checkout', {cache: 'no-store'});
    if (liveResponse.ok && (await liveResponse.json()).live) {
      checkoutAction = 'live-checkout';
      checkout.textContent = 'Mokėti';
      checkoutReady = true;
      updateSummary();
      if (!params.has('mokejimas')) checkoutStatus.textContent = '';
      return;
    }
    const response = await fetch('/api/lesson-payments/status', {cache: 'no-store'});
    if (response.ok && (await response.json()).sandbox) {
      checkoutReady = true;
      updateSummary();
      checkoutStatus.textContent = 'Bandomasis režimas. Tikri mokėjimai nepriimami.';
    }
  } catch {}
}
loadBooking();
purchase.addEventListener('submit', async event => {
  event.preventDefault();
  if (!offer || !checkoutReady || submitting) return;
  submitting = true;
  updateSummary();
  try {
    const {kind, id} = offer;
    const {url} = await paymentRequest(checkoutAction, {kind, id, studentEmail: studentEmail.value.trim()});
    location.assign(url);
  } catch (error) {
    checkoutStatus.textContent = error.message;
    submitting = false;
    updateSummary();
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    submitting = false;
    updateSummary();
  }
});
if (params.get('mokejimas') === 'laukiama') {
  checkoutStatus.textContent = 'Laukiame mokėjimo patvirtinimo. Patvirtinus atsiųsime prieigą el. paštu.';
}
const codeInput = document.getElementById('code');
const redeemStatus = document.getElementById('redeem-status');
async function redeem() {
  try {
    const {destination} = await paymentRequest('redeem', {code: codeInput.value});
    location.replace(destination);
  } catch (error) {
    redeemStatus.textContent = error.message;
  }
}
document.getElementById('redeem').addEventListener('submit', event => {
  event.preventDefault();
  redeem();
});
const incoming = /^#kodas=([A-F0-9]{32})$/.exec(location.hash);
if (incoming) {
  history.replaceState(null, '', location.pathname + location.search + '#kodas');
  codeInput.value = incoming[1];
  redeem();
}
