import { roundSolid, rightTriangle, type QuizFigure } from './figures';

// Five variants per skill, interleaved in the order used by the lesson bank.
type Question = { expression: string; answer: string; hint: string; solution: string; figure?: QuizFigure };
type Unit = 'cm' | 'cm²' | 'cm³' | 'π cm' | 'π cm²' | 'π cm³' | 'kartus' | 'kartų';

function q(expression: string, value: number, unit: Unit, hint: string, first: string, last: string, figure?: QuizFigure): Question {
  const answer = String(value).replace('.', ',');
  const pi = unit.startsWith('π');
  const result = answer + (pi ? '' : ' ') + unit;
  return {
    expression: expression + (pi ? ' Įrašyk skaičių prieš π.' : ''),
    answer, hint, figure,
    solution: `${first} ${last} = ${result}.` + (pi ? ` Įrašyk ${answer}.` : ''),
  };
}

// Small integral lengths keep the focus on choosing the right edges and faces.
const triangles = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]];

function prism(k: number) {
  const a = k + 1, b = k + 3, h = 8 - k;
  const [x, y, z] = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]][k - 1];
  const [u, w, v, d] = [[2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [3, 4, 12, 13], [4, 6, 12, 14]][k - 1];
  return [
    q(`Stačiosios prizmės pagrindo plotas ${a + 5} cm², aukštis ${h} cm. Koks jos tūris (cm³)?`, (a + 5) * h, 'cm³',
      'Įsivaizduok, kad prizmę sudėjai iš 1 cm storio sluoksnių.',
      `Vieno 1 cm storio sluoksnio tūris yra ${a + 5} · 1 = ${a + 5} cm³.`,
      `Tokių sluoksnių yra ${h}, todėl prizmės tūris V = ${a + 5} · ${h}`),
    q(`Kubo briauna yra ${b} cm. Koks keturių šoninių sienų plotas (cm²)?`, 4 * b * b, 'cm²',
      'Pradėk nuo vienos kvadratinės sienos. Viršaus ir dugno neskaičiuok.',
      `Kiekviena siena yra kvadratas, todėl jos plotas ${b} · ${b} = ${b*b} cm².`,
      `Keturių vienodų sienų plotas 4 · ${b*b}`),
    q(`Stačiosios prizmės pagrindo perimetras ${4*a} cm, aukštis ${h} cm. Koks šoninio paviršiaus plotas (cm²)?`, 4*a*h, 'cm²',
      'Įsivaizduok, kad perkirpai šoną palei vieną briauną ir jį ištiesei.',
      `Išskleisto stačiakampio ilgis lygus pagrindo perimetrui, taigi ${4*a} cm. Jo aukštis yra ${h} cm.`,
      `Stačiakampio plotą gausi sudauginęs šiuos ilgius. S = ${4*a} · ${h}`),
    q(`Stačiakampės dėžutės dugno matmenys ${a} cm ir ${b} cm. Jos tūris ${a*b*h} cm³. Koks dėžutės aukštis (cm)?`, h, 'cm',
      'Tūris lygus dugno ploto ir aukščio sandaugai. Kurio daugiklio trūksta?',
      `Stačiakampio dugno plotas yra ${a} · ${b} = ${a*b} cm².`,
      `Kad rastum aukštį, tūrį padalyk iš dugno ploto. H = ${a*b*h} ÷ ${a*b}`),
    q(`Stačiosios prizmės pagrindas yra statusis trikampis, kurio statiniai ${a} cm ir ${2*k} cm. Prizmės aukštis ${h} cm. Koks jos tūris (cm³)?`, a*k*h, 'cm³',
      'Du tokie trikampiai sudaro stačiakampį. Kokią jo ploto dalį užima vienas trikampis?',
      `Trikampis užima pusę stačiakampio, todėl pagrindo plotas yra ${a} · ${2*k} ÷ 2 = ${a*k} cm².`,
      `Pagrindo plotą padaugink iš prizmės aukščio. V = ${a*k} · ${h}`,
      rightTriangle(2*k, a, [`${2*k} cm`, `${a} cm`, ''])),
    q(`Uždara stačiosios prizmės formos dėžutė turi kvadratinį dugną, kurio kraštinė ${a} cm. Aukštis ${h} cm. Koks viso paviršiaus plotas (cm²)?`, 2*a*a+4*a*h, 'cm²',
      'Atskirai suskaičiuok dugno ir dangtelio plotą bei keturių šonų plotą.',
      `Du kvadratai užima 2 · ${a}² = ${2*a*a} cm². Keturi stačiakampiai užima 4 · ${a} · ${h} = ${4*a*h} cm².`,
      `Sudėk abiejų rūšių sienų plotus. S = ${2*a*a} + ${4*a*h}`),
    q(`Stačiosios prizmės pagrindas yra kvadratas, kurio įstrižainė ${2*a} cm. Prizmės aukštis ${h} cm. Koks tūris (cm³)?`, 2*a*a*h, 'cm³',
      'Kvadrato įstrižainė padalija jį į du stačiuosius trikampius. Abu statiniai lygūs kraštinei a.',
      `Pagal Pitagoro teoremą a² + a² = ${2*a}². Kvadrato plotas a² = ${(2*a)**2} ÷ 2 = ${2*a*a} cm².`,
      `Padaugink jį iš prizmės aukščio. V = ${2*a*a} · ${h}`),
    q(`Stačiakampio gretasienio matmenys ${u} cm, ${w} cm ir ${v} cm. Koks jo erdvinės įstrižainės ilgis (cm)?`, d, 'cm',
      'Įstrižainės ilgio kvadratą gausi sudėjęs visų trijų matmenų kvadratus.',
      `Pitagoro teoremą pritaikę pagrindui, o tada trikampiui su aukštine, gauname d² = ${u}² + ${w}² + ${v}² = ${u*u} + ${w*w} + ${v*v} = ${d*d}.`,
      `Ilgiui rasti ištrauk kvadratinę šaknį. d = √${d*d}`),
    q(`Stačiosios prizmės pagrindas yra rombas, kurio įstrižainės ${2*x} cm ir ${2*y} cm. Prizmės aukštis ${a} cm. Koks šoninio paviršiaus plotas (cm²)?`, 4*z*a, 'cm²',
      'Rombo įstrižainės dalija viena kitą pusiau ir kertasi stačiu kampu. Rombo kraštinė yra įžambinė.',
      `Įstrižainių pusės yra ${x} cm ir ${y} cm. Pagal Pitagoro teoremą kraštinė lygi √(${x}² + ${y}²) = ${z} cm. Rombo perimetras 4 · ${z} = ${4*z} cm.`,
      `Perimetrą padaugink iš prizmės aukščio. S = ${4*z} · ${a}`),
    q(`Stačiosios prizmės pagrindas yra statusis trikampis. Vienas statinis ${x} cm, įžambinė ${z} cm. Prizmės aukštis ${b} cm. Koks jos tūris (cm³)?`, x*y*b/2, 'cm³',
      'Įžambinė padės rasti antrą statinį. Trikampio plotui reikia abiejų statinių.',
      `Pagal Pitagoro teoremą antras statinis lygus √(${z}² − ${x}²) = √${y*y} = ${y} cm. Pagrindo plotas ${x} · ${y} ÷ 2 = ${x*y/2} cm².`,
      `Padaugink jį iš prizmės aukščio. V = ${x*y/2} · ${b}`,
      rightTriangle(x, y, [`${x} cm`, '?', `${z} cm`])),
  ];
}

function pyramid(k: number) {
  const a = k + 2, h = [6, 3, 9, 6, 3][k - 1], m = k + 4;
  const [x, y, z] = triangles[k - 1], b = 2*x;
  const base = `Taisyklingosios keturkampės piramidės pagrindo kraštinė a = ${b} cm`;
  return [
    q(`Piramidės pagrindo plotas ${a*a} cm², aukštis ${h} cm. Koks jos tūris (cm³)?`, a*a*h/3, 'cm³',
      'Palygink su tokio paties aukščio prizme, kurios pagrindas toks pats.',
      `Tokio pat pagrindo ir aukščio prizmės tūris būtų ${a*a} · ${h} = ${a*a*h} cm³.`,
      `Piramidės tūris sudaro trečdalį prizmės tūrio. V = ${a*a*h} ÷ 3`),
    q(`Taisyklingosios keturkampės piramidės pagrindo perimetras ${4*a} cm. Koks pagrindo plotas (cm²)?`, a*a, 'cm²',
      'Pagrindas yra kvadratas. Perimetras apima visas keturias kraštines.',
      `Visos keturios kraštinės lygios, todėl viena kraštinė yra ${4*a} ÷ 4 = ${a} cm.`,
      `Kvadrato plotą gausi padauginęs kraštinės ilgį iš jo paties. S = ${a} · ${a}`),
    q(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${2*k} cm, apotema ${m} cm. Koks vienos šoninės sienos plotas (cm²)?`, k*m, 'cm²',
      'Šoninė siena yra trikampis. Apotema yra būtent šio trikampio aukštinė.',
      `Trikampio pagrindą padaugink iš jo aukščio. Gauni ${2*k} · ${m} = ${2*k*m} cm².`,
      `Trikampis užima pusę tokio paties pagrindo ir aukščio stačiakampio. S = ${2*k*m} ÷ 2`),
    q(`Taisyklingosios trikampės piramidės pagrindo kraštinė ${2*a} cm, apotema ${m} cm. Koks jos šoninio paviršiaus plotas (cm²)?`, 3*a*m, 'cm²',
      'Pagrindas turi tris kraštines. Prie kiekvienos glaudžiasi po vieną šoninę sieną.',
      `Apotema yra vienos sienos aukštinė. Todėl vieno trikampio plotas ${2*a} · ${m} ÷ 2 = ${a*m} cm².`,
      `Visos trys šoninės sienos vienodos, tad jų plotų suma 3 · ${a*m}`),
    q(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${a} cm, tūris ${a*a*h/3} cm³. Koks piramidės aukštis (cm)?`, h, 'cm',
      'Padaugink piramidės tūrį iš 3. Gausi pagrindo ploto ir aukščio sandaugą.',
      `Kvadratinio pagrindo plotas ${a}² = ${a*a} cm². Trigubas tūris 3 · ${a*a*h/3} = ${a*a*h} cm³.`,
      `Trigubą tūrį padalyk iš pagrindo ploto. H = ${a*a*h} ÷ ${a*a}`),
    q(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${2*k} cm, apotema ${m} cm. Koks viso paviršiaus plotas (cm²)?`, 4*k*m+4*k*k, 'cm²',
      'Skaičiuok vieną kvadratinį pagrindą ir keturis vienodus trikampius.',
      `Kvadrato plotas ${2*k}² = ${4*k*k} cm². Vieno trikampio plotas ${2*k} · ${m} ÷ 2 = ${k*m} cm².`,
      `Pridėk keturių trikampių plotą prie pagrindo ploto. S = ${4*k*k} + 4 · ${k*m}`),
    q(`Taisyklingosios keturkampės piramidės keturių šoninių sienų plotų suma ${4*k*m} cm². Pagrindo kraštinė ${2*k} cm. Koks apotemos ilgis (cm)?`, m, 'cm',
      'Vieno trikampio plotą padvigubink ir padalyk iš jo pagrindo ilgio.',
      `Visos šoninės sienos lygios, todėl vienos plotas ${4*k*m} ÷ 4 = ${k*m} cm².`,
      `Apotema yra šio trikampio aukštinė. Iš trikampio ploto formulės jos ilgis 2 · ${k*m} ÷ ${2*k}`),
    q(`${base}, piramidės aukštis ${y} cm. Koks apotemos ilgis (cm)?`, z, 'cm',
      'Įsivaizduok trikampį, jungiantį viršūnę, pagrindo centrą ir kraštinės vidurį.',
      `Nuo kvadrato centro iki kraštinės vidurio yra ${b} ÷ 2 = ${x} cm. Ši atkarpa statmena ${y} cm ilgio piramidės aukštinei.`,
      `Apotema yra įžambinė. Pagal Pitagoro teoremą jos ilgis √(${x}² + ${y}²) = √${z*z}`,
      rightTriangle(x, y, ['a/2', `${y} cm`, '?'])),
    q(`${base}, šoninė briauna ${z} cm. Koks šoninio paviršiaus plotas (cm²)?`, 2*b*y, 'cm²',
      'Apotema dalija šoninę sieną į du stačiuosius trikampius. Jų įžambinė yra šoninė briauna.',
      `Pusė pagrindo kraštinės yra ${b} ÷ 2 = ${x} cm. Apotema lygi √(${z}² − ${x}²) = ${y} cm. Vienos sienos plotas ${b} · ${y} ÷ 2 = ${b*y/2} cm².`,
      `Yra keturios vienodos šoninės sienos. Jų plotas 4 · ${b*y/2}`,
      rightTriangle(x, y, ['a/2', '?', `${z} cm`])),
    q(`${base}, apotema ${z} cm. Koks piramidės tūris (cm³)?`, b*b*y/3, 'cm³',
      'Tūriui reikia piramidės aukščio. Apotema yra įžambinė, o pusė kvadrato kraštinės – vienas iš statinių.',
      `Pusė kraštinės yra ${b} ÷ 2 = ${x} cm. Aukštis H = √(${z}² − ${x}²) = ${y} cm. Pagrindo plotas ${b}² = ${b*b} cm².`,
      `Pagrindo ploto ir aukščio sandaugą padalyk iš trijų. V = ${b*b} · ${y} ÷ 3`),
  ];
}

function cylinder(k: number) {
  const r = k + 1, h = k + 4, side = 2*r*h, v = r*r*h;
  const [x, y, z] = triangles[k - 1];
  return [
    q(`Stačiakampis, kurio kraštinės ${r} cm ir ${h} cm, sukamas apie ilgesniąją kraštinę. Koks gauto ritinio pagrindo skersmuo (cm)?`, 2*r, 'cm',
      'Atstumas nuo sukimosi ašies iki priešingos kraštinės rodo spindulį.',
      `Sukimosi ašis eina per ilgesniąją kraštinę. Trumpesnioji brėžia skritulį, tad jo spindulys ${r} cm.`,
      `Skersmuo yra dvigubas spindulys. d = 2 · ${r}`),
    q(`Ritinio pagrindo skersmuo ${2*h} cm. Pagrindo plotas yra □π cm².`, h*h, 'π cm²',
      'Skritulio ploto formulėje naudojamas spindulys. Kokią skersmens dalį jis sudaro?',
      `Spindulys lygus pusei skersmens, todėl r = ${2*h} ÷ 2 = ${h} cm.`,
      `Skritulio plotas S = πr² = π · ${h}²`),
    q(`Ritinio pagrindo spindulys ${r} cm, aukštis ${h} cm. Tūris yra □π cm³.`, v, 'π cm³',
      'Pirmiausia apskaičiuok vieno skritulio plotą. Atsakymą palik su π.',
      `Pagrindas yra skritulys. Jo plotas π · ${r}² = ${r*r}π cm².`,
      `Plotą padaugink iš ritinio aukščio. V = ${r*r}π · ${h}`,
      roundSolid('cylinder', `r = ${r} cm`, `${h} cm`)),
    q(`Skardinės spindulys ${r} cm, aukštis ${h+2} cm. Etiketė tiksliai uždengia ritinio formos skardinės šoną. Etiketės plotas yra □π cm².`, 2*r*(h+2), 'π cm²',
      'Ištiesk etiketę mintyse. Kuri stačiakampio kraštinė apjuosia skardinę?',
      `Etiketės ilgis lygus pagrindo apskritimo ilgiui 2π · ${r} = ${2*r}π cm.`,
      `Stačiakampio aukštis toks pat kaip skardinės. Etiketės plotas ${2*r}π · ${h+2}`,
      roundSolid('cylinder', `r = ${r} cm`, `${h+2} cm`)),
    q(`Ritinio pagrindo skersmuo ${2*r} cm, šoninio paviršiaus plotas ${side}π cm². Koks ritinio aukštis (cm)?`, h, 'cm',
      'Išskleisk ritinio šoną į stačiakampį. Jo ilgį rasi iš formulės C = πd.',
      `Išklotinės ilgis lygus pagrindo apskritimo ilgiui π · ${2*r} = ${2*r}π cm.`,
      `Kad rastum aukštį, plotą padalyk iš ilgio. Dalijant π susiprastina. H = ${side}π ÷ (${2*r}π)`,
      roundSolid('cylinder', 'r = ?', '?')),
    q(`Uždaro ritinio spindulys ${r} cm, aukštis ${h} cm. Viso paviršiaus plotas yra □π cm².`, side+2*r*r, 'π cm²',
      'Uždaro ritinio išklotinėje yra vienas stačiakampis ir du skrituliai.',
      `Šoninio paviršiaus plotas 2π · ${r} · ${h} = ${side}π cm². Abu pagrindai užima 2π · ${r}² = ${2*r*r}π cm².`,
      `Sudėk šoninio paviršiaus ir abiejų pagrindų plotus. S = ${side}π + ${2*r*r}π`,
      roundSolid('cylinder', `r = ${r} cm`, `${h} cm`)),
    q(`Ritinio tūris yra ${r*r*(h-1)}π cm³, aukštis ${h-1} cm. Koks pagrindo skersmuo (cm)?`, 2*r, 'cm',
      'Padalyk tūrį iš aukščio. Iš gauto skritulio ploto rasi spindulį.',
      `Pagrindo plotas ${r*r*(h-1)}π ÷ ${h-1} = ${r*r}π cm². Skritulio plotas lygus πr², todėl r² = ${r*r}, o r = √${r*r} = ${r} cm.`,
      `Skersmuo dvigubai ilgesnis. d = 2 · ${r}`,
      roundSolid('cylinder', 'r = ?', `${h-1} cm`)),
    q(`Ritinio formos pieštukinės be dangtelio aukštis ${h+5} cm, dugno apskritimo ilgis ${2*r}π cm. Šono ir dugno plotų suma yra □π cm².`, 2*r*(h+5)+r*r, 'π cm²',
      'Šoninio paviršiaus išklotinės ilgis jau duotas. Dugnas tik vienas.',
      `Šonui tenka ${2*r}π · ${h+5} = ${2*r*(h+5)}π cm². Iš C = 2πr gauname r = ${2*r}π ÷ (2π) = ${r} cm.`,
      `Pridėk vieno skritulio plotą. S = ${2*r*(h+5)}π + π · ${r}²`),
    q(`Stačiakampio įstrižainė yra ${z} cm. Jis sukamas apie ${x} cm ilgio kraštinę. Gauto ritinio tūris yra □π cm³.`, x*y*y, 'π cm³',
      'Sukimosi ašis rodo aukštį. Kita kraštinė yra spindulys. Ją rasi pagal Pitagoro teoremą.',
      `Įstrižainė yra įžambinė, tad r = √(${z}² − ${x}²) = ${y} cm. Skritulio plotas π · ${y}² = ${y*y}π cm².`,
      `Padaugink jį iš aukščio. V = ${y*y}π · ${x}`,
      roundSolid('cylinder', 'r = ?', `${x} cm`)),
    q(`Ritinio aukštis lygus pagrindo skersmeniui. Vieno pagrindo plotas ${r*r}π cm². Viso paviršiaus plotas yra □π cm².`, 6*r*r, 'π cm²',
      'Iš skritulio ploto rask spindulį. Aukštis šiuo atveju lygus 2r.',
      `Kadangi πr² = ${r*r}π, spindulys r = √${r*r} = ${r} cm. Aukštis yra 2 · ${r} = ${2*r} cm. Šono plotas 2π · ${r} · ${2*r} = ${4*r*r}π cm².`,
      `Pridėk abiejų pagrindų plotus. S = ${4*r*r}π + 2 · ${r*r}π`),
  ];
}

function cone(k: number) {
  const [r, h, l] = triangles[k - 1];
  const a = k + 1, b = 8 - k, slant = a + 3;
  return [
    q(`Statusis trikampis, kurio statiniai ${a} cm ir ${a+4} cm, sukamas apie ilgesnįjį statinį. Koks gauto kūgio pagrindo skersmuo (cm)?`, 2*a, 'cm',
      'Vienas statinis yra sukimosi ašis. Kokį ilgį rodo kitas statinis?',
      `Sukimosi ašis eina per ${a+4} cm statinį. Trumpesnysis statinis brėžia pagrindą, todėl spindulys yra ${a} cm.`,
      `Skersmuo dvigubai ilgesnis. d = 2 · ${a}`,
      rightTriangle(a, a+4, [`${a} cm`, `${a+4} cm`, ''])),
    q(`Kūgio ir ritinio pagrindai bei aukščiai vienodi. Ritinio tūris ${27*k} cm³. Koks kūgio tūris (cm³)?`, 9*k, 'cm³',
      'Pagalvok, kiek tokių pilnų kūgio formos indų reikėtų ritiniui pripildyti.',
      `Ritinio tūris yra pagrindo ploto ir aukščio sandauga. Kūgio tūris sudaro trečdalį šios sandaugos.`,
      `Todėl ritinio tūrį padalyk į tris lygias dalis. V = ${27*k} ÷ 3`),
    q(`Kūgio aukštis ${h} cm, pagrindo spindulys ${r} cm. Koks sudaromosios ilgis (cm)?`, l, 'cm',
      'Aukštinė ir spindulys yra statiniai. Kuri atkarpa yra įžambinė?',
      `Sudaromoji yra įžambinė. Pagal Pitagoro teoremą l² = ${h}² + ${r}² = ${h*h} + ${r*r} = ${l*l}.`,
      `Kad gautum ilgį, ištrauk kvadratinę šaknį. l = √${l*l}`,
      roundSolid('cone', `r = ${r} cm`, `H = ${h} cm`)),
    q(`Kūgio pagrindo spindulys ${a} cm, sudaromoji ${slant} cm. Šoninio paviršiaus plotas yra □π cm².`, a*slant, 'π cm²',
      'Kūgio šoną išskleidus gaunama skritulio išpjova. Čia reikia sudaromosios ilgio.',
      `Išpjovos plotą skaičiuojame pagal formulę S = πrl. Pirmiausia sudaugink spindulį ir sudaromosios ilgį. ${a} · ${slant} = ${a*slant}.`,
      `Dabar padaugink iš π. S = π · ${a*slant}`),
    q(`Kūgio pagrindo skersmuo ${2*a} cm, aukštis ${3*b} cm. Tūris yra □π cm³.`, a*a*b, 'π cm³',
      'Spindulys lygus pusei skersmens. Kūgio tūriui rasti gali iš karto dalyti aukštį iš 3.',
      `Spindulys ${2*a} ÷ 2 = ${a} cm. Pagrindas yra skritulys, kurio plotas π · ${a}² = ${a*a}π cm².`,
      `Tūris lygus trečdaliui ploto ir aukščio sandaugos. V = ${a*a}π · (${3*b} ÷ 3)`,
      roundSolid('cone', 'r = ?', `H = ${3*b} cm`)),
    q(`Kūgio pagrindo spindulys ${r} cm, sudaromoji ${l} cm. Viso paviršiaus plotas yra □π cm².`, r*(r+l), 'π cm²',
      'Visą paviršių sudaro šonas ir vienas skritulys.',
      `Šoninio paviršiaus plotas πrl = π · ${r} · ${l} = ${r*l}π cm². Pagrindo plotas πr² = π · ${r}² = ${r*r}π cm².`,
      `Sudėk abu plotus. S = ${r*l}π + ${r*r}π`),
    q(`Kūgio šoninio paviršiaus plotas ${r*l}π cm², sudaromoji ${l} cm. Koks pagrindo skersmuo (cm)?`, 2*r, 'cm',
      'Iš formulės S = πrl rask spindulį. Dar kartą perskaityk, ko klausiama.',
      `Šono plotą padalyk iš π ir sudaromosios ilgio sandaugos. Spindulys r = ${r*l}π ÷ (${l}π) = ${r} cm.`,
      `Skersmeniui gauti spindulį padvigubink. d = 2 · ${r}`),
    q(`Iš popierinio ${2*(k+4)} cm spindulio pusskritulio padaryta kūgio formos kepurėlė. Tiesūs kraštai sujungti be užlaidų. Koks pagrindo spindulys (cm)?`, k+4, 'cm',
      'Pusskritulio lankas tampa kepurėlės pagrindo apskritimu. Jo ilgis išlieka toks pats.',
      `Viso apskritimo ilgis būtų 2π · ${2*(k+4)} = ${4*(k+4)}π cm. Pusskritulio lankas yra perpus trumpesnis, taigi ${2*(k+4)}π cm.`,
      `Tai naujojo apskritimo ilgis 2πr. Spindulys r = ${2*(k+4)}π ÷ (2π)`),
    q(`Kūgio sudaromoji ${l} cm, aukštis ${h} cm. Viso paviršiaus plotas yra □π cm².`, r*(r+l), 'π cm²',
      'Sudaromoji ilgiausia. Iš jos ilgio kvadrato atėmus aukščio kvadratą lieka spindulio kvadratas.',
      `Pagal Pitagoro teoremą r = √(${l}² − ${h}²) = ${r} cm. Šono plotas π · ${r} · ${l} = ${r*l}π cm², pagrindo plotas π · ${r}² = ${r*r}π cm².`,
      `Sudėk šono ir pagrindo plotus. S = ${r*l}π + ${r*r}π`,
      rightTriangle(r, h, ['r = ?', `${h} cm`, `${l} cm`])),
    q(`Kūgio pagrindo apskritimo ilgis ${2*r}π cm, sudaromoji ${l} cm. Tūris yra □π cm³.`, r*r*h/3, 'π cm³',
      'Apskritimo ilgis padės rasti spindulį. Tuomet pagal Pitagoro teoremą rask aukštį.',
      `Iš C = 2πr gauname r = ${2*r}π ÷ (2π) = ${r} cm. Sudaromoji yra įžambinė, tad H = √(${l}² − ${r}²) = ${h} cm.`,
      `Pagrindo ploto ir aukščio sandaugą padalyk iš trijų. V = π · ${r}² · ${h} ÷ 3`),
  ];
}

function sphere(k: number) {
  const r = k + 1, a = k + 4, h = k + 2;
  const t = [3, 6, 3, 6, 3][k - 1], volume = 4*t**3/3;
  const area = 4*r*r;
  const ball = k < 3 ? 3 : 6, rise = [1, 2, 3, 4, 6][k-1];
  const displaced = 4*ball**3/3, baseArea = displaced/rise;
  return [
    q(`Pusskritulis sukamas apie ${2*a} cm ilgio skersmenį. Koks gauto rutulio spindulys (cm)?`, a, 'cm',
      'Pusskritulio centras išlieka rutulio centru. Kurioje skersmens vietoje jis yra?',
      `Sukant pusskritulį jo skersmuo lieka toks pat, taigi rutulio skersmuo ${2*a} cm.`,
      `Centras yra skersmens viduryje. Spindulys r = ${2*a} ÷ 2`),
    q(`Sferos spindulys ${r} cm. Jos plotas yra □π cm².`, area, 'π cm²',
      'Įsivaizduok keturis tokio paties spindulio skritulius.',
      `Vieno skritulio plotas π · ${r}² = ${r*r}π cm².`,
      `Sferos plotas keturis kartus didesnis. S = 4 · ${r*r}π`,
      roundSolid('sphere', `r = ${r} cm`)),
    q(`Kamuolio skersmuo ${2*a} cm. Jo paviršiaus plotas yra □π cm².`, 4*a*a, 'π cm²',
      'Pusė duoto skersmens yra spindulys. Prieš keldamas kvadratu pasitikrink, kokį ilgį naudoji.',
      `Iš skersmens rask spindulį. r = ${2*a} ÷ 2 = ${a} cm, todėl r² = ${a*a} cm².`,
      `Kamuolio paviršius yra sfera. Jos plotas S = 4πr² = 4π · ${a*a}`,
      roundSolid('sphere', 'r = ?')),
    q(`Sferos plotas ${area}π cm². Koks jos spindulys (cm)?`, r, 'cm',
      'Padalyk sferos plotą iš 4π. Taip rasi spindulio kvadratą.',
      `Iš S = 4πr² gauname r² = ${area}π ÷ (4π) = ${r*r} cm².`,
      `Spindulys yra ilgis, todėl imk teigiamą kvadratinę šaknį. r = √${r*r}`,
      roundSolid('sphere', 'r = ?')),
    q(`Skritulys, kurio plotas ${k+7}π cm², sukamas apie skersmenį. Gauto rutulio paviršiaus plotas yra □π cm².`, 4*(k+7), 'π cm²',
      'Palygink dvi formules – skritulio plotas yra πr², o sferos plotas 4πr².',
      `Sukant skritulį spindulys nekinta. Vadinasi, sferos ploto formulėje πr² jau žinome – tai ${k+7}π cm².`,
      `Šį plotą padaugink iš keturių. S = 4 · ${k+7}π`),
    q(`Rutulio skersmuo ${2*r} cm. Rutulį perpjovėme per centrą. Vieno pusrutulio paviršiaus plotas kartu su pagrindu yra □π cm².`, 3*r*r, 'π cm²',
      'Prie pusės sferos ploto pridėk pjūvio skritulį.',
      `Spindulys ${2*r} ÷ 2 = ${r} cm. Išgaubtosios dalies plotas 4π · ${r}² ÷ 2 = ${2*r*r}π cm². Pjūvio plotas π · ${r}² = ${r*r}π cm².`,
      `Pridėk plokščiąjį pagrindą. S = ${2*r*r}π + ${r*r}π`),
    q(`Rutulio spindulys padidėjo ${r} kartus. Kiek kartų padidėjo tūris?`, r**3, r === 6 ? 'kartų' : 'kartus',
      'Tūrio formulėje spindulys keliamas kubu. Kiek kartų r pasikartoja sandaugoje?',
      `Rutulio tūris yra 4πr³ ÷ 3. Pakeitus r į ${r}r, daugiklis 4π ÷ 3 nesikeičia.`,
      `Kadangi r³ = r · r · r, tūris padidėjo ${r} · ${r} · ${r}`),
    q(`Turime ${r} vienodus rutulius. Kiekvieno spindulys yra 3 cm. Bendras tūris yra □π cm³.`, r*36, 'π cm³',
      'Pirmiausia apskaičiuok vieno rutulio tūrį. Tūriui reikia spindulio kubo.',
      `Spindulio kubas 3³ = 27 cm³. Vieno rutulio tūris 4π · 27 ÷ 3 = 36π cm³.`,
      `Padaugink iš rutulių skaičiaus. V = ${r} · 36π`,
      roundSolid('sphere', 'r = 3 cm')),
    q(`Ritinys ir ant jo uždėtas pusrutulis sudaro vieną kūną. Jų spinduliai po ${t} cm, ritinio aukštis ${h} cm. Kūno tūris yra □π cm³.`, t*t*h+volume/2, 'π cm³',
      'Atskirai rask ritinio tūrį ir pusę rutulio tūrio.',
      `Ritinio tūris yra π · ${t}² · ${h} = ${t*t*h}π cm³. Visas rutulys užimtų 4π · ${t}³ ÷ 3 = ${volume}π cm³, tad pusrutulis užima ${volume/2}π cm³.`,
      `Sudėk abiejų dalių tūrius. V = ${t*t*h}π + ${volume/2}π`),
    q(`Į ritinio formos indą su vandeniu visiškai panardinome ${ball} cm spindulio rutulį. Indo dugno plotas ${baseArea}π cm². Vanduo neišsiliejo. Kiek centimetrų pakilo vandens lygis?`, rise, 'cm',
      'Panardintas rutulys išstumia tiek vandens, kiek pats užima. Pakilusį sluoksnį įsivaizduok kaip žemą ritinį.',
      `Rutulio tūris 4π · ${ball}³ ÷ 3 = ${displaced}π cm³. Tokio pat tūrio vandens sluoksnis pasiskirsto per visą dugną.`,
      `Sluoksnio aukštį gausi padalijęs tūrį iš dugno ploto. H = ${displaced}π ÷ (${baseArea}π)`),
  ];
}

const generators = [prism, pyramid, cylinder, cone, sphere];
export default function solidsQuestions(lesson: number): Question[] {
  const generate = generators[lesson - 1];
  return generate ? [1, 2, 3, 4, 5].flatMap(generate) : [];
}

