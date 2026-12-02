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
  return value.trim().toLowerCase().replaceAll('−','-').replaceAll(',','.').replace(/\s*\/\s*/g,'/');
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
  const a = ratio(actual), b = ratio(expected);
  return a && b ? a[0]*b[1] === a[1]*b[0] : actual === expected;
}

const selfCheck = document.getElementById('lesson-self-check');
const score = document.getElementById('lesson-score');
const retry = document.getElementById('lesson-retry');
const answers = [...selfCheck.querySelectorAll('input')];

function clearResult(input) {
  input.removeAttribute('aria-invalid');
  const question = input.closest('.locked-question');
  delete question.dataset.result;
  question.querySelector('.locked-result').textContent = '';
}

function clearScore() {
  delete score.dataset.passed;
  score.textContent = '';
}

selfCheck.addEventListener('input', ({target}) => {
  if (!answers.includes(target)) return;
  clearResult(target);
  clearScore();
});

retry.addEventListener('click', () => {
  selfCheck.reset();
  for (const input of answers) clearResult(input);
  clearScore();
  retry.hidden = true;
  answers[0]?.focus();
});

selfCheck.addEventListener('submit', event => {
  event.preventDefault();
  let total = 0;
  for (const input of answers) {
    const passed = correct(input.value,input.dataset.answer);
    const question = input.closest('.locked-question');
    input.setAttribute('aria-invalid',String(!passed));
    question.dataset.result = passed ? 'correct' : 'incorrect';
    question.querySelector('.locked-result').textContent = passed ? 'Teisingai' : 'Neteisingai';
    total += Number(passed);
  }
  const perfect = total === answers.length;
  score.dataset.passed = String(perfect);
  score.textContent = perfect ? '5 iš 5. Oho, šią temą supranti puikiai!' : total+' iš 5.';
  retry.hidden = perfect;
});
