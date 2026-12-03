const params = new URLSearchParams(location.search);
const products = {
  lesson: {quantity:1, price:1, label:'Viena pamoka'},
  topic: {quantity:0, price:5, label:'Visos vienos temos pamokos'},
  grade: {quantity:0, price:20, label:'Visos klasės pamokos'},
};
const checkout = document.getElementById('checkout');
const checkoutStatus = document.getElementById('checkout-status');
const summary = document.getElementById('code-order');
const price = document.getElementById('code-total');
const options = [...document.querySelectorAll('[data-kind]')];
const money = total => total.toLocaleString('lt-LT') + ' €';
let checkoutAction;
let submitting = false;

function render() {
  const count = Object.values(products).reduce((sum,item) => sum+item.quantity,0);
  const total = Object.values(products).reduce((sum,item) => sum+item.quantity*item.price,0);
  for (const option of options) {
    const product = products[option.dataset.kind];
    option.querySelector('output').value = product.quantity;
    option.querySelector('[data-step="-1"]').disabled = !product.quantity;
    option.querySelector('[data-step="1"]').disabled = count >= 30;
  }
  summary.replaceChildren(...Object.values(products).filter(item => item.quantity).map(item => {
    const line = document.createElement('li');
    line.textContent = item.quantity+' × '+item.label+' · '+money(item.quantity*item.price);
    return line;
  }));
  price.textContent = money(total);
  checkout.disabled = !checkoutAction || !count || submitting;
}
render();

document.getElementById('purchase').addEventListener('click', event => {
  const button = event.target.closest('[data-step]');
  if (!button || button.disabled) return;
  products[button.closest('[data-kind]').dataset.kind].quantity += Number(button.dataset.step);
  render();
});

async function paymentRequest(action, body) {
  const response = await fetch('/api/lesson-payments/' + action, {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Nepavyko. Bandykite dar kartą.');
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Nepavyko. Bandykite dar kartą.');
  return data;
}

async function startCheckout() {
  const waiting = params.get('mokejimas') === 'laukiama';
  if (waiting) checkoutStatus.textContent = 'Patvirtinus mokėjimą, kodus atsiųsime el. paštu.';
  try {
    const catalog = await fetch('/api/lesson-publication/booking',{cache:'no-store'});
    if (!catalog.ok) throw new Error();
    if (!(await catalog.json()).topics.length) {
      if (!waiting) checkoutStatus.textContent = 'Šiuo metu prieigos kodų įsigyti negalima.';
      return;
    }
    const sandbox = params.get('sandbox') === '1';
    const action = 'live-checkout' + (sandbox ? '?sandbox=1' : '');
    const response = await fetch('/api/lesson-payments/'+action,{cache:'no-store'});
    if (response.ok && (await response.json())[sandbox ? 'sandbox' : 'live']) {
      checkoutAction = action;
    } else if (!sandbox) {
      const test = await fetch('/api/lesson-payments/status',{cache:'no-store'});
      if (test.ok && (await test.json()).sandbox) checkoutAction = 'checkout';
    }
    if (!waiting) checkoutStatus.textContent = !checkoutAction ? 'Apmokėjimas dar ruošiamas.' :
      checkoutAction !== 'live-checkout' ? 'Bandomasis mokėjimas. Pinigai nenuskaičiuojami.' : '';
    render();
  } catch {
    if (!waiting) checkoutStatus.textContent = 'Nepavyko įkelti mokėjimo. Atnaujinkite puslapį.';
  }
}
startCheckout();

document.getElementById('purchase').addEventListener('submit',async event => {
  event.preventDefault();
  if (checkout.disabled) return;
  submitting = true;
  render();
  try {
    const quantities = Object.fromEntries(Object.entries(products).map(([kind,item]) => [kind,item.quantity]));
    const {url} = await paymentRequest(checkoutAction,{kind:'codes',quantities});
    location.assign(url);
  } catch (error) {
    checkoutStatus.textContent = error.message;
    submitting = false;
    render();
  }
});
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  submitting = false;
  render();
});

const codeInput = document.getElementById('code');
const targetField = document.getElementById('code-target');
const choice = document.getElementById('code-choice');
const redeemButton = document.getElementById('redeem-button');
const redeemStatus = document.getElementById('redeem-status');

function resetTarget() {
  targetField.hidden = true;
  choice.required = false;
  choice.replaceChildren();
  redeemButton.textContent = 'Atidaryti';
  redeemStatus.textContent = '';
}
codeInput.addEventListener('input',resetTarget);
async function redeem() {
  redeemButton.disabled = true;
  const code = codeInput.value;
  try {
    const {destination,choices} = await paymentRequest('redeem',{code,target:choice.value||undefined});
    if (codeInput.value !== code) return;
    if (destination) {
      location.replace(destination);
      return;
    }
    if (!choices.length) {
      redeemStatus.textContent = 'Šiuo metu nėra paskelbtų pamokų, kurias galėtumėte atidaryti šiuo kodu.';
      return;
    }
    const placeholder = new Option('Pasirinkite','');
    choice.replaceChildren(placeholder,...choices.map(item => new Option(item.title,item.id)));
    choice.required = true;
    targetField.hidden = false;
    redeemButton.textContent = 'Patvirtinti ir atidaryti';
    redeemStatus.textContent = '';
    choice.focus();
  } catch (error) {
    if (codeInput.value === code) redeemStatus.textContent = error.message;
  } finally {
    redeemButton.disabled = false;
  }
}
document.getElementById('redeem').addEventListener('submit', event => {
  event.preventDefault();
  if (!redeemButton.disabled) redeem();
});
const incoming = /^#kodas=([A-F0-9]{32})$/.exec(location.hash);
if (incoming) {
  history.replaceState(null,'',location.pathname+location.search+'#kodas');
  codeInput.value = incoming[1];
  redeem();
}
