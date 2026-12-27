import { lesson } from './lesson';

type Family = Parameters<typeof lesson>[3][number];
type GeometryPractice = {
  intro?: Family;
  warmup: Family;
  recall: Family;
  core?: Family;
  variation: Family;
  apply: Family;
  bridge: Family;
  finish?: Family;
};

export function geometryLesson(
  title: string, opening: string, explanation: string,
  examples: [Family, Family, Family], practice: GeometryPractice,
) {
  // The original three examples also belong to the lesson text.
  const {blocks} = lesson(title, opening, explanation, examples);
  const {
    intro = examples[0], warmup, recall,
    core = examples[1], variation, apply,
    bridge, finish = examples[2],
  } = practice;

  // One of five variants is drawn independently at each position. Revisit
  // two skills with slightly larger inputs, then combine familiar steps.
  const questions = Array.from({length: 5}, (_, i) => [
    intro(3+i), warmup(3+i), recall(3+i), warmup(8+i),
    core(3+i), variation(3+i), apply(3+i), variation(8+i),
    bridge(3+i), finish(4+i),
  ]).flat();
  return {title, blocks, questions};
}
