const add = (n: number) => `Pridėk ${n} prie abiejų pusių.`;
const subtract = (n: number) => `Iš abiejų pusių atimk ${n}.`;
const formatNumber = (n: number) => String(n).replace('-', '−');
const divide = (n: number) => `Abi puses padalyk iš ${formatNumber(n)}.`;
const multiply = (n: number) => `Abi puses padaugink iš ${formatNumber(n)}.`;
const reverse = 'Dauginant arba dalijant iš neigiamo skaičiaus, nelygybės ženklo kryptis pasikeičia.';
const keep = 'Nelygybės ženklas nesikeičia.';

type Step = [instruction: string, result: string];

function solve(inequality: string, first: Step, second?: Step, rule = keep) {
  const steps = second ? [first, second] : [first];
  return {
    expression: `Išspręsk nelygybę ${inequality}. Atsakymą pradėk raide x.`,
    answer: steps.at(-1)![1],
    hint: first[0],
    solution: steps.map(([instruction, result], index) => {
      const signRule = index === steps.length - 1 ? ` ${rule}` : '';
      return `${instruction} Gauni ${result}.${signRule}`;
    }).join(' '),
  };
}

function extreme(
  inequality: string, first: Step, second: Step, question: string,
  answer: number, explanation: string, rule = keep,
) {
  const solved = solve(inequality, first, second, rule);
  return {
    expression: `${inequality}. ${question}`,
    answer: formatNumber(answer),
    hint: `${first[0]} Pirmiausia rask visus sprendinius, tada patikrink, ar ribinė reikšmė tinka.`,
    solution: solved.solution + ' ' + explanation,
  };
}

const tiers = [
  [
    solve('x + 3 > 5', [subtract(3), 'x > 2']),
    solve('x − 2 < 4', [add(2), 'x < 6']),
    solve('x + 4 ≤ 9', [subtract(4), 'x ≤ 5']),
    solve('x − 5 ≥ 2', [add(5), 'x ≥ 7']),
    solve('x + 6 < 3', [subtract(6), 'x < −3']),
  ],
  [
    solve('2x > 8', [divide(2), 'x > 4']),
    solve('3x ≤ 15', [divide(3), 'x ≤ 5']),
    solve('x : 2 ≥ 3', [multiply(2), 'x ≥ 6']),
    solve('x : 4 < 2', [multiply(4), 'x < 8']),
    solve('5x ≥ −10', [divide(5), 'x ≥ −2']),
  ],
  [
    solve('2x + 1 > 7', [subtract(1), '2x > 6'], [divide(2), 'x > 3']),
    solve('3x − 2 ≤ 10', [add(2), '3x ≤ 12'], [divide(3), 'x ≤ 4']),
    solve('4x + 3 < 11', [subtract(3), '4x < 8'], [divide(4), 'x < 2']),
    solve('2x − 5 ≥ 5', [add(5), '2x ≥ 10'], [divide(2), 'x ≥ 5']),
    solve('5x + 2 ≤ −8', [subtract(2), '5x ≤ −10'], [divide(5), 'x ≤ −2']),
  ],
  [
    solve('8 < 2 + 3x', [subtract(2), '6 < 3x'], [divide(3), 'x > 2'],
      'Padalijus gaunama 2 < x. Užrašius x kairėje pusėje, ta pati nelygybė yra x > 2.'),
    solve('9 ≥ 2x − 1', [add(1), '10 ≥ 2x'], [divide(2), 'x ≤ 5'],
      'Užrašai 5 ≥ x ir x ≤ 5 reiškia tą patį.'),
    solve('0 > 4 + 2x', [subtract(4), '−4 > 2x'], [divide(2), 'x < −2'],
      'Užrašai −2 > x ir x < −2 reiškia tą patį.'),
    solve('−7 ≤ 3x − 4', [add(4), '−3 ≤ 3x'], [divide(3), 'x ≥ −1'],
      'Užrašai −1 ≤ x ir x ≥ −1 reiškia tą patį.'),
    solve('6 < 4x + 10', [subtract(10), '−4 < 4x'], [divide(4), 'x > −1'],
      'Užrašai −1 < x ir x > −1 reiškia tą patį.'),
  ],
  [
    solve('−2x + 3 < 7', [subtract(3), '−2x < 4'], [divide(-2), 'x > −2'], reverse),
    solve('−3x − 2 ≥ 7', [add(2), '−3x ≥ 9'], [divide(-3), 'x ≤ −3'], reverse),
    solve('5 − x ≤ 2', [subtract(5), '−x ≤ −3'], [divide(-1), 'x ≥ 3'], reverse),
    solve('4 − 2x > −2', [subtract(4), '−2x > −6'], [divide(-2), 'x < 3'], reverse),
    solve('−4x + 1 ≤ 9', [subtract(1), '−4x ≤ 8'], [divide(-4), 'x ≥ −2'], reverse),
  ],
  [
    solve('x : 2 + 3 < 7', [subtract(3), 'x : 2 < 4'], [multiply(2), 'x < 8']),
    solve('x : 3 − 1 ≥ 2', [add(1), 'x : 3 ≥ 3'], [multiply(3), 'x ≥ 9']),
    solve('4 + x : 5 ≤ 2', [subtract(4), 'x : 5 ≤ −2'], [multiply(5), 'x ≤ −10']),
    solve('x : 4 − 2 > −3', [add(2), 'x : 4 > −1'], [multiply(4), 'x > −4']),
    solve('1 + x : 2 ≥ 5', [subtract(1), 'x : 2 ≥ 4'], [multiply(2), 'x ≥ 8']),
  ],
  [
    solve('x : (−2) + 1 > 4', [subtract(1), 'x : (−2) > 3'], [multiply(-2), 'x < −6'], reverse),
    solve('x : (−3) − 2 ≤ 0', [add(2), 'x : (−3) ≤ 2'], [multiply(-3), 'x ≥ −6'], reverse),
    solve('4 + x : (−2) ≥ 6', [subtract(4), 'x : (−2) ≥ 2'], [multiply(-2), 'x ≤ −4'], reverse),
    solve('x : (−4) + 2 < 1', [subtract(2), 'x : (−4) < −1'], [multiply(-4), 'x > 4'], reverse),
    solve('x : (−5) − 1 ≥ −3', [add(1), 'x : (−5) ≥ −2'], [multiply(-5), 'x ≤ 10'], reverse),
  ],
  [
    solve('3(x + 2) > 12', [divide(3), 'x + 2 > 4'], [subtract(2), 'x > 2']),
    solve('2(x − 4) ≤ 6', [divide(2), 'x − 4 ≤ 3'], [add(4), 'x ≤ 7']),
    solve('(x + 5) : 2 < 4', [multiply(2), 'x + 5 < 8'], [subtract(5), 'x < 3']),
    solve('(x − 1) : 3 ≥ −2', [multiply(3), 'x − 1 ≥ −6'], [add(1), 'x ≥ −5']),
    solve('4(x + 1) < −8', [divide(4), 'x + 1 < −2'], [subtract(1), 'x < −3']),
  ],
  [
    solve('−2(x + 3) < 8', [divide(-2), 'x + 3 > −4'], [subtract(3), 'x > −7'], reverse),
    solve('−3(x − 2) ≥ 9', [divide(-3), 'x − 2 ≤ −3'], [add(2), 'x ≤ −1'], reverse),
    solve('(x + 1) : (−2) ≤ 3', [multiply(-2), 'x + 1 ≥ −6'], [subtract(1), 'x ≥ −7'], reverse),
    solve('(x − 4) : (−3) > −2', [multiply(-3), 'x − 4 < 6'], [add(4), 'x < 10'], reverse),
    solve('−4(x − 3) ≤ −8', [divide(-4), 'x − 3 ≥ 2'], [add(3), 'x ≥ 5'], reverse),
  ],
  [
    extreme('2x + 3 ≤ 25', [subtract(3), '2x ≤ 22'], [divide(2), 'x ≤ 11'],
      'Kokia didžiausia x reikšmė?', 11, 'Ženklas ≤ įtraukia 11, todėl didžiausia reikšmė yra 11.'),
    extreme('3x − 2 ≥ 10', [add(2), '3x ≥ 12'], [divide(3), 'x ≥ 4'],
      'Kokia mažiausia x reikšmė?', 4, 'Ženklas ≥ įtraukia 4, todėl mažiausia reikšmė yra 4.'),
    extreme('2x + 1 < 13', [subtract(1), '2x < 12'], [divide(2), 'x < 6'],
      'Koks didžiausias sveikasis sprendinys?', 5, 'Ženklas < reiškia, kad 6 netinka. Didžiausias sveikasis skaičius, mažesnis už 6, yra 5.'),
    extreme('4x − 3 > 5', [add(3), '4x > 8'], [divide(4), 'x > 2'],
      'Koks mažiausias sveikasis sprendinys?', 3, 'Ženklas > reiškia, kad 2 netinka. Mažiausias sveikasis skaičius, didesnis už 2, yra 3.'),
    extreme('6 − 2x ≥ 0', [subtract(6), '−2x ≥ −6'], [divide(-2), 'x ≤ 3'],
      'Kokia didžiausia x reikšmė?', 3, 'Ženklas ≤ įtraukia 3, todėl didžiausia reikšmė yra 3.', reverse),
  ],
];

export const nelygybes7Seed = { tiers: tiers.map(questions => ({count: 1, questions})) };
