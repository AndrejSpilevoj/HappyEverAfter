import partTwo from './grade8-topics.json';

export const grade8PartTwoPaths = new Set(partTwo.flatMap(t => t.lessons.map(l => l.path)));

// Published offers and their lesson paths. Keep checkout amounts on the server.
export type Lesson = { path: string; title: string; free?: boolean };
export type Topic = { id: string; grade: number; title: string; lessons: Lesson[] };

export const topics: Topic[] = [
  {
    "id": "saknu",
    "grade": 8,
    "title": "Kvadratinės ir kubinės šaknys",
    "lessons": [
      {
        "path": "/bandymai/kvadratine-saknis",
        "title": "Kvadratinė šaknis"
      },
      {
        "path": "/bandymai/kubine-saknis",
        "title": "Kubinė šaknis"
      },
      {
        "path": "/bandymai/iracionalieji-skaiciai",
        "title": "Iracionalieji skaičiai"
      },
      {
        "path": "/bandymai/saknu-palyginimas",
        "title": "Šaknų palyginimas"
      },
      {
        "path": "/bandymai/saknys",
        "title": "Šaknų sudėtis ir atimtis",
        "free": true
      },
      {
        "path": "/bandymai/saknis-is-sandaugos",
        "title": "Šaknis iš sandaugos"
      },
      {
        "path": "/bandymai/saknis-is-trupmenos",
        "title": "Šaknis iš trupmenos"
      },
      {
        "path": "/bandymai/dauginamasis-ir-posaknis",
        "title": "Dauginamojo iškėlimas ir įkėlimas"
      },
      {
        "path": "/bandymai/skaitiniai-reiskiniai-su-saknimis",
        "title": "Skaitiniai reiškiniai su šaknimis"
      },
      {
        "path": "/bandymai/raidiniai-reiskiniai-su-saknimis",
        "title": "Raidiniai reiškiniai su šaknimis"
      }
    ]
  },
  {
    "id": "aibiu",
    "grade": 8,
    "title": "Skaičių aibės",
    "lessons": [
      {
        "path": "/api/aibiu-pamoka/skaiciu-aibes",
        "title": "Skaičių aibės"
      },
      {
        "path": "/api/aibiu-pamoka/skaiciu-aibes-poaibis",
        "title": "Skaičių aibės poaibis"
      },
      {
        "path": "/api/aibiu-pamoka/realieji-skaiciai",
        "title": "Realieji skaičiai"
      },
      {
        "path": "/api/aibiu-pamoka/veiksmai-su-realiaisiais-skaiciais",
        "title": "Veiksmai su realiaisiais skaičiais"
      }
    ]
  },
  ...partTwo,
  {
    "id": "laipsniu",
    "grade": 7,
    "title": "Laipsniai",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/kvadratas-ir-kubas",
        "title": "Keliame kvadratu ir kubu"
      },
      {
        "path": "/api/laipsniu-pamoka/laipsnio-pagrindas",
        "title": "Laipsnis su natūraliuoju rodikliu"
      },
      {
        "path": "/api/laipsniu-pamoka/laipsniu-daugyba",
        "title": "Dauginame ir dalijame laipsnius su vienodais pagrindais"
      },
      {
        "path": "/api/laipsniu-pamoka/vienodi-rodikliai",
        "title": "Dauginame ir dalijame laipsnius su vienodais rodikliais"
      },
      {
        "path": "/api/laipsniu-pamoka/laipsnio-kelimas",
        "title": "Laipsnį keliame laipsniu"
      },
      {
        "path": "/api/laipsniu-pamoka/nulinis-neigiamas-rodiklis",
        "title": "Laipsnis su sveikuoju neigiamuoju rodikliu"
      },
      {
        "path": "/api/laipsniu-pamoka/sveikieji-rodikliai",
        "title": "Laipsnio su sveikuoju neigiamuoju rodikliu savybės"
      },
      {
        "path": "/api/laipsniu-pamoka/standartine-israiska",
        "title": "Standartinė skaičiaus išraiška"
      }
    ]
  },
  {
    "id": "procentai",
    "grade": 7,
    "title": "Procentai",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/procentai-1",
        "title": "Ieškome, kiek procentų pakito dydis"
      },
      {
        "path": "/api/laipsniu-pamoka/procentai-2",
        "title": "Ieškome dydžio, kai žinoma jo pradinė vertė ir pokytis procentais"
      },
      {
        "path": "/api/laipsniu-pamoka/procentai-3",
        "title": "Paprastosios palūkanos"
      },
      {
        "path": "/api/laipsniu-pamoka/procentai-4",
        "title": "Sudėtinės palūkanos"
      },
      {
        "path": "/api/laipsniu-pamoka/procentai-5",
        "title": "Sudėtiniai procentai"
      }
    ]
  },
  {
    "id": "nelygybes",
    "grade": 7,
    "title": "Nelygybės",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/nelygybes-1",
        "title": "Skaičių palyginimas"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-2",
        "title": "Skaičių intervalai"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-3",
        "title": "Prie abiejų nelygybės pusių pridedame arba iš jų atimame tą patį skaičių"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-4",
        "title": "Abi nelygybės puses dauginame arba dalijame iš to paties skaičiaus"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-5",
        "title": "Nelygybės sprendinys"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-6",
        "title": "Sprendžiame vieno žingsnio nelygybes"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-7",
        "title": "Sprendžiame paprastas nelygybes"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-8",
        "title": "Sprendžiame sudėtingesnes nelygybes"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-9",
        "title": "Dviejų nelygybių su vienu nežinomuoju sistema"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-10",
        "title": "Dvigubųjų nelygybių sprendimas"
      },
      {
        "path": "/api/laipsniu-pamoka/nelygybes-11",
        "title": "Sprendžiame tekstinius uždavinius"
      }
    ]
  },
  {
    "id": "priklausomybes",
    "grade": 7,
    "title": "Atvirkštinis proporcingumas",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/priklausomybes-1",
        "title": "Tarpusavyje susiję dydžiai"
      },
      {
        "path": "/api/laipsniu-pamoka/priklausomybes-2",
        "title": "Atvirkščiai proporcingi dydžiai"
      },
      {
        "path": "/api/laipsniu-pamoka/priklausomybes-3",
        "title": "Atvirkščiai proporcingų dydžių priklausomybės grafikas"
      },
      {
        "path": "/api/laipsniu-pamoka/priklausomybes-4",
        "title": "Tekstinių uždavinių sprendimas"
      }
    ]
  },
  {
    "id": "tieses",
    "grade": 7,
    "title": "Tiesės",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/tieses-1",
        "title": "Taškas ir tiesė"
      },
      {
        "path": "/api/laipsniu-pamoka/tieses-2",
        "title": "Susikertančiosios tiesės"
      },
      {
        "path": "/api/laipsniu-pamoka/tieses-3",
        "title": "Lygiagrečiosios tiesės"
      },
      {
        "path": "/api/laipsniu-pamoka/tieses-4",
        "title": "Dviejų tiesių lygiagretumo požymiai"
      },
      {
        "path": "/api/laipsniu-pamoka/tieses-5",
        "title": "Kampų, susidariusių dvi lygiagrečiąsias tieses perkirtus kirstine, savybės"
      }
    ]
  },
  {
    "id": "daugiakampiai",
    "grade": 7,
    "title": "Trikampiai ir keturkampiai",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-1",
        "title": "Trikampių rūšys"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-2",
        "title": "Trikampio aukštinės"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-3",
        "title": "Trikampio pusiaukraštinės"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-4",
        "title": "Trikampio pusiaukampinės"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-5",
        "title": "Lygiagretainis"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-6",
        "title": "Stačiakampis"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-7",
        "title": "Rombas"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-8",
        "title": "Kvadratas"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-9",
        "title": "Trapecija"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-10",
        "title": "Lygiašonė ir stačioji trapecijos"
      },
      {
        "path": "/api/laipsniu-pamoka/daugiakampiai-11",
        "title": "Daugiakampių postūmis koordinačių plokštumoje"
      }
    ]
  },
  {
    "id": "plotai",
    "grade": 7,
    "title": "Daugiakampių plotai",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/plotai-1",
        "title": "Stačiakampio, kvadrato ir stačiojo trikampio plotas"
      },
      {
        "path": "/api/laipsniu-pamoka/plotai-2",
        "title": "Trikampio ploto formulė"
      },
      {
        "path": "/api/laipsniu-pamoka/plotai-3",
        "title": "Lygiagretainio plotas"
      },
      {
        "path": "/api/laipsniu-pamoka/plotai-4",
        "title": "Rombo plotas"
      },
      {
        "path": "/api/laipsniu-pamoka/plotai-5",
        "title": "Trapecijos plotas"
      }
    ]
  },
  {
    "id": "apskritimai",
    "grade": 7,
    "title": "Apskritimas ir skritulys",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/apskritimai-1",
        "title": "Apskritimas, spindulys, styga ir skersmuo"
      },
      {
        "path": "/api/laipsniu-pamoka/apskritimai-2",
        "title": "Apskritimo ilgis"
      },
      {
        "path": "/api/laipsniu-pamoka/apskritimai-3",
        "title": "Apskritimo lankas ir jo ilgis"
      },
      {
        "path": "/api/laipsniu-pamoka/apskritimai-4",
        "title": "Skritulys ir jo dalių plotas"
      }
    ]
  },
  {
    "id": "briaunainiai",
    "grade": 7,
    "title": "Prizmės ir piramidės",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/briaunainiai-1",
        "title": "Tiesės ir plokštumos erdvėje"
      },
      {
        "path": "/api/laipsniu-pamoka/briaunainiai-2",
        "title": "Stačioji prizmė ir jos paviršius"
      },
      {
        "path": "/api/laipsniu-pamoka/briaunainiai-3",
        "title": "Stačiosios prizmės tūris"
      },
      {
        "path": "/api/laipsniu-pamoka/briaunainiai-4",
        "title": "Piramidė ir jos sandara"
      },
      {
        "path": "/api/laipsniu-pamoka/briaunainiai-5",
        "title": "Taisyklingoji piramidė"
      }
    ]
  },
  {
    "id": "sukiniai",
    "grade": 7,
    "title": "Ritinys ir kūgis",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/sukiniai-1",
        "title": "Ritinys"
      },
      {
        "path": "/api/laipsniu-pamoka/sukiniai-2",
        "title": "Ritinio paviršiaus plotas ir tūris"
      },
      {
        "path": "/api/laipsniu-pamoka/sukiniai-3",
        "title": "Kūgis"
      },
      {
        "path": "/api/laipsniu-pamoka/sukiniai-4",
        "title": "Kūgio paviršiaus plotas ir tūris"
      }
    ]
  },
  {
    "id": "statistika",
    "grade": 7,
    "title": "Statistinis tyrimas",
    "lessons": [
      {
        "path": "/api/laipsniu-pamoka/statistika-1",
        "title": "Populiacija ir tyrimo klausimas"
      },
      {
        "path": "/api/laipsniu-pamoka/statistika-2",
        "title": "Imtis ir paprastoji atsitiktinė atranka"
      },
      {
        "path": "/api/laipsniu-pamoka/statistika-3",
        "title": "Sisteminė ir sluoksninė atranka"
      },
      {
        "path": "/api/laipsniu-pamoka/statistika-4",
        "title": "Statistinis kintamasis"
      },
      {
        "path": "/api/laipsniu-pamoka/statistika-5",
        "title": "Skritulinė diagrama"
      }
    ]
  }
];

type OfferDetails = { id: string; title: string; cents: number; destination: string };
export type Offer = OfferDetails & (
  { kind: 'lesson' | 'topic' | 'grade' } |
  { kind: 'lessons'; grade: number; lessons: (OfferDetails & { lessonTitle: string })[] }
);

function findPaidLesson(id: string) {
  const match = /^([a-z]+)-([1-9][0-9]*)$/.exec(id);
  if (!match || match[0] !== id) return;
  const topic = topics.find(topic => topic.id === match[1]);
  const lesson = topic?.lessons[Number(match[2]) - 1];
  if (!topic || !lesson || lesson.free) return;
  return {
    id, grade: topic.grade, lessonTitle: lesson.title, cents: 100, destination: lesson.path,
    title: `${topic.grade} klasė · ${lesson.title} · 72 val.`,
  };
}

export function findOffer(kind: unknown, id: unknown): Offer | undefined {
  if (typeof id !== 'string') return;
  if (kind === 'grade') {
    const grade = topics.find(topic => String(topic.grade) === id)?.grade;
    if (grade === undefined) return;
    return { kind, id, title: `${grade} klasės pamokos ir testai · 3 mėn.`, cents: 2000, destination: `/pamokos#${grade}-klase` };
  }
  if (kind === 'topic') {
    const topic = topics.find(topic => topic.id === id);
    if (!topic) return;
    return { kind, id, title: `${topic.grade} klasė · ${topic.title} · 7 dienos`, cents: 500, destination: `/${topic.id}-tema` };
  }
  if (kind === 'lesson') {
    const lesson = findPaidLesson(id);
    if (lesson) return { kind, ...lesson };
  }
  if (kind === 'lessons' && id.length <= 2048) {
    const ids = id.split(',');
    if (ids.length < 2 || new Set(ids).size !== ids.length) return;
    const lessons = ids.map(findPaidLesson).filter(lesson => lesson !== undefined);
    const grade = lessons[0]?.grade;
    if (!grade || lessons.length !== ids.length || lessons.some(lesson => lesson.grade !== grade)) return;
    return {
      kind, id: ids.join(','), grade, lessons,
      title: `${grade} klasė · Pasirinktos pamokos (${lessons.length}) · 72 val.`,
      cents: lessons.reduce((total, lesson) => total + lesson.cents, 0),
      destination: `/pamokos#${grade}-klase`,
    };
  }
}

export function publicLessonUrl(path: string) {
  return path.replace(/^\/(?:bandymai|api\/(?:laipsniu-pamoka|aibiu-pamoka))\//, '/pamokos/');
}
