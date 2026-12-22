// Keep the ten skills interleaved. The lesson bank draws one variant per skill.
type Question = { expression: string; answer: string; hint: string; solution: string };
function q(expression: string, value: number, hint: string, solution: string): Question {
  return { expression, answer: String(value).replace('.', ','), hint, solution };
}

function prism(k: number) {
  const a = k + 2, b = k + 4, h = k + 5;
  const x = 3*k, y = 4*k, z = 5*k, p = x+y+z;
  return [
    q(`Stačiosios prizmės pagrindo plotas ${a} cm², aukštis ${h} cm. Koks tūris (cm³)?`, a*h,
      'Pagrindo plotą padaugink iš aukščio.', `V = ${a} · ${h} = ${a*h} cm³.`),
    q(`Kubo briauna yra ${b} cm. Koks keturių šoninių sienų plotų sumos dydis (cm²)?`, 4*b*b,
      'Kiekviena siena yra kvadratas.', `Keturių sienų plotas yra 4 · ${b}² = ${4*b*b} cm².`),
    q(`Stačiosios prizmės pagrindo perimetras ${4*a} cm, aukštis ${h} cm. Koks šoninio paviršiaus plotas (cm²)?`, 4*a*h,
      'Šoninės išklotinės ilgis lygus pagrindo perimetrui.', `Stačiakampio plotas yra ${4*a} · ${h} = ${4*a*h} cm².`),
    q(`Stačiakampės dėžės dugno matmenys ${a} cm ir ${b} cm. Tūris ${a*b*h} cm³. Koks dėžės aukštis (cm)?`, h,
      'Tūrį padalyk iš dugno ploto.', `Dugno plotas ${a} · ${b} = ${a*b} cm². H = ${a*b*h} ÷ ${a*b} = ${h} cm.`),
    q(`Stačiosios prizmės pagrindas yra statusis trikampis, kurio statiniai ${a} cm ir ${2*b} cm. Prizmės aukštis ${h} cm. Koks jos tūris (cm³)?`, a*b*h,
      'Statinių sandauga yra dvigubai didesnė už trikampio plotą.', `V = (${a} · ${2*b} ÷ 2) · ${h} = ${a*b*h} cm³.`),
    q(`Uždaros dėžutės pagrindas yra kvadratas, kurio kraštinė ${a} cm. Dėžutė yra ${h} cm aukščio stačioji prizmė. Koks visas paviršiaus plotas (cm²)?`, 2*a*a+4*a*h,
      'Susumuok dviejų kvadratų ir keturių stačiakampių plotus.', `S = 2 · ${a}² + 4 · ${a} · ${h} = ${2*a*a+4*a*h} cm².`),
    q(`Stačiosios prizmės pagrindas – kvadratas, kurio įstrižainė ${2*a} cm. Prizmės aukštis ${b} cm. Koks tūris (cm³)?`, 2*a*a*b,
      'Kvadrato įstrižainės ilgio kvadratas lygus dvigubam pagrindo plotui.', `Pagrindo plotas ${2*a}² ÷ 2 = ${2*a*a} cm². V = ${2*a*a} · ${b} = ${2*a*a*b} cm³.`),
    q(`Stačiakampio gretasienio matmenys ${x} cm, ${y} cm ir ${12*k} cm. Kokio ilgio jo erdvinė įstrižainė (cm)?`, 13*k,
      'Pritaikyk Pitagoro teoremą pagrindui, tada trikampiui su aukštine.', `Pagrindo įstrižainė √(${x}² + ${y}²) = ${z} cm. Erdvinė įstrižainė √(${z}² + ${12*k}²) = ${13*k} cm.`),
    q(`Stačiosios prizmės pagrindas yra rombas, kurio įstrižainės ${2*x} cm ir ${2*y} cm. Prizmės aukštis ${h} cm. Koks šoninio paviršiaus plotas (cm²)?`, 4*z*h,
      'Rombo įstrižainės dalija viena kitą pusiau ir kertasi stačiu kampu.', `Kraštinė √(${x}² + ${y}²) = ${z} cm. Šonų plotas 4 · ${z} · ${h} = ${4*z*h} cm².`),
    q(`Stačiosios prizmės pagrindas yra statusis trikampis. Vienas statinis ${x} cm, įžambinė ${z} cm. Šoninio paviršiaus plotas ${p*h} cm². Koks prizmės tūris (cm³)?`, x*y*h/2,
      'Rask antrą statinį, pagrindo perimetrą ir prizmės aukštį.', `Statinis √(${z}² − ${x}²) = ${y} cm. Perimetras ${x} + ${y} + ${z} = ${p} cm. H = ${p*h} ÷ ${p} = ${h} cm. V = ${x} · ${y} ÷ 2 · ${h} = ${x*y*h/2} cm³.`),
  ];
}

function pyramid(k: number) {
  const a = k + 3, h = 3*(k+1), b = 6*k, m = 5*k;
  const base = `Taisyklingosios keturkampės piramidės pagrindo kraštinė ${b} cm`;
  return [
    q(`Piramidės pagrindo plotas ${a*a} cm², aukštis ${h} cm. Koks jos tūris (cm³)?`, a*a*h/3,
      'Pagrindo ploto ir aukščio sandaugą padalyk iš trijų.', `V = ${a*a} · ${h} ÷ 3 = ${a*a*h/3} cm³.`),
    q(`Taisyklingosios keturkampės piramidės pagrindo perimetras ${4*a} cm. Koks pagrindo plotas (cm²)?`, a*a,
      'Pagrindas yra kvadratas.', `Kraštinė ${4*a} ÷ 4 = ${a} cm. Pagrindo plotas ${a}² = ${a*a} cm².`),
    q(`${base}, apotema ${m} cm. Koks vienos šoninės sienos plotas (cm²)?`, b*m/2,
      'Apotema yra šoninio trikampio aukštinė.', `Vieno trikampio plotas ${b} · ${m} ÷ 2 = ${b*m/2} cm².`),
    q(`Taisyklingosios trikampės piramidės pagrindo kraštinė ${2*a} cm, apotema ${h} cm. Koks jos šoninio paviršiaus plotas (cm²)?`, 3*a*h,
      'Šoninį paviršių sudaro trys vienodi trikampiai.', `Trijų trikampių plotas 3 · ${2*a} · ${h} ÷ 2 = ${3*a*h} cm².`),
    q(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${a} cm, tūris ${a*a*h/3} cm³. Koks piramidės aukštis (cm)?`, h,
      'Iš V = Sₚ · H ÷ 3 išreikšk H.', `H = 3 · ${a*a*h/3} ÷ ${a}² = ${h} cm.`),
    q(`${base}, apotema ${m} cm. Koks viso paviršiaus plotas (cm²)?`, b*b+2*b*m,
      'Prie keturių šoninių sienų plotų sumos pridėk kvadrato plotą.', `S = 4 · ${b} · ${m} ÷ 2 + ${b}² = ${b*b+2*b*m} cm².`),
    q(`Taisyklingojo tetraedro briaunos ilgis ${a} cm. Viso paviršiaus plotas yra □√3 cm². Įrašyk trūkstamą skaičių.`, a*a,
      'Vienas lygiakraštis trikampis užima a²√3 ÷ 4.', `S = 4 · ${a}²√3 ÷ 4 = ${a*a}√3 cm².`),
    q(`${base}, piramidės aukštis ${4*k} cm. Koks apotemos ilgis (cm)?`, m,
      'Atstumas nuo kvadrato centro iki kraštinės lygus pusei kraštinės ilgio.', `Apotema yra įžambinė. Jos ilgis √(${3*k}² + ${4*k}²) = ${m} cm.`),
    q(`${base}, šoninė briauna ${m} cm. Koks šoninio paviršiaus plotas (cm²)?`, 2*b*4*k,
      'Pusė pagrindo kraštinės ir apotema yra stačiojo trikampio statiniai.', `Apotema √(${m}² − ${3*k}²) = ${4*k} cm. Šonų plotas 4 · ${b} · ${4*k} ÷ 2 = ${2*b*4*k} cm².`),
    q(`Taisyklingosios keturkampės piramidės pagrindo plotas ${b*b} cm², apotema ${m} cm. Koks piramidės tūris (cm³)?`, b*b*4*k/3,
      'Rask pagrindo kraštinę. Pusė jos ilgio ir piramidės aukštis yra statiniai, apotema – įžambinė.', `Kraštinė √${b*b} = ${b} cm. H = √(${m}² − ${3*k}²) = ${4*k} cm. V = ${b*b} · ${4*k} ÷ 3 = ${b*b*4*k/3} cm³.`),
  ];
}


function cylinder(k: number) {
  const r = k + 1, h = k + 5, s = 2*r*h, v = r*r*h;
  const given = `Ritinio pagrindo spindulys ${r} cm, aukštis ${h} cm.`;
  return [
    q(`Stačiakampis, kurio kraštinės ${r} cm ir ${h} cm, sukamas apie ilgesniąją kraštinę. Koks gauto ritinio pagrindo spindulys (cm)?`, r,
      'Sukimosi ašis eina per ilgesniąją kraštinę.', `Atstumas nuo ašies iki priešingos kraštinės yra ${r} cm. Tai ir yra spindulys.`),
    q(`Ritinio skersmuo ${2*r} cm. Vieno pagrindo plotas yra □π cm². Įrašyk trūkstamą skaičių.`, r*r,
      'Pagrindo plotas yra πr².', `Spindulys ${2*r} ÷ 2 = ${r} cm. Pagrindo plotas π · ${r}² = ${r*r}π cm².`),
    q(`${given} Tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, v,
      'Skritulio plotą padaugink iš aukščio.', `V = π · ${r}² · ${h} = ${v}π cm³.`),
    q(`${given} Šoninio paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, s,
      'Etiketės ilgis lygus pagrindo apskritimo ilgiui.', `Šono plotas 2π · ${r} · ${h} = ${s}π cm².`),
    q(`Ritinio skersmuo ${2*r} cm, šoninio paviršiaus plotas ${s}π cm². Koks ritinio aukštis (cm)?`, h,
      'Šoninio paviršiaus plotą padalyk iš pagrindo apskritimo ilgio πd.', `H = ${s}π ÷ (${2*r}π) = ${h} cm.`),
    q(`${given} Viso paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, s+2*r*r,
      'Prie šoninio paviršiaus pridėk du skritulius.', `S = 2π · ${r} · ${h} + 2π · ${r}² = ${s+2*r*r}π cm².`),
    q(`Ritinio tūris yra ${v}π cm³, o aukštis ${h} cm. Koks pagrindo skersmuo (cm)?`, 2*r,
      'Pagrindo plotą padalyk iš π ir ištrauk kvadratinę šaknį. Taip rasi spindulį.', `Pagrindo plotas ${v}π ÷ ${h} = ${r*r}π cm². Skersmuo 2 · √${r*r} = ${2*r} cm.`),
    q(`Ritinio formos talpyklos be dangčio aukštis ${h} dm, dugno apskritimo ilgis ${2*r}π dm. Išorės plotas kartu su dugnu yra □π dm². Įrašyk trūkstamą skaičių.`, s+r*r,
      'Rask spindulį iš apskritimo ilgio. Pridėk tik vieną pagrindą.', `r = ${2*r}π ÷ (2π) = ${r} dm. S = ${2*r}π · ${h} + π · ${r}² = ${s+r*r}π dm².`),
    q(`Stačiakampio įstrižainė ${5*k} cm, trumpesnioji kraštinė ${3*k} cm. Jis sukamas apie trumpesniąją kraštinę. Gauto ritinio tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, 48*k**3,
      'Sukimosi ašis rodo aukštį. Spindulį rask taikydamas Pitagoro teoremą.', `r = √(${5*k}² − ${3*k}²) = ${4*k} cm. V = π · ${4*k}² · ${3*k} = ${48*k**3}π cm³.`),
    q(`Ritinio tūris ${v}π cm³, šoninio paviršiaus plotas ${s}π cm². Koks pagrindo spindulys (cm)?`, r,
      'Padalyk tūrio formulę iš šoninio paviršiaus ploto formulės. Kas susiprastina?', `πr²H ÷ (2πrH) = r ÷ 2. Taigi r = 2 · ${v}π ÷ (${s}π) = ${r} cm.`),
  ];
}

function cone(k: number) {
  const r = 3*k, h = 4*k, l = 5*k, v = r*r*h/3;
  const given = `Kūgio pagrindo spindulys ${r} cm, sudaromoji ${l} cm.`;
  return [
    q(`Statusis trikampis, kurio statiniai ${r} cm ir ${h} cm, sukamas apie ilgesnįjį statinį. Koks kūgio pagrindo spindulys (cm)?`, r,
      'Vienas statinis yra aukštinė, o kitas – spindulys.', `Sukimosi ašis eina per ${h} cm statinį. Spindulys lygus kitam statiniui, taigi ${r} cm.`),
    q(`Kūgio ir ritinio pagrindai bei aukščiai vienodi. Ritinio tūris ${27*k} cm³. Koks kūgio tūris (cm³)?`, 9*k,
      'Kūgio tūris sudaro trečdalį ritinio tūrio.', `V = ${27*k} ÷ 3 = ${9*k} cm³.`),
    q(`Kūgio aukštis ${h} cm, pagrindo spindulys ${r} cm. Koks sudaromosios ilgis (cm)?`, l,
      'Sudaromoji yra stačiojo trikampio įžambinė.', `l = √(${h}² + ${r}²) = ${l} cm.`),
    q(`${given} Šoninio paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, r*l,
      'Daugink π, spindulį ir sudaromosios ilgį.', `Šono plotas π · ${r} · ${l} = ${r*l}π cm².`),
    q(`Kūgio skersmuo ${2*r} cm, aukštis ${h} cm. Tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, v,
      'Pirmiausia skersmenį padalyk pusiau. Tada taikyk V = πr²H ÷ 3.', `r = ${2*r} ÷ 2 = ${r} cm. V = π · ${r}² · ${h} ÷ 3 = ${v}π cm³.`),
    q(`${given} Viso paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, r*(r+l),
      'Prie šono ploto pridėk vieną skritulį.', `S = π · ${r} · ${l} + π · ${r}² = ${r*(r+l)}π cm².`),
    q(`Kūgio šoninio paviršiaus plotas ${r*l}π cm², sudaromoji ${l} cm. Koks pagrindo skersmuo (cm)?`, 2*r,
      'Padalijęs šono plotą iš πl rasi spindulį.', `r = ${r*l}π ÷ (${l}π) = ${r} cm. Skersmuo 2 · ${r} = ${2*r} cm.`),
    q(`Iš popierinio ${2*r} cm spindulio pusskritulio padaryta kūgio formos kepurėlė. Tiesūs kraštai sujungti be užlaidų. Koks jos pagrindo spindulys (cm)?`, r,
      'Pusskritulio lankas tampa pagrindo apskritimu.', `Lanko ilgis yra ${2*r}π cm. Iš 2πr = ${2*r}π gauname r = ${r} cm.`),
    q(`Kūgio sudaromoji ${l} cm, aukštis ${h} cm. Viso paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, r*(r+l),
      'Pirmiausia rask pagrindo spindulį iš l² = r² + H².', `r = √(${l}² − ${h}²) = ${r} cm. S = π · ${r} · (${r} + ${l}) = ${r*(r+l)}π cm².`),
    q(`Kūgio pagrindo apskritimo ilgis ${2*r}π cm, sudaromoji ${l} cm. Tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, v,
      'Apskritimo ilgis padės rasti spindulį, o Pitagoro teorema – aukštį.', `r = ${2*r}π ÷ (2π) = ${r} cm. H = √(${l}² − ${r}²) = ${h} cm. V = π · ${r}² · ${h} ÷ 3 = ${v}π cm³.`),
  ];
}


function sphere(k: number) {
  const r = k + 1, t = 3*k, h = k+4, area = 4*r*r, volume = 4*t**3/3;
  return [
    q(`Pusskritulis sukamas apie ${2*r} cm ilgio skersmenį. Koks gauto rutulio spindulys (cm)?`, r,
      'Spindulys lygus pusei skersmens.', `r = ${2*r} ÷ 2 = ${r} cm.`),
    q(`Sferos spindulys yra ${k+6} cm. Jos plotas yra □π cm². Įrašyk trūkstamą skaičių.`, 4*(k+6)**2,
      'Sferos plotas keturis kartus didesnis už tokio paties spindulio skritulio plotą.', `S = 4π · ${k+6}² = ${4*(k+6)**2}π cm².`),
    q(`Rutulio spindulys ${t} cm. Tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, volume,
      'Spindulį pakelk kubu. Tada padaugink iš 4π ir padalyk iš 3.', `V = 4π · ${t}³ ÷ 3 = ${volume}π cm³.`),
    q(`Sferos plotas yra ${area}π cm². Koks jos spindulys (cm)?`, r,
      'Padalink plotą iš 4π ir ištrauk kvadratinę šaknį.', `r² = ${area} ÷ 4 = ${r*r}. Spindulys r = ${r} cm.`),
    q(`Skritulys, kurio plotas ${k+7}π cm², sukamas apie savo skersmenį. Gauto rutulio paviršiaus plotas yra □π cm². Įrašyk trūkstamą skaičių.`, 4*(k+7),
      'Skritulio ir rutulio spinduliai sutampa.', `S = 4πr² = 4 · ${k+7}π = ${4*(k+7)}π cm².`),
    q(`Rutulio skersmuo ${2*r} cm. Jis perpjautas per centrą. Vieno pusrutulio paviršiaus plotas su pagrindu yra □π cm². Įrašyk trūkstamą skaičių.`, 3*r*r,
      'Prie pusės sferos ploto pridėk pjūvio skritulį.', `r = ${r} cm. S = 2π · ${r}² + π · ${r}² = ${3*r*r}π cm².`),
    q(`Rutulio spindulys padidėjo ${r} kartus. Kiek kartų padidėjo jo tūris?`, r**3,
      'Tūrio formulėje spindulys pakeltas kubu.', `Tūrio santykis yra (${r}r)³ ÷ r³ = ${r}³ = ${r**3}.`),
    q(`Paviršiaus plotas lygus ${4*t*t}π cm². Kokio tūrio rutulį riboja ši sfera? V = □π cm³. Įrašyk trūkstamą skaičių.`, volume,
      'Iš sferos ploto rask spindulį. Paskui taikyk tūrio formulę.', `r = √(${4*t*t} ÷ 4) = ${t} cm. V = 4π · ${t}³ ÷ 3 = ${volume}π cm³.`),
    q(`Ritinys ir ant jo uždėtas pusrutulis sudaro vieną kūną. Jų spinduliai po ${t} cm, ritinio aukštis ${h} cm. Kūno tūris yra □π cm³. Įrašyk trūkstamą skaičių.`, t*t*h+volume/2,
      'Sudėk ritinio tūrį ir pusę rutulio tūrio.', `V = π · ${t}² · ${h} + 2π · ${t}³ ÷ 3 = ${t*t*h+volume/2}π cm³.`),
    q(`Į ritinio formos indą, kurio dugno spindulys ${2*t} cm, visiškai panardintas ${t} cm spindulio rutulys. Vanduo neišsiliejo. Kiek centimetrų pakilo vandens lygis?`, k,
      'Išstumto vandens tūris lygus rutulio tūriui. Padalyk jį iš indo dugno ploto.', `V = 4π · ${t}³ ÷ 3 = ${volume}π cm³. Dugnas užima π · ${2*t}² = ${4*t*t}π cm². Lygis pakilo ${volume} ÷ ${4*t*t} = ${k} cm.`),
  ];
}

const generators = [prism, pyramid, cylinder, cone, sphere];
export default function solidsQuestions(lesson: number): Question[] {
  const generate = generators[lesson - 1];
  return generate ? [1, 2, 3, 4, 5].flatMap(generate) : [];
}

