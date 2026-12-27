import { rightTriangle, type QuizFigure } from './figures';

// Five variants of each of ten skills per lesson. The bank samples by index % 10.
const triples = [[3,4,5], [5,12,13], [6,8,10], [8,15,17], [12,16,20]];
const fmt = (n: number) => String(n).replace('.', ',').replace('-', '−');
const q = (expression: string, value: number, hint: string, solution: string, figure?: QuizFigure) =>
  ({expression, answer: fmt(value), hint, solution, ...(figure ? {figure} : {})});

function hyp(a: number, b: number) {
  const sum = a*a + b*b;
  return `√(${a}² + ${b}²) = √${sum} = ${Math.sqrt(sum)}`;
}

function leg(c: number, a: number) {
  const diff = c*c - a*a;
  return `√(${c}² − ${a}²) = √${diff} = ${Math.sqrt(diff)}`;
}

function compare(a: number, b: number, c: number) {
  return `${fmt(a)}² + ${fmt(b)}² = ${fmt(a*a)} + ${fmt(b*b)} = ${fmt(a*a+b*b)}, o ${fmt(c)}² = ${fmt(c*c)}.`;
}

export default function planeQuestions(lesson: number) {
  return triples.flatMap(([a,b,c], i) => {
    const n = i + 1;
    const [x,y,z] = [[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17]][i];
    const [u,v,w] = triples[(i+2)%5];
    const [j,k,l] = triples[(i+1)%5];
    const t = 2*n+2;

    if (lesson === 1) return [
      q(`Stačiojo trikampio statinių ilgių kvadratų suma yra ${t*t} cm². Koks įžambinės ilgis centimetrais?`, t,
        `Kokį teigiamą skaičių pakėlęs kvadratu gausi ${t*t}?`,
        `Pagal Pitagoro teoremą ši suma lygi įžambinės ilgio kvadratui. Taigi c² = ${t*t}. Ilgis yra teigiamas, todėl c = √${t*t} = ${t} cm.`),
      q(`Stačiojo trikampio statiniai yra ${a} cm ir ${b} cm ilgio. Rask įžambinės ilgį centimetrais.`, c,
        `Pirmiausia apskaičiuok ${a}² ir ${b}². Ką gausi sudėjęs šiuos kvadratus?`,
        `Pagal Pitagoro teoremą c² = ${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}. Ištrauk kvadratinę šaknį. Įžambinės ilgis c = √${c*c} = ${c} cm.`,
        rightTriangle(b, a, [`${b} cm`, `${a} cm`, '?'])),
      q(`Įžambinės ilgis ${w} m, vieno statinio ilgis ${u} m. Koks kito statinio ilgis metrais?`, v,
        `Abiejų statinių ilgių kvadratų suma turi būti ${w}². Kurį kvadratą jau žinai?`,
        `Nežinomą statinį pažymėk b. Kadangi ${u}² + b² = ${w}², tai b² = ${w*w} − ${u*u} = ${v*v}. Vadinasi, b = √${v*v} = ${v} m.`,
        rightTriangle(v, u, ['?', `${u} m`, `${w} m`])),
      q(`Trikampyje ABC kampas B statusis, AC = ${c} cm, BC = ${b} cm. Koks AB ilgis centimetrais?`, a,
        `Surask kraštinę prieš kampą B. Ar ${c} cm yra įžambinės, ar statinio ilgis?`,
        `Prieš statųjį kampą B yra įžambinė AC. Iš jos ilgio kvadrato atimk statinio BC ilgio kvadratą. Taip gausi AB². Todėl AB = ${leg(c,b)} cm.`),
      q(`Stačiakampio nuotraukos kraštinės yra ${j} cm ir ${k} cm ilgio. Koks nuotraukos įstrižainės ilgis centimetrais?`, l,
        `Nubrėžk įstrižainę. Kokį kampą sudaro ${j} cm ir ${k} cm ilgio kraštinės?`,
        `Gretimos nuotraukos kraštinės yra stačiojo trikampio statiniai, o įstrižainė yra įžambinė. Sudėk statinių ilgių kvadratus ir ištrauk šaknį. Įstrižainės ilgis d = ${hyp(j,k)} cm.`),
      q(`Iš tos pačios sankryžos Ieva dviračiu nuvažiavo ${y} km į šiaurę, o Matas pasuko į rytus. Dabar juos tiesia linija skiria ${z} km. Kiek kilometrų nuvažiavo Matas tiesiai į rytus?`, x,
        `Nubrėžk du statmenus kelius. Atstumas tarp dviratininkų yra ${z} km. Kurią trikampio kraštinę jis atitinka?`,
        `Šiaurės ir rytų kryptys statmenos. Abu keliai yra statiniai, o tiesus atstumas tarp dviratininkų yra įžambinė. Mato kelią rasi iš įžambinės ilgio kvadrato atėmęs Ievos kelio ilgio kvadratą ir ištraukęs šaknį. Matas nuvažiavo ${leg(z,y)} km.`),
      q(`Stačiojo trikampio įžambinė yra ${c} cm, o trumpesnis statinis ${a} cm. Koks trikampio perimetras centimetrais?`, a+b+c,
        `Kad galėtum sudėti visas tris kraštines, rask trūkstamą statinį. Pradėk nuo ${c}² − ${a}².`,
        `Iš įžambinės ilgio kvadrato atimk žinomo statinio ilgio kvadratą ir ištrauk šaknį. Kitas statinis yra ${leg(c,a)} cm. Sudėk kraštinių ilgius. P = ${a} + ${b} + ${c} = ${a+b+c} cm.`,
        rightTriangle(b, a, ['?', `${a} cm`, `${c} cm`])),
      q(`Stačiakampio įstrižainė yra ${w} cm, o ilgesnė kraštinė ${v} cm. Koks jo plotas kvadratiniais centimetrais?`, u*v,
        `Įstrižainė yra įžambinė. Koks kitas statinis, jei vienas yra ${v} cm ilgio?`,
        `Pagal Pitagoro teoremą trumpesnės kraštinės ilgis yra ${leg(w,v)} cm. Stačiakampio plotą gausi sudauginęs kraštinių ilgius. S = ${u} · ${v} = ${u*v} cm².`),
      q(`Stačiojo trikampio plotas ${x*y/2} cm², o vienas statinis ${x} cm ilgio. Koks įžambinės ilgis centimetrais?`, z,
        `Statinių ilgių sandauga lygi dvigubam plotui. Pirmiausia padalyk 2 · ${x*y/2} iš ${x}.`,
        `Trikampio plotas lygus pusei statinių ilgių sandaugos. Kito statinio ilgis yra 2 · ${x*y/2} / ${x} = ${y} cm. Dabar taikyk Pitagoro teoremą. Įžambinės ilgis c = ${hyp(x,y)} cm.`,
        rightTriangle(y, x, ['', `${x} cm`, '?'])),
      q(`Stačiakampės aikštelės ilgis ${y} m, plotis ${x} m. Kiek metrų sutrumpėtų kelias, jei vietoj dviejų kraštinių eitum tiesiai įstrižaine?`, x+y-z,
        `Rask įstrižainės ilgį. Palygink jį su kraštinių ilgių suma.`,
        `Einant palei kraštines kelias yra ${x} + ${y} = ${x+y} m. Pagal Pitagoro teoremą įstrižainė lygi ${hyp(x,y)} m. Skirtumas ${x+y} − ${z} = ${x+y-z} m.`),
    ];

    if (lesson === 2) {
      const d = c + (i%2 ? 0 : 1);
      const short = u + (i === 0 || i === 3 ? 1 : 0);
      const perimeter = short + v + w;
      const longest = [2,1,3,1,2][i];
      const edges = [[c,a,b],[a,c,b],[a,b,c]][longest-1];
      const e = w + (i%2 ? 1 : 0);
      const f = l + (i===1 || i===2 ? 1 : 0);
      const yesNo = 'Jei taip, įrašyk 1, jei ne, įrašyk 0.';
      const result = (right: boolean) => right
        ? 'Rezultatai sutampa. Pagal atvirkštinę Pitagoro teoremą trikampis statusis. Įrašyk 1.'
        : 'Rezultatai skiriasi, todėl trikampis nėra statusis. Įrašyk 0.';
      return [
        q(`Trikampio kraštinių ilgiai yra ${b}, ${c} ir ${a}. Kurio skaičiaus kvadratą reikia lyginti su kitų dviejų kvadratų suma, norint patikrinti, ar trikampis statusis?`, c,
          `Palygink ${b}, ${c} ir ${a}. Kuri kraštinė galėtų būti įžambinė?`,
          `Įžambinė turi būti ilgiausia kraštinė. Kadangi ${a} < ${b} < ${c}, tai su suma ${a}² + ${b}² lyginsi ${c}². Klausime prašoma paties skaičiaus, todėl įrašyk ${c}.`),
        q(`Ar trikampis, kurio kraštinių ilgiai yra ${a} cm, ${d} cm ir ${b} cm, yra statusis? ${yesNo}`, Number(d===c),
          `Ilgiausios kraštinės ilgis ${d} cm. Palygink jos ilgio kvadratą su suma ${a}² + ${b}².`,
          `Ilgiausios kraštinės ilgio kvadratas turi būti lygus kitų dviejų ilgių kvadratų sumai. ${compare(a,b,d)} ${result(d===c)}`),
        q(`Trikampyje ABC kraštinių ilgiai yra AB = ${e} cm, BC = ${v} cm ir CA = ${u} cm. Ar kampas C statusis? ${yesNo}`, Number(e===w),
          `Prieš kampą C yra kraštinė AB. Patikrink, ar ${e}² = ${v}² + ${u}².`,
          `Jei kampas C statusis, tai BC ir CA yra statiniai, o AB yra įžambinė. ${compare(v,u,e)} ${e===w?'Lygybė galioja, todėl ∠C = 90°. Įrašyk 1.':'Lygybė negalioja, todėl kampas C nėra statusis. Įrašyk 0.'}`),
        q(`Du mažesnieji Pitagoro skaičių trejeto skaičiai yra ${x} ir ${y}. Koks didžiausias šio trejeto skaičius?`, z,
          `Didžiausio skaičiaus kvadratas turi būti ${x}² + ${y}².`,
          `Pitagoro trejete dviejų mažesnių skaičių kvadratų suma lygi didžiausio skaičiaus kvadratui. Gauname ${x*x} + ${y*y} = ${z*z}. Ieškomas skaičius yra √${z*z} = ${z}.`),
        q(`Trikampio trumpiausia kraštinė yra ${u} cm, ilgiausia ${w} cm. Kokio ilgio centimetrais turi būti trečioji kraštinė, kad trikampis būtų statusis?`, v,
          `Jei ${w} cm ilgio kraštinė yra įžambinė, tai kurio statinio ilgį žinai?`,
          `Kad trikampis būtų statusis, turi galioti ${u}² + b² = ${w}². Taigi b² = ${w*w} − ${u*u} = ${v*v}. Trečiosios kraštinės ilgis b = √${v*v} = ${v} cm.`),
        q(`Trikampio ABC kraštinės AB = ${edges[0]} cm, BC = ${edges[1]} cm ir AC = ${edges[2]} cm. Kuris kampas statusis? 1) C, 2) A, 3) B. Įrašyk numerį.`, longest,
          `Palygink dviejų trumpesnių kraštinių ilgių kvadratų sumą su ilgiausios kraštinės ilgio kvadratu. Kuris kampas yra prieš ilgiausią kraštinę?`,
          `${compare(a,b,c)} Pagal atvirkštinę Pitagoro teoremą trikampis statusis. Prieš ilgiausią kraštinę ${['AB','BC','AC'][longest-1]} yra kampas ${'CAB'[longest-1]}. Įrašyk ${longest}.`),
        q(`Medinio rėmo kampo kraštinėse nuo viršūnės pažymėti du taškai. Vienas yra už ${j} cm, kitas už ${k} cm. Taškus skiria ${f} cm. Ar kampas statusis? ${yesNo}`, Number(f===l),
          `Sujunk taškus. Gautame trikampyje prieš tikrinamą kampą yra ${f} cm ilgio kraštinė.`,
          `Palygink kraštinių ilgių kvadratus. ${compare(j,k,f)} ${result(f===l)}`),
        q(`Trikampio kraštinių ilgiai yra ${z} cm, ${y} cm ir ${x} cm. Koks jo plotas kvadratiniais centimetrais?`, x*y/2,
          `Palygink ${z}² su ${x}² + ${y}². Jei trikampis statusis, vienas statinis yra pagrindas, kitas – aukštinė.`,
          `${compare(x,y,z)} Rezultatai sutampa, taigi trikampis statusis. Statiniai statmeni, todėl plotas lygus pusei jų ilgių sandaugos. S = ${x} · ${y} / 2 = ${x*y/2} cm².`),
        q(`Trikampio perimetras ${perimeter} cm, dvi jo kraštinės yra ${v} cm ir ${w} cm ilgio. Ar šis trikampis statusis? ${yesNo}`, Number(short===u),
          `Iš ${perimeter} cm atimk abiejų žinomų kraštinių ilgius. Tada patikrink, ar trikampis statusis.`,
          `Trečiosios kraštinės ilgis yra ${perimeter} − ${v} − ${w} = ${short} cm. ${compare(short,v,w)} ${result(short===u)}`),
        q(`Kurio trikampio vienas kampas statusis? 1) ${a}, ${b}, ${d}. 2) ${u}, ${v}, ${e}. Įrašyk numerį.`, d===c ? 1 : 2,
          `Abiem atvejais patikrink, ar ilgiausios kraštinės ilgio kvadratas lygus kitų dviejų ilgių kvadratų sumai.`,
          `Pirmasis trikampis. ${compare(a,b,d)} Antrasis trikampis. ${compare(u,v,e)} Lygybė galioja tik vienu atveju, todėl įrašyk ${d===c ? 1 : 2}.`),
      ];
    }

    if (lesson === 3) {
      const px = n+1, py = 2*n+3;
      return [
        q(`Skaičių tiesėje pažymėti taškai A(${n}) ir B(${py}). Koks atstumas AB?`, py-n,
          `Kiek vienetinių atkarpų telpa nuo ${n} iki ${py}?`,
          `Skaičių tiesėje atstumas lygus koordinačių skirtumo moduliui. Kadangi ${py} > ${n}, iš didesnės koordinatės atimk mažesnę. AB = ${py} − ${n} = ${py-n} vnt.`),
        q(`Skaičių tiesėje pažymėti M(−${px}) ir N(${y}). Koks atstumas MN?`, px+y,
          `Padalyk kelią nuo −${px} iki ${y} ties nuliu. Kokie abiejų dalių ilgiai?`,
          `Taškai yra skirtingose nulio pusėse. Nuo M iki nulio yra ${px} vnt., nuo nulio iki N yra ${y} vnt. Atstumus sudėk. MN = ${px} + ${y} = ${px+y} vnt.`),
        q(`Koordinačių plokštumoje pažymėti A(−${py}; ${n}) ir B(−${px}; ${n}). Koks atstumas AB?`, py-px,
          `Abiejų taškų antroji koordinatė yra ${n}. Kurios koordinatės skiriasi?`,
          `Taškai yra tame pačiame aukštyje, todėl reikia tik pirmųjų koordinačių skirtumo modulio. Atimti neigiamą skaičių reiškia pridėti jam priešingą skaičių. AB = |−${px} − (−${py})| = ${py} − ${px} = ${py-px} vnt.`),
        q(`Duoti taškai P(${x}; −${b}) ir R(${x}; ${a}). Koks atkarpos PR ilgis?`, a+b,
          `Abiejų taškų pirmoji koordinatė yra ${x}. Kiek reikia pakilti nuo P iki R?`,
          `Atkarpa vertikali, todėl atstumą rodo antrųjų koordinačių skirtumo modulis. PR = |${a} − (−${b})| = ${a} + ${b} = ${a+b} vnt.`),
        q(`Skaičių tiesėje taškas M(−${n}) yra atkarpos AB vidurys. Taško A koordinatė yra −${py}. Koks atstumas AB?`, 2*(py-n),
          `Rask atstumą nuo −${py} iki −${n}. Kokią visos atkarpos AB dalį jis sudaro?`,
          `Atstumas iki vidurio yra AM = |−${n} − (−${py})| = ${py-n} vnt. Kadangi AM = MB, abi dalys kartu sudaro AB = 2 · ${py-n} = ${2*(py-n)} vnt.`),
        q(`Koks atstumas nuo taško K(−${x}; ${y}) iki koordinačių pradžios O?`, z,
          `Pažymėk O(0; 0). Kiek reikia judėti į kairę ir kiek į viršų, kad pasiektum K(−${x}; ${y})?`,
          `Nuo O iki K į kairę reikia nueiti ${x} vnt., o į viršų ${y} vnt. Tai stačiojo trikampio statiniai. Tiesus atstumas yra įžambinės ilgis. OK = ${hyp(x,y)} vnt.`),
        q(`Rask atstumą tarp taškų A(${n}; ${px}) ir B(${n+a}; ${px+b}).`, c,
          `Pirmiausia atimk ${n} iš ${n+a}, paskui ${px} iš ${px+b}. Kokius statinius gausi?`,
          `Horizontalaus statinio ilgis yra ${n+a} − ${n} = ${a} vnt., vertikalaus ${px+b} − ${px} = ${b} vnt. Pagal Pitagoro teoremą įžambinės ilgis AB = ${hyp(a,b)} vnt.`),
        q(`Duoti taškai M(−${n}; ${v-n}) ir N(${fmt(u-n)}; −${n}). Koks atstumas MN?`, w,
          `Palygink pirmąsias koordinates ${fmt(u-n)} ir −${n}. Tą patį padaryk su antrosiomis koordinatėmis.`,
          `Horizontaliai taškus skiria ${fmt(u-n)} − (−${n}) = ${u} vnt., vertikaliai ${v-n} − (−${n}) = ${v} vnt. Šios atkarpos statmenos, todėl tiesus atstumas MN = ${hyp(u,v)} vnt.`),
        q(`Trikampio viršūnės yra A(−${a}; 0), B(0; ${b}) ir C(0; 0). Koks jo perimetras?`, a+b+c,
          `Atkarpos AC ir BC yra ant koordinačių ašių. Kaip iš jų ilgių ${a} ir ${b} rasti AB?`,
          `Koordinačių ašys statmenos, todėl AC ir BC yra statiniai. Jų ilgiai ${a} vnt. ir ${b} vnt. Pagal Pitagoro teoremą AB = ${hyp(a,b)} vnt. Sudėk kraštinių ilgius. P = ${a} + ${b} + ${c} = ${a+b+c} vnt.`),
        q(`Žemėlapyje pažymėti taškai A(−${u}; 0) ir B(0; ${v}). Vienas koordinačių vienetas atitinka ${10*n} m. Kiek metrų tiesia linija skiria šias vietas?`, w*10*n,
          `Pirma rask AB koordinačių vienetais. Kiek metrų gausi už kiekvieną iš jų, jei vienetas atitinka ${10*n} m?`,
          `Nuo A iki koordinačių pradžios yra ${u} vnt., nuo jos iki B yra ${v} vnt. Ašys statmenos, todėl AB = ${hyp(u,v)} vnt. Padaugink iš vienetą atitinkančio ilgio. Tikrasis atstumas yra ${w} · ${10*n} = ${w*10*n} m.`),
      ];
    }

    if (lesson === 4) {
      const h = 2*n+5, k = 2*n+3;
      return [
        q(`Stačiojo trikampio įžambinė yra ${2*h} cm ilgio. Koks statinio prieš 30° kampą ilgis centimetrais?`, h,
          `Rask pusę įžambinės, kurios ilgis ${2*h} cm.`,
          `Prieš 30° kampą esančio statinio ilgis lygus pusei įžambinės ilgio. Todėl ${2*h} cm dalyk iš dviejų. Statinio ilgis yra ${2*h} / 2 = ${h} cm.`,
          rightTriangle(h*Math.sqrt(3), h, ['', '?', `${2*h} cm`], true)),
        q(`Stačiajame trikampyje prieš 30° kampą yra ${a} m ilgio statinis. Koks įžambinės ilgis metrais?`, 2*a,
          `Kurią įžambinės dalį sudaro ${a} m ilgio statinis?`,
          `Prieš 30° kampą esantis statinis sudaro pusę įžambinės. Kad gautum visą įžambinę, padvigubink jo ilgį. Įžambinės ilgis yra 2 · ${a} = ${2*a} m.`,
          rightTriangle(a*Math.sqrt(3), a, ['', `${a} m`, '?'], true)),
        q(`Trikampyje ABC kampas C statusis, ∠A = 30°, AB = ${2*b} cm. Koks BC ilgis centimetrais?`, b,
          `Prieš kurį kampą yra BC? Kuri kraštinė yra ${2*b} cm ilgio įžambinė?`,
          `Prieš statųjį kampą C yra įžambinė AB, o prieš 30° kampą A yra statinis BC. Taigi BC ilgis lygus pusei AB ilgio. BC = ${2*b} / 2 = ${b} cm.`),
        q(`Stačiojo trikampio įžambinė yra ${k} cm ilgio, o vienas smailusis kampas lygus 60°. Koks trumpesnio statinio ilgis centimetrais?`, k/2,
          `Rask kitą smailųjį kampą. Pusę ${k} cm užrašyk dešimtaine trupmena.`,
          `Smailiųjų kampų suma yra 90°, tad kitas kampas lygus 90° − 60° = 30°. Prieš jį yra trumpesnis statinis. Jo ilgis lygus pusei įžambinės ilgio, taigi ${k} / 2 = ${fmt(k/2)} cm.`),
        q(`Stačiojo trikampio įžambinė yra ${2*c} cm ilgio, o trumpesnis statinis ${c} cm ilgio. Kiek laipsnių turi kampas prieš ${i%2 ? 'ilgesnį' : 'trumpesnį'} statinį?`, i%2 ? 60 : 30,
          `Palygink trumpesniojo statinio ilgį su puse įžambinės. Abu smailieji kampai kartu sudaro 90°.`,
          `Pusė įžambinės ilgio yra ${2*c} / 2 = ${c} cm. Prieš tokio ilgio statinį yra 30° kampas. ${i%2 ? 'Prieš ilgesnį statinį yra kitas kampas. Jo dydis 90° − 30° = 60°.' : 'Klausiama apie trumpesnį statinį, todėl įrašyk 30.'}`,
          rightTriangle(c*Math.sqrt(3), c, ['', `${c} cm`, `${2*c} cm`])),
        q(`Trikampyje KMN kampas K statusis, ∠M = 60°, KM = ${v} cm. Koks MN ilgis centimetrais?`, 2*v,
          `Rask kampą N. Būtent prieš jį yra ${v} cm ilgio statinis KM.`,
          `Stačiojo trikampio smailiųjų kampų suma lygi 90°, todėl ∠N = 90° − 60° = 30°. Statinis KM yra prieš šį kampą, tad įžambinė MN dvigubai ilgesnė. MN = 2 · ${v} = ${2*v} cm.`),
        q(`Stačiakampio įstrižainė yra ${2*u} cm ilgio ir su ilgesne kraštine sudaro 30° kampą. Koks trumpesnės kraštinės ilgis centimetrais?`, u,
          `Nubrėžk ${2*u} cm ilgio įstrižainę. Kuri kraštinė atsidūrė prieš 30° kampą?`,
          `Įstrižainė padalija stačiakampį į du stačiuosius trikampius. Ji yra įžambinė, o trumpesnė kraštinė yra statinis prieš 30° kampą. Jo ilgis ${2*u} / 2 = ${u} cm.`),
        q(`Stačiojo trikampio smailiojo kampo priekampis lygus 120°. Įžambinės ilgis ${2*w} cm. Koks trumpesnio statinio ilgis centimetrais?`, w,
          `Iš 180° atimk priekampį. Kurį iš dviejų smailiųjų kampų reikia rasti, kad galėtum padalyti ${2*w} cm pusiau?`,
          `Kampas ir jo priekampis sudaro 180°, tad vienas smailusis kampas yra 180° − 120° = 60°. Kitas yra 90° − 60° = 30°. Prieš jį esantis trumpesnis statinis lygus pusei įžambinės, taigi jo ilgis ${2*w} / 2 = ${w} cm.`),
        q(`Stačiojo trikampio vienas kampas yra 30°. Įžambinės ir trumpesnio statinio ilgių suma lygi ${3*h} cm. Koks įžambinės ilgis centimetrais?`, 2*h,
          `Trumpesnio statinio ilgį laikyk viena dalimi. Kiek tokių dalių sudaro visa ${3*h} cm suma?`,
          `Trumpesnis statinis yra prieš 30° kampą. Jo ilgis sudaro vieną dalį, o įžambinės ilgis dvi tokias dalis. Viena dalis yra ${3*h} / 3 = ${h} cm. Įžambinės ilgis 2 · ${h} = ${2*h} cm.`),
        q(`Vertikalus ${3*n} m aukščio stulpas lūžo. Viršutinė dalis liko prikibusi ties lūžiu, o jos galas palietė horizontalią žemę. Ši dalis su žeme sudaro 30° kampą. Kokiame aukštyje metrais stulpas lūžo?`, n,
          `Nupiešk stačiąją ir pasvirusią stulpo dalis. Kuri yra įžambinė? Abiejų dalių ilgiai kartu sudaro ${3*n} m.`,
          `Pasvirusi dalis yra įžambinė, o stovinti dalis yra statinis prieš 30° kampą. Jei stovinčios dalies ilgis yra x, tai pasvirusios yra 2x. Visas ilgis x + 2x = ${3*n} m. Lūžio aukštis x = ${3*n} / 3 = ${n} m.`),
      ];
    }

    if (lesson === 5) {
      const alpha = 30+8*n, beta = 90-alpha/2;
      return [
        q(`Lygiakraščio trikampio kraštinės ilgis ${a} cm. Koks jo perimetras centimetrais?`, 3*a,
          `Kiek trikampio kraštinių yra po ${a} cm?`,
          `Visos trys lygiakraščio trikampio kraštinės lygios. Sudėk jų ilgius. P = ${a} + ${a} + ${a} = 3 · ${a} = ${3*a} cm.`),
        q(`Lygiašonio trikampio kampas prie pagrindo yra ${alpha}°. Kiek laipsnių turi kitas kampas prie pagrindo?`, alpha,
          `Prieš vieną šoninę kraštinę yra ${alpha}° kampas. Palygink abi šonines kraštines.`,
          `Šoninės kraštinės lygios, todėl lygūs ir prieš jas esantys kampai prie pagrindo. Pirmasis kampas lygus ${alpha}°, taigi ir antrasis kampas lygus ${alpha}°.`),
        q(`Trikampyje ABC kampai A ir C lygūs. AB = ${c} cm, AC = ${a} cm. Koks BC ilgis centimetrais?`, c,
          `Kuriam kampui priešinga ${c} cm ilgio kraštinė AB? Surask kraštinę prieš kitą tokio pat dydžio kampą.`,
          `Prieš kampą C yra AB, o prieš kampą A yra BC. Prieš lygius kampus esančios kraštinės lygios, todėl BC = AB = ${c} cm.`),
        q(`Trikampyje ABC kraštinės AB ir BC lygios, ∠B = ${alpha}°. Kiek laipsnių turi kampas A?`, beta,
          `Iš 180° atimk ${alpha}°. Kaip likusią sumą pasidalija kampai A ir C?`,
          `Kampai A ir C yra prieš lygias kraštines, todėl jie lygūs. Jų suma lygi 180° − ${alpha}° = ${2*beta}°. Padalyk ją pusiau. ∠A = ${2*beta}° / 2 = ${beta}°.`),
        q(`Lygiašonio trikampio perimetras ${2*b+a} cm, pagrindas ${a} cm ilgio. Koks vienos šoninės kraštinės ilgis centimetrais?`, b,
          `Iš perimetro atimk ${a} cm ilgio pagrindą. Kiek lygių kraštinių liks?`,
          `Abi šoninės kraštinės kartu yra ${2*b+a} − ${a} = ${2*b} cm ilgio. Kadangi jos lygios, vienos šoninės kraštinės ilgis yra ${2*b} / 2 = ${b} cm.`),
        q(`Trikampyje ABC kraštinės AB ir BC lygios. Pusiaukampinė BD kerta pagrindą AC taške D. Jei AD = ${n} cm, o AB = ${z} cm, koks trikampio perimetras centimetrais?`, 2*(z+n),
          `BD yra ir pusiaukraštinė. Jei AD = ${n} cm, koks DC ilgis?`,
          `Lygiašonio trikampio pusiaukampinė BD dalija pagrindą pusiau, tad AC = 2 · ${n} = ${2*n} cm. Abi šoninės kraštinės yra po ${z} cm. Sudėk visus ilgius. P = ${2*n} + ${z} + ${z} = ${2*(z+n)} cm.`),
        q(`Lygiašonio trikampio kampo prie pagrindo priekampis yra ${180-alpha}°. Kiek laipsnių turi kampas tarp šoninių kraštinių?`, 180-2*alpha,
          `Iš 180° atimk priekampį ${180-alpha}°. Kiek tokių vidaus kampų yra prie pagrindo?`,
          `Kampas su savo priekampiu sudaro 180°, tad kampas prie pagrindo yra 180° − ${180-alpha}° = ${alpha}°. Abu kampai prie pagrindo lygūs. Iš trikampio kampų sumos atimk juos abu. Liks 180° − 2 · ${alpha}° = ${180-2*alpha}°.`),
        q(`Lygiašonio trikampio pagrindas yra ${2*a} cm, o šoninė kraštinė ${c} cm ilgio. Koks aukštinės į pagrindą ilgis centimetrais?`, b,
          `Nubrėžk aukštinę. Ji padalija ${2*a} cm ilgio pagrindą pusiau. Kur yra įžambinė?`,
          `Aukštinė ir pusė pagrindo yra stačiojo trikampio statiniai. Pusė pagrindo yra ${2*a} / 2 = ${a} cm. Įžambinė yra ${c} cm ilgio šoninė kraštinė. Pagal Pitagoro teoremą h = ${leg(c,a)} cm.`),
        q(`Lygiašonio trikampio šoninės kraštinės yra po ${z} cm, o pagrindas ${2*x} cm ilgio. Koks trikampio plotas kvadratiniais centimetrais?`, x*y,
          `Aukštinei rasti naudok pusę pagrindo, o plotui apskaičiuoti imk visą ${2*x} cm ilgio pagrindą.`,
          `Aukštinė padalija pagrindą į dvi dalis po ${2*x} / 2 = ${x} cm. Šoninė kraštinė yra įžambinė, tad h = ${leg(z,x)} cm. Trikampio plotas lygus pusei pagrindo ilgio ir aukštinės ilgio sandaugos. S = ${2*x} · ${y} / 2 = ${x*y} cm².`),
        q(`Lygiašonio trikampio šoninė kraštinė yra ${w} cm, o aukštinė į pagrindą ${v} cm ilgio. Koks trikampio perimetras centimetrais?`, 2*(w+u),
          `Pradėk nuo stačiojo trikampio, kurio įžambinė yra ${w} cm, o vienas statinis ${v} cm. Kurią pagrindo dalį rasi?`,
          `Aukštinė padalija pagrindą pusiau. Pagal Pitagoro teoremą pusės pagrindo ilgis yra ${leg(w,v)} cm. Visas pagrindas yra 2 · ${u} = ${2*u} cm ilgio. Pridėk abi šonines kraštines. P = ${2*u} + 2 · ${w} = ${2*(w+u)} cm.`),
      ];
    }

    if (lesson === 6) {
      const p = a+b+c, l = n+4, m = n+6, r = n+8;
      return [
        q(`Trikampio kraštinės ilgis ${2*l} cm. Koks jai lygiagrečios vidurio linijos ilgis centimetrais?`, l,
          `Kokią ${2*l} cm ilgio kraštinės dalį sudaro jai lygiagreti vidurio linija?`,
          `Trikampio vidurio linija lygi pusei jai lygiagrečios kraštinės ilgio. Pusę gausi padalijęs iš dviejų. Vidurio linijos ilgis ${2*l} / 2 = ${l} cm.`),
        q(`Trikampio vidurio linijos ilgis ${u} cm. Koks jai lygiagrečios kraštinės ilgis centimetrais?`, 2*u,
          `Jei pusė kraštinės yra ${u} cm, kaip rasti visą kraštinę?`,
          `Vidurio linijos ilgis sudaro pusę jai lygiagrečios kraštinės ilgio. Visos kraštinės ilgį gausi sudėjęs dvi tokias dalis. Jis lygus ${u} + ${u} = ${2*u} cm.`),
        q(`M ir N yra trikampio ABC kraštinių AB ir AC vidurio taškai. BC = ${2*n+9} cm. Koks atkarpos MN ilgis centimetrais?`, n+4.5,
          `Ar atkarpa MN yra lygiagreti ${2*n+9} cm ilgio kraštinei BC?`,
          `MN jungia dviejų kraštinių vidurius, todėl tai vidurio linija. Ji lygiagreti trečiajai kraštinei BC ir lygi pusei jos ilgio. MN = BC / 2 = ${2*n+9} / 2 = ${fmt(n+4.5)} cm.`),
        q(`Trikampio ABC kraštinės AB ir BC yra po ${2*m} cm, o AC = ${2*l} cm. Koks trumpiausios vidurio linijos ilgis centimetrais?`, l,
          `Palygink ilgius ${2*m} cm ir ${2*l} cm. Su kuria kraštine lygiagreti trumpiausia vidurio linija?`,
          `Kiekvienos vidurio linijos ilgis lygus pusei jai lygiagrečios kraštinės ilgio. Trumpiausia kraštinė yra AC, nes ${2*l} < ${2*m}. Todėl trumpiausios vidurio linijos ilgis ${2*l} / 2 = ${l} cm.`),
        q(`Trikampio kraštinių ilgiai yra ${a} cm, ${b} cm ir ${c} cm. Sujungus šių kraštinių vidurius gautas naujas trikampis. Koks jo perimetras centimetrais?`, p/2,
          `Kiekviena naujo trikampio kraštinė yra vidurio linija. Pirmiausia sudėk ${a}, ${b} ir ${c}.`,
          `Pradinio trikampio perimetras yra ${a} + ${b} + ${c} = ${p} cm. Kiekviena naujojo trikampio kraštinė perpus trumpesnė už atitinkamą senąją, tad ir perimetras perpus mažesnis. P = ${p} / 2 = ${fmt(p/2)} cm.`),
        q(`Trikampio vidurio linijų ilgiai yra ${l} cm, ${m} cm ir ${r} cm. Koks paties trikampio perimetras centimetrais?`, 2*(l+m+r),
          `Vidurio linijos ilgis ${l} cm. Kiek kartų ilgesnė jai lygiagreti kraštinė? Taip pat rask kitas dvi kraštines.`,
          `Kiekviena trikampio kraštinė dvigubai ilgesnė už jai lygiagrečią vidurio liniją. Todėl pakanka padvigubinti jų ilgių sumą. Suma yra ${l} + ${m} + ${r} = ${l+m+r} cm, tad P = 2 · ${l+m+r} = ${2*(l+m+r)} cm.`),
        q(`Trikampio ABC perimetras ${2*(l+m+r)} cm, AB = ${2*l} cm, AC = ${2*m} cm. Koks kraštinei BC lygiagrečios vidurio linijos ilgis centimetrais?`, r,
          `Iš ${2*(l+m+r)} cm atimk žinomų kraštinių ilgius. Kurią gauto ilgio dalį reikia rasti?`,
          `Perimetras yra trijų kraštinių ilgių suma, todėl BC = ${2*(l+m+r)} − ${2*l} − ${2*m} = ${2*r} cm. Vidurio linijos ilgis lygus pusei BC ilgio, taigi ${2*r} / 2 = ${r} cm.`),
        q(`Trikampio ABC vidurio linija MN lygiagreti kraštinei BC. Duoti taškai M(−${n}; 2) ir N(${m}; 2). Koks BC ilgis koordinačių vienetais?`, 2*(n+m),
          `Taškai vienodame aukštyje. Rask atstumą tarp −${n} ir ${m}, tada pagalvok, kuri atkarpa ilgesnė.`,
          `Antrosios koordinatės sutampa, todėl MN = |${m} − (−${n})| = ${n+m} vnt. Vidurio linija sudaro pusę jai lygiagrečios kraštinės, todėl BC = 2 · ${n+m} = ${2*(n+m)} vnt.`),
        q(`Stačiojo trikampio statiniai yra ${x} cm ir ${y} cm ilgio. Koks įžambinei lygiagrečios vidurio linijos ilgis centimetrais?`, z/2,
          `Pritaikyk Pitagoro teoremą statiniams, kurių ilgiai ${x} cm ir ${y} cm. Kurią gauto ilgio dalį imsi?`,
          `Pirmiausia rask įžambinę. Pagal Pitagoro teoremą jos ilgis c = ${hyp(x,y)} cm. Įžambinei lygiagrečios vidurio linijos ilgis lygus pusei c, taigi ${z} / 2 = ${fmt(z/2)} cm.`),
        q(`Trikampio plotas yra ${4*v} cm². Koks trikampio, kurio kraštinės yra visos trys vidurio linijos, plotas kvadratiniais centimetrais?`, v,
          `Nubrėžk visas tris vidurio linijas. Į kiek vienodų trikampių jos padalija ${4*v} cm² plotą?`,
          `Kiekviena vidurio linija lygi pusei atitinkamos kraštinės. Todėl visi keturi maži trikampiai turi tokius pačius kraštinių ilgius ir vienodus plotus. Viduriniam trikampiui tenka ketvirtadalis viso ploto. S = ${4*v} / 4 = ${v} cm².`),
      ];
    }

    if (lesson === 7) {
      const p = n+3, r = 3*n+7, m = 2*n+5;
      const side = n+5;
      return [
        q(`Trapecijos pagrindų ilgių suma lygi ${2*r} cm. Koks vidurio linijos ilgis centimetrais?`, r,
          `Pagrindų ilgių suma ${2*r} cm jau duota. Kurią šios sumos dalį sudaro vidurio linijos ilgis?`,
          `Trapecijos vidurio linijos ilgis lygus pusei pagrindų ilgių sumos. Duotą sumą dalyk iš dviejų. Vidurio linijos ilgis yra ${2*r} / 2 = ${r} cm.`),
        q(`Trapecijos pagrindų ilgiai yra ${p} cm ir ${r} cm. Koks jos vidurio linijos ilgis centimetrais?`, m,
          `Sudėk ${p} ir ${r}. Kad rastum šių dviejų skaičių vidurkį, ką darysi su suma?`,
          `Vidurio linijos ilgis yra abiejų pagrindų ilgių vidurkis. Pagrindų ilgių suma lygi ${p} + ${r} = ${2*m} cm. Padalyk ją pusiau. Vidurio linijos ilgis ${2*m} / 2 = ${m} cm.`),
        q(`Trapecijos vidurio linijos ilgis ${a} cm. Kokia abiejų pagrindų ilgių suma centimetrais?`, 2*a,
          `Jei pusė pagrindų ilgių sumos yra ${a} cm, kiek sudaro visa suma?`,
          `Vidurio linijos ilgis sudaro pusę pagrindų ilgių sumos. Visą sumą gausi padvigubinęs vidurio linijos ilgį. Pagrindų ilgių suma lygi 2 · ${a} = ${2*a} cm.`),
        q(`Trapecijos ABCD pagrindai yra AD ir BC. Taškai M ir N yra šoninių kraštinių AB ir CD viduriai. AD = ${r+1} cm, BC = ${p} cm. Koks MN ilgis centimetrais?`, m+0.5,
          `Ką jungia atkarpa MN? Pagalvok, kaip jos ilgis susijęs su ${r+1} cm ir ${p} cm ilgio pagrindais.`,
          `MN jungia šoninių kraštinių vidurius, todėl tai trapecijos vidurio linija. Jos ilgis lygus pusei pagrindų ilgių sumos. MN = (${r+1} + ${p}) / 2 = ${2*m+1} / 2 = ${fmt(m+0.5)} cm.`),
        q(`Trapecijos trumpesnis pagrindas yra ${p} cm, o vidurio linija ${m} cm ilgio. Koks ilgesnio pagrindo ilgis centimetrais?`, r,
          `Padvigubink ${m} cm. Kurią gautos sumos dalį jau žinai?`,
          `Pagrindų ilgių suma dvigubai didesnė už vidurio linijos ilgį. Ji lygi 2 · ${m} = ${2*m} cm. Atimk trumpesnio pagrindo ilgį. Ilgesnio pagrindo ilgis yra ${2*m} − ${p} = ${r} cm.`),
        q(`Trapecijos vidurio linijos ilgis ${m} cm, aukštinė ${p} cm ilgio. Koks trapecijos plotas kvadratiniais centimetrais?`, m*p,
          `Trapecijos ploto formulėje pusę pagrindų ilgių sumos pakeisk vidurio linijos ilgiu ${m} cm.`,
          `Trapecijos plotas lygus pusei pagrindų ilgių sumos, padaugintai iš aukštinės ilgio. Pusė sumos jau žinoma, tai vidurio linijos ilgis. Todėl S = ${m} · ${p} = ${m*p} cm².`),
        q(`Trapecijos plotas yra ${r*side} cm², o aukštinės ilgis ${side} cm. Koks vidurio linijos ilgis centimetrais?`, r,
          `Iš kokio skaičiaus reikia padauginti aukštinės ilgį ${side} cm, kad gautum plotą ${r*side} cm²?`,
          `Trapecijos plotas lygus vidurio linijos ir aukštinės ilgių sandaugai. Jei vidurio linijos ilgis m, tai m · ${side} = ${r*side}. Padalyk plotą iš aukštinės ilgio. m = ${r*side} / ${side} = ${r} cm.`),
        q(`Lygiašonės trapecijos vidurio linija yra ${m} cm ilgio, o viena šoninė kraštinė ${side} cm ilgio. Koks trapecijos perimetras centimetrais?`, 2*(m+side),
          `Dvigubas vidurio linijos ilgis duos pagrindų ilgių sumą. Kiek kartų reikės pridėti ${side} cm?`,
          `Pagrindų ilgių suma lygi 2 · ${m} = ${2*m} cm. Lygiašonės trapecijos šoninės kraštinės lygios, todėl jų ilgių suma yra 2 · ${side} = ${2*side} cm. Sudėk abi sumas. P = ${2*m} + ${2*side} = ${2*(m+side)} cm.`),
        q(`Trapecijos pagrindų ilgiai skiriasi ${r-p} cm, o vidurio linijos ilgis ${m} cm. Koks trumpesnio pagrindo ilgis centimetrais?`, p,
          `Padvigubink ${m} cm. Jei iš pagrindų ilgių sumos atimsi jų skirtumą, liks du vienodi ilgiai.`,
          `Pagrindų ilgių suma yra 2 · ${m} = ${2*m} cm. Atimk tiek, kiek vienas pagrindas ilgesnis už kitą. Liks du vienodi ilgiai, kurių suma ${2*m} − ${r-p} = ${2*p} cm. Trumpesnio pagrindo ilgis yra ${2*p} / 2 = ${p} cm.`),
        q(`Trapecijos pagrindų ilgių santykis yra 1 : 3. Vidurio linija yra ${2*side} cm ilgio. Koks ilgesnio pagrindo ilgis centimetrais?`, 3*side,
          `Pagrindų ilgių suma lygi dvigubam vidurio linijos ilgiui 2 · ${2*side}. Į kiek lygių dalių ją dalysi?`,
          `Pagrindų ilgių suma yra 2 · ${2*side} = ${4*side} cm. Trumpesnis pagrindas sudaro vieną dalį, ilgesnis tris dalis. Viena dalis yra ${4*side} / (1 + 3) = ${side} cm. Ilgesnio pagrindo ilgis 3 · ${side} = ${3*side} cm.`),
      ];
    }
    return [];
  });
}
