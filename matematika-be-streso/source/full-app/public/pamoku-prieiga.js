const topics = [
  {
    "id": "saknu",
    "name": "Kvadratinės ir kubinės šaknys",
    "lessons": [
      "Kvadratinė šaknis",
      "Kubinė šaknis",
      "Iracionalieji skaičiai",
      "Šaknų palyginimas",
      null,
      "Šaknis iš sandaugos",
      "Šaknis iš trupmenos",
      "Dauginamojo iškėlimas ir įkėlimas",
      "Skaitiniai reiškiniai su šaknimis",
      "Raidiniai reiškiniai su šaknimis"
    ],
    "grade": 8
  },
  {
    "id": "aibiu",
    "name": "Skaičių aibės",
    "lessons": [
      "2.1. Skaičių aibės",
      "2.2. Skaičių aibės poaibis",
      "2.3. Realieji skaičiai",
      "2.4. Veiksmai su realiaisiais skaičiais"
    ],
    "grade": 8
  },
  {
    "id": "laipsniu",
    "name": "Laipsniai",
    "lessons": [
      "2.1. Keliame kvadratu ir kubu",
      "2.2. Laipsnis su natūraliuoju rodikliu",
      "2.3. Dauginame ir dalijame laipsnius su vienodais pagrindais",
      "2.4. Dauginame ir dalijame laipsnius su vienodais rodikliais",
      "2.5. Laipsnį keliame laipsniu",
      "2.6. Laipsnis su sveikuoju neigiamuoju rodikliu",
      "2.7. Laipsnio su sveikuoju neigiamuoju rodikliu savybės",
      "2.8. Standartinė skaičiaus išraiška"
    ],
    "grade": 7
  },
  {
    "id": "procentai",
    "name": "Procentai",
    "lessons": [
      "3.1. Ieškome, kiek procentų pakito dydis",
      "3.2. Ieškome dydžio, kai žinoma jo pradinė vertė ir pokytis procentais",
      "3.3. Paprastosios palūkanos",
      "3.4. Sudėtinės palūkanos",
      "3.5. Sudėtiniai procentai"
    ],
    "grade": 7
  },
  {
    "id": "nelygybes",
    "name": "Nelygybės",
    "lessons": [
      "4.1. Skaičių palyginimas",
      "4.2. Skaičių intervalai",
      "4.3. Prie abiejų nelygybės pusių pridedame arba iš jų atimame tą patį skaičių",
      "4.4. Abi nelygybės puses dauginame arba dalijame iš to paties skaičiaus",
      "4.5. Nelygybės sprendinys",
      "4.6. Sprendžiame vieno žingsnio nelygybes",
      "4.7. Sprendžiame paprastas nelygybes",
      "4.8. Sprendžiame sudėtingesnes nelygybes",
      "4.9. Dviejų nelygybių su vienu nežinomuoju sistema",
      "4.10. Dvigubųjų nelygybių sprendimas",
      "4.11. Sprendžiame tekstinius uždavinius"
    ],
    "grade": 7
  },
  {
    "id": "priklausomybes",
    "name": "Atvirkštinis proporcingumas",
    "lessons": [
      "5.1. Tarpusavyje susiję dydžiai",
      "5.2. Atvirkščiai proporcingi dydžiai",
      "5.3. Atvirkščiai proporcingų dydžių priklausomybės grafikas",
      "5.4. Tekstinių uždavinių sprendimas"
    ],
    "grade": 7
  },
  {
    "id": "tieses",
    "name": "Tiesės",
    "lessons": [
      "6.1. Taškas ir tiesė",
      "6.2. Susikertančiosios tiesės",
      "6.3. Lygiagrečiosios tiesės",
      "6.4. Dviejų tiesių lygiagretumo požymiai",
      "6.5. Kampų, susidariusių dvi lygiagrečiąsias tieses perkirtus kirstine, savybės"
    ],
    "grade": 7
  },
  {
    "id": "daugiakampiai",
    "name": "Trikampiai ir keturkampiai",
    "lessons": [
      "Trikampių rūšys",
      "Trikampio aukštinės",
      "Trikampio pusiaukraštinės",
      "Trikampio pusiaukampinės",
      "Lygiagretainis",
      "Stačiakampis",
      "Rombas",
      "Kvadratas",
      "Trapecija",
      "Lygiašonė ir stačioji trapecijos",
      "Daugiakampių postūmis koordinačių plokštumoje"
    ],
    "grade": 7
  },
  {
    "id": "plotai",
    "name": "Daugiakampių plotai",
    "lessons": [
      "Stačiakampio, kvadrato ir stačiojo trikampio plotas",
      "Trikampio ploto formulė",
      "Lygiagretainio plotas",
      "Rombo plotas",
      "Trapecijos plotas"
    ],
    "grade": 7
  },
  {
    "id": "apskritimai",
    "name": "Apskritimas ir skritulys",
    "lessons": [
      "Apskritimas, spindulys, styga ir skersmuo",
      "Apskritimo ilgis",
      "Apskritimo lankas ir jo ilgis",
      "Skritulys ir jo dalių plotas"
    ],
    "grade": 7
  },
  {
    "id": "briaunainiai",
    "name": "Prizmės ir piramidės",
    "lessons": [
      "Tiesės ir plokštumos erdvėje",
      "Stačioji prizmė ir jos paviršius",
      "Stačiosios prizmės tūris",
      "Piramidė ir jos sandara",
      "Taisyklingoji piramidė"
    ],
    "grade": 7
  },
  {
    "id": "sukiniai",
    "name": "Ritinys ir kūgis",
    "lessons": [
      "Ritinys",
      "Ritinio paviršiaus plotas ir tūris",
      "Kūgis",
      "Kūgio paviršiaus plotas ir tūris"
    ],
    "grade": 7
  },
  {
    "id": "statistika",
    "name": "Statistinis tyrimas",
    "lessons": [
      "Populiacija ir tyrimo klausimas",
      "Imtis ir paprastoji atsitiktinė atranka",
      "Sisteminė ir sluoksninė atranka",
      "Statistinis kintamasis",
      "Skritulinė diagrama"
    ],
    "grade": 7
  }
];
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
    options.append(offerButton('Visa tema', '5 €', {
      kind: 'topic', id: topic.id, summary: topic.name + ' · Visa tema · 5 € · 7 dienos',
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
  topicList.append(offerButton('Pilnas kursas', '20 €', {
    kind: 'grade', id: grade.value, summary: 'Pilnas kursas · 20 € · 3 mėn.',
  }));
}

document.getElementById('grade-choice').addEventListener('change', updateTopics);

// Existing topic and lesson links open the corresponding list and restore the choice.
const linkedTopic = topics.find(topic => topic.id === params.get('tema')) ??
  (!params.has('tema') && (params.has('pamoka') || params.get('planas') === 'tema') ? topics[0] : undefined);
if (linkedTopic) grade.value = String(linkedTopic.grade);
else if (['7', '8'].includes(params.get('klase'))) grade.value = params.get('klase');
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
  if (matching.length) {
    matching[0].closest('details').open = true;
    matching.forEach(button => button.click());
  }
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
showCheckout();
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
