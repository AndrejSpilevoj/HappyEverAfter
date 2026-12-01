function solve(expression: string, answer: string, hint: string, solution: string) {
  return { expression: 'Išspręsk nelygybę ' + expression + '.', answer, hint, solution };
}

const reverse = 'Dalijant iš neigiamo skaičiaus, nelygybės ženklas apsiverčia.';
const tiers = [
  [solve('3x > 6', 'x > 2', 'Abi puses padalyk iš 3.', '3x > 6. Padaliję abi puses iš 3 gauname x > 2.'),
   solve('2x < 8', 'x < 4', 'Abi puses padalyk iš 2.', '2x < 8. Padaliję abi puses iš 2 gauname x < 4.'),
   solve('4x ≥ 12', 'x ≥ 3', 'Abi puses padalyk iš 4.', '4x ≥ 12. Padaliję abi puses iš 4 gauname x ≥ 3.')],
  ...[
    (n: number) => solve(`4x < x + ${3*n}`, `x < ${n}`, 'Iš abiejų pusių atimk x.', `Gauname 3x < ${3*n}. Padaliję abi puses iš 3, gauname x < ${n}.`),
    (n: number) => solve(`5x + 2 > 3x + ${2*n+2}`, `x > ${n}`, 'Iš abiejų pusių atimk 3x, tada atimk 2.', `2x + 2 > ${2*n+2}, todėl 2x > ${2*n}. Padaliję abi puses iš 2, gauname x > ${n}.`),
    (n: number) => solve(`−2x < x + ${3*n}`, `x > −${n}`, 'Atimk x iš abiejų pusių. Prisimink, kas nutinka ženklui dalijant iš −3.', `Gauname −3x < ${3*n}. ${reverse} Padaliję iš −3 gauname x > −${n}.`),
    (n: number) => solve(`x + ${2*n} ≥ 3x`, `x ≤ ${n}`, 'Iš abiejų pusių atimk 3x, tada atimk pastovųjį dėmenį.', `−2x + ${2*n} ≥ 0, todėl −2x ≥ −${2*n}. ${reverse} Gauname x ≤ ${n}.`),
    (n: number) => solve(`2(x + 2) < x + ${n+4}`, `x < ${n}`, 'Iš 2 padaugink abu dėmenis skliaustuose.', `2x + 4 < x + ${n+4}. Iš abiejų pusių atėmę x ir 4, gauname x < ${n}.`),
    (n: number) => solve(`−2(x − 4) < x + ${3*n+8}`, `x > −${n}`, 'Išskleisk skliaustus. Kokia yra −2 ir −4 sandauga?', `−2x + 8 < x + ${3*n+8}. Atėmę x ir 8, gauname −3x < ${3*n}. ${reverse} Gauname x > −${n}.`),
    (n: number) => solve(`3(x + 1) > x + ${2*n+3}`, `x > ${n}`, 'Išskleisk skliaustus ir surink x narius kairėje pusėje.', `3x + 3 > x + ${2*n+3}. Atėmę x ir 3, gauname 2x > ${2*n}. Padaliję abi puses iš 2, gauname x > ${n}.`),
    (n: number) => ({
      expression: `Išspręsk nelygybę 3x + 1 < x + ${2*n+1}. Koks didžiausias sveikasis sprendinys?`,
      answer: String(n-1),
      hint: 'Pirmiausia rask viršutinę ribą. Ar pati riba tinka?',
      solution: `Atėmę x ir 1, gauname 2x < ${2*n}, taigi x < ${n}. Riba ${n} netinka, todėl didžiausias sveikasis sprendinys yra ${n-1}.`,
    }),
    (n: number) => ({
      expression: `Išspręsk nelygybę −2(x − 3) < x + ${3*n+6}. Koks mažiausias sveikasis sprendinys?`,
      answer: String(1-n),
      hint: 'Išskleisk skliaustus, išspręsk nelygybę ir patikrink, ar pati riba tinka.',
      solution: `−2x + 6 < x + ${3*n+6}. Atėmę x ir 6, gauname −3x < ${3*n}. ${reverse} Gauname x > −${n}. Mažiausias sveikasis sprendinys yra ${1-n}.`,
    }),
  ].map(make => [2,3,4,5,6].map(make)),
];

export const nelygybes8Seed = { tiers: tiers.map(questions => ({count: 1, questions})) };
