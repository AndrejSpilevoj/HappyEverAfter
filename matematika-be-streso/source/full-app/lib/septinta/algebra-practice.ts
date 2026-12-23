import { lesson, task } from './lesson';

export type Examples = Parameters<typeof lesson>[3];
type Exercise = ReturnType<typeof task>;
export type Round = [Exercise, Exercise, Exercise, Exercise, Exercise, Exercise, Exercise, Exercise, Exercise, Exercise];

// Keep the lesson examples intact. The sampler draws one of five alternatives
// for each position independently, so each position must teach the same skill.
export function practice(make: (n: number, examples: Examples) => Round, ...source: Parameters<typeof lesson>) {
  const {title, blocks} = lesson(...source);
  return {title, blocks, questions: [2, 3, 4, 5, 6].flatMap(n => make(n, source[3]))};
}

export function choose(n: number, prompt: string, right: string, wrong: string, hint: string, why: string) {
  const first = n % 2 === 0;
  const option = (text: string) => text.endsWith('?“') ? text : text + '.';
  return task(`${prompt} 1) ${option(first ? right : wrong)} 2) ${option(first ? wrong : right)} Įrašyk 1 arba 2.`,
    first ? 1 : 2, hint, `${why} Teisingo atsakymo numeris – `);
}
