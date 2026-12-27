type Pair = [number, number];

const combine = ([a, b]: Pair) => ({
  expression: `√${a} · √${b} = √□. Įrašyk pošaknį.`,
  answer: String(a*b),
  hint: 'Abi šaknys kvadratinės. Sudaugink pošaknius.',
  solution: `√${a} · √${b} = √(${a} · ${b}) = √${a*b}.`,
});

const evaluate = ([a, b]: Pair) => ({
  expression: `√${a} · √${b} = □`,
  answer: String(Math.sqrt(a*b)),
  hint: 'Pirmiausia sudaugink pošaknius. Gausi pažįstamą skaičiaus kvadratą.',
  solution: `√${a} · √${b} = √(${a} · ${b}) = √${a*b} = ${Math.sqrt(a*b)}.`,
});

const missing = ([a, b]: Pair) => ({
  expression: `√${a} · √□ = √${a*b}. Įrašyk trūkstamą pošaknį.`,
  answer: String(b),
  hint: `Iš kokio skaičiaus padauginus ${a} gaunamas ${a*b}?`,
  solution: `Pošaknių sandauga turi būti ${a*b}. Dalijame: ${a*b} : ${a} = ${b}.`,
});

const sameIndex = (a: number, b: number, squareFirst: boolean) => {
  const valid = `√${a} · √${b}`;
  const mixed = `∛${a} · √${b}`;
  const answer = squareFirst ? '1' : '2';
  return {
    expression: `Kurią sandaugą galima sujungti po vienu šaknies ženklu? 1) ${squareFirst ? valid : mixed}; 2) ${squareFirst ? mixed : valid}. Įrašyk 1 arba 2.`,
    answer,
    hint: 'Palygink abiejų šaknų rodiklius.',
    solution: `Tinka ${answer} variantas. Abi šaknys kvadratinės, todėl ${valid} = √${a*b}. Kitoje sandaugoje šaknų rodikliai skiriasi.`,
  };
};

const tiers = [
  [sameIndex(2, 8, true), sameIndex(3, 5, false), sameIndex(4, 9, true), sameIndex(5, 2, false), sameIndex(3, 4, true)],
  ([[2,3],[2,4],[2,5],[3,3],[3,4]] as Pair[]).map(combine),
  ([[3,5],[4,4],[4,5],[3,6],[4,6]] as Pair[]).map(combine),
  ([[5,5],[5,6],[4,8],[6,6],[5,8]] as Pair[]).map(combine),
  ([[6,7],[6,8],[7,7],[6,9],[7,8]] as Pair[]).map(combine),
  ([[7,9],[8,8],[8,9],[8,10],[9,9]] as Pair[]).map(combine),
  ([[2,8],[4,9],[3,12],[2,2],[5,20]] as Pair[]).map(evaluate),
  ([[2,18],[3,27],[2,32],[4,16],[8,18]] as Pair[]).map(evaluate),
  ([[2,50],[4,25],[2,72],[13,13],[2,98]] as Pair[]).map(evaluate),
  ([[3,8],[6,7],[8,9]] as Pair[]).map(missing),
];

export const productRootSeed = {tiers: tiers.map(questions => ({count:1, questions}))};
