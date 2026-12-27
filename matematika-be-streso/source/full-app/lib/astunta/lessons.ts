import topics from '../grade8-topics.json';
import vectors from './vektoriai';
import geometry from './plokstumos';
import solids from './erdviniai';
import data from './duomenys';

const banks: Record<string, typeof vectors> = {
  vektoriai: vectors, plokstumos: geometry, erdviniai: solids, duomenys: data,
};
export const partTwoTitles = Object.fromEntries(topics.map(t => [t.id, t.title]));

// Load questions only on demand. Saved teacher revisions take precedence in
// the bank service. No textbook pages or draft text in the preview defaults.
export const partTwoLessons = Object.fromEntries(topics.flatMap(topic =>
  topic.lessons.map(({path, title}, index) => {
    const slug = path.split('/').at(-1)!;
    return [slug, {
      title, blocks: [title, topic.title],
      get questions() { return banks[topic.id](index + 1); },
    }] as const;
  })
));
