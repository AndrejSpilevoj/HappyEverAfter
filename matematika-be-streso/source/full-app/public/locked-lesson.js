const page = document.getElementById('locked-lesson');
const unlock = document.getElementById('lesson-unlock');
const codeInput = document.getElementById('lesson-code');
const unlockButton = unlock.querySelector('button');
const codeStatus = document.getElementById('lesson-code-status');
let selection;

codeInput.addEventListener('input', () => {
  selection = undefined;
  codeStatus.textContent = '';
  unlockButton.textContent = 'Atidaryti pamoką';
});
unlock.addEventListener('submit', async event => {
  event.preventDefault();
  if (unlockButton.disabled) return;
  const code = codeInput.value;
  unlockButton.disabled = codeInput.readOnly = true;
  try {
    const response = await fetch('/api/lesson-payments/redeem',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code,lesson:page.dataset.lesson,target:selection}),
    });
    if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Pabandykite dar kartą.');
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    if (result.destination) {
      location.replace(result.destination);
      return;
    }
    const target = result.choices[0];
    if (!target) throw new Error('Šiuo kodu šios pamokos atidaryti negalite.');
    selection = target.id;
    codeStatus.textContent = 'Kodas bus susietas su šiuo pasirinkimu: '+target.title+'.';
    unlockButton.textContent = 'Patvirtinti ir atidaryti';
  } catch (error) {
    codeStatus.textContent = error.message;
  } finally {
    unlockButton.disabled = codeInput.readOnly = false;
  }
});

function normalize(value) {
  return value.trim().toLowerCase().replace(/[−–﹣－]/g,'-').replaceAll('≦','≤').replaceAll('≧','≥').replaceAll(',','.').replace(/\s*\/\s*/g,'/');
}
function ratio(value) {
  const parts = value.split('/');
  if (parts.length > 2 || !parts.every(part => /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(part))) return null;
  const decimal = part => [BigInt(part.replace('.','')), 10n ** BigInt((part.split('.')[1] || '').length)];
  const [n,d] = decimal(parts[0]);
  const [p,t] = decimal(parts[1] || '1');
  return p === 0n ? null : [n*t,d*p];
}
function correct(value, answer) {
  const actual = normalize(value);
  const expected = normalize(answer);
  if (!actual) return false;
  const compact = text => text.replace(/\s/g,'').replaceAll('>=','≥').replaceAll('<=','≤');
  if (/^[[(]/.test(expected)) return compact(actual).replace(/^x∈/,'') === compact(expected);
  if (/^[≥≤<>=]$/.test(expected)) return compact(actual) === compact(expected);
  if (/^x\s*[≥≤<>]/.test(expected)) {
    const relation = text => compact(text).replace(/^([+-]?\d+)([≥≤<>])x$/, (_,n,sign) =>
      'x'+({'≤':'≥','≥':'≤','<':'>','>':'<'})[sign]+n)
      .replace(/^x([≥≤<>])([+-]?\d+)$/, (_,sign,n) => 'x'+sign+Number(n));
    return relation(actual) === relation(expected);
  }
  const a = ratio(actual), b = ratio(expected);
  return a && b ? a[0]*b[1] === a[1]*b[0] : actual === expected;
}

const selfCheck = document.getElementById('lesson-self-check');
const retry = document.getElementById('lesson-retry');
const answers = [...selfCheck.querySelectorAll('input')];

for (const group of selfCheck.querySelectorAll('[data-pad]')) {
  const pad = JSON.parse(group.dataset.pad);
  import('/quiz-keys.js?v=1').then(({attachKeys}) => {
    attachKeys(group, group.closest('.locked-question').querySelector('input'), pad);
  }).catch(() => { group.textContent = pad.note; });
}

function clearResult(input) {
  input.removeAttribute('aria-invalid');
  const question = input.closest('.locked-question');
  delete question.dataset.result;
  question.querySelector('.locked-result').textContent = '';
}

selfCheck.addEventListener('input', ({target}) => {
  if (!answers.includes(target)) return;
  clearResult(target);
});

retry.addEventListener('click', () => {
  selfCheck.reset();
  for (const input of answers) clearResult(input);
  retry.hidden = true;
  answers[0]?.focus();
});

selfCheck.addEventListener('submit', event => {
  event.preventDefault();
  let allCorrect = true;
  for (const input of answers) {
    const passed = correct(input.value,input.dataset.answer);
    const question = input.closest('.locked-question');
    input.setAttribute('aria-invalid',String(!passed));
    question.dataset.result = passed ? 'correct' : 'incorrect';
    const result = question.querySelector('.locked-result');
    result.textContent = passed ? 'Teisingai!' : 'Kaip spręsti? ' + result.dataset.steps;
    allCorrect &&= passed;
  }
  retry.hidden = allCorrect;
});
