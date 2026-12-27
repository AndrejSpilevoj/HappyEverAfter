import { choose, practice, type Round, type Examples } from './algebra-practice';
import { systemQuestions } from './nelygybes-9-questions';
import { lesson, lt, task } from './lesson';

export default {
  "nelygybes-1": practice(round1, "4.1. Skaičių palyginimas", "Kur šilčiau, kai abiejose vietose šąla?", "Skaičių tiesėje didesnis skaičius yra dešiniau. Iš dviejų neigiamų temperatūrų didesnė ta, kuri arčiau nulio.", [
    (n) => task(`Kuris didesnis: −${lt(n)} ar ${lt(n+1)}?`, n+1, "Teigiamas skaičius yra dešiniau už nulį.", `−${lt(n)} < 0, todėl didesnis skaičius – `),
    (n) => task(`Kuris mažesnis: −${lt(n+3)} ar −${lt(n)}?`, -n-3, "Toliau į kairę reiškia mažiau.", `Trimis vienetais kairiau už −${lt(n)} yra skaičius – `),
    (n) => task(`Kiek sveikųjų skaičių yra griežtai tarp −${lt(n)} ir ${lt(n+2)}?`, 2*n+1, "Galų neskaičiuok.", `Atstumas tarp galų ${lt(2*n+2)}. Vidinių sveikųjų skaičius: ${lt(2*n+2)} − 1 = `),
  ]),
  "nelygybes-2": practice(round2, "4.2. Skaičių intervalai", "Ar į intervalą įeina jo galas?", "Laužtinis skliaustas galą įtraukia, apvalus jį praleidžia. Tiesėje įtrauktą galą žymėk pilnu tašku, praleistą – tuščiu.", [
    (n) => task(`Koks mažiausias skaičius intervale [${lt(n)}; ${lt(n+6)})?`, n, "Kairysis galas uždaras.", `Į intervalą įeina kairysis galas – `),
    (n) => task(`Koks didžiausias sveikasis skaičius intervale (−${lt(n)}; ${lt(n+5)})?`, n+4, "Dešinysis galas neįeina.", `Paskutinis sveikasis: ${lt(n+5)} − 1 = `),
    (n) => task(`Kiek sveikųjų skaičių priklauso intervalui (−${lt(n)}; ${lt(n+4)}]?`, 2*n+4, "Pirmasis yra vienetu didesnis už kairįjį galą.", `Skaičiuojame nuo ${lt(1-n)} iki ${lt(n+4)} imtinai: ${lt(n+4)} − (${lt(1-n)}) + 1 = `),
  ]),
  "nelygybes-3": practice(round3, "4.3. Prie abiejų nelygybės pusių pridedame arba iš jų atimame tą patį skaičių", "Kas nutinka dviem žmonėms užlipus ant vienodo aukščio laiptelio?", "Abu pakyla tiek pat. Jų ūgių skirtumas išlieka. Taip ir abiejose nelygybės pusėse pridėjus arba atėmus tą patį skaičių ženklas išlieka.", [
    (n) => task(`Prie abiejų pusių ${lt(n)} < ${lt(n+4)} pridėk 3. Koks naujas dešinysis skaičius?`, n+7, "Padidink ir dešinę pusę.", `${lt(n+4)} + 3 = `),
    (n) => task(`Iš abiejų pusių x + ${lt(n)} < ${lt(3*n)} atimk ${lt(n)}. Užbaik x < □.`, 2*n, "Kairėje priešingi dėmenys susiprastina.", `Dešinėje lieka ${lt(3*n)} − ${lt(n)} = `),
    (n) => task(`Iš x − ${lt(n)} ≥ ${lt(n+4)} gauk x ≥ □. Ką įrašysi?`, 2*n+4, "Pridėk tą patį skaičių abiejose pusėse.", `Dešinėje gauname ${lt(n+4)} + ${lt(n)} = `),
  ]),
  "nelygybes-4": practice(round4, "4.4. Abi nelygybės puses dauginame arba dalijame iš to paties skaičiaus", "Kodėl dauginant iš minus vieneto apsiverčia ženklas?", "Priešingi skaičiai yra tarsi atspindžiai kitoje nulio pusėje. Kas buvo dešiniau, atsiduria kairiau. Dauginant ar dalijant iš teigiamo skaičiaus tvarka išlieka.", [
    (n) => task(`Padaugink abi puses 2 < ${lt(n+2)} iš 3. Koks naujas dešinysis skaičius?`, 3*(n+2), "Teigiamas daugiklis ženklo nekeičia.", `${lt(n+2)} · 3 = `),
    (n) => task(`Padalyk abi puses −2x < ${lt(2*n)} iš −2. Įrašyk ribą x > □.`, -n, "Dalijant iš neigiamo skaičiaus apversk ženklą.", `Dešinėje gauname ${lt(2*n)} : (−2) = `),
    (n) => task(`Koks didžiausias sveikasis sprendinys, jei −3x > −${lt(3*n)}?`, n-1, "Po dalybos patikrink, ar pati riba įeina.", `x < ${lt(n)}. Didžiausias sveikasis: ${lt(n)} − 1 = `),
  ]),
  "nelygybes-5": practice(round5, "4.5. Nelygybės sprendinys", "Kaip patikrinti, ar skaičius tinka?", "Į raidės vietą įrašyk pasirinktą skaičių. Jei palyginimas teisingas, radai vieną nelygybės sprendinį.", [
    (n) => task(`Kuris iš skaičių ${lt(n)} ir ${lt(n+2)} tenkina x > ${lt(n+1)}?`, n+2, "Ieškok skaičiaus dešiniau ribos.", `${lt(n)} per mažas. Tinka – `),
    (n) => task(`Kuris iš skaičių ${lt(n-1)} ir ${lt(n+1)} tenkina 2x ≥ ${lt(2*n)}?`, n+1, "Abu kandidatus išbandyk padauginęs iš dviejų.", `Gauname ${lt(2*n-2)} ir ${lt(2*n+2)}. Tik antroji sandauga pasiekia ribą, todėl x – `),
    (n) => task(`Iš sveikųjų skaičių nuo 0 iki ${lt(2*n)} kiek tenkina x + 3 < ${lt(n+3)}?`, n, "Atimk 3 iš abiejų pusių.", `x < ${lt(n)}. Tinka nuo 0 iki ${lt(n-1)}. Jų skaičius: ${lt(n-1)} + 1 = `),
  ]),
  "nelygybes-6": practice(round6, "4.6. Sprendžiame vieno žingsnio nelygybes", "Kiek daugiausia gali išleisti, jei dar reikia pinigų bilietui?", "Bilieto kainą atimk iš turimos sumos. Atvirkštinis veiksmas padeda ir nelygybėje: atlik jį abiejose pusėse, kad liktų vienas x.", [
    (n) => task(`x + 4 ≤ ${lt(n+4)}. Koks didžiausias leistinas x?`, n, "Atimk keturis.", `Didžiausia leidžiama reikšmė: ${lt(n+4)} − 4 = `),
    (n) => task(`3x > ${lt(3*n)}. Koks mažiausias sveikasis sprendinys?`, n+1, "Po dalybos riba išlieka griežta.", `x > ${lt(n)}. Pirmas sveikasis už ribos: ${lt(n)} + 1 = `),
    (n) => task(`−x ≥ ${lt(n)}. Koks didžiausias sveikasis sprendinys?`, -n, "Daugink abi puses iš −1.", `Gauname x ≤ −${lt(n)}. Įtraukta viršutinė riba – `),
  ]),
  "nelygybes-7": lesson("4.7. Sprendžiame paprastas nelygybes", "Kaip rasti prekės kainą, kai į sumą įskaičiuotas pristatymas?", "Pirmiausia atimk pristatymo mokestį. Likutį dalyk iš vienodų prekių skaičiaus. Nelygybėje tuos pačius veiksmus atlik abiejose pusėse.", [
    (n) => task(`2x + 3 ≤ ${lt(2*n+3)}. Koks didžiausias x?`, n, "Pirma atimk 3, tada dalyk iš 2.", `2x ≤ ${lt(2*n)}. Viršutinė riba: ${lt(2*n)} : 2 = `),
    (n) => task(`3x − 4 > ${lt(3*n-4)}. Koks mažiausias sveikasis x?`, n+1, "Pridėk 4 ir padalyk iš 3.", `Gauname x > ${lt(n)}. Pirmas sveikasis: ${lt(n)} + 1 = `),
    (n) => task(`5 − 2x < ${lt(5-2*n)}. Koks mažiausias sveikasis x?`, n+1, "Atimk 5, tada dalyk iš neigiamo skaičiaus.", `−2x < −${lt(2*n)}. Po dalybos x > ${lt(n)}. Mažiausias sveikasis: ${lt(n)} + 1 = `),
  ]),
  "nelygybes-8": lesson("4.8. Sprendžiame sudėtingesnes nelygybes", "Kaip palyginti du pasiūlymus, jei abu priklauso nuo kiekio?", "Išskleisk skliaustus. Tada iš abiejų pusių atimk tiek pat x, kad vienoje pusėje liktų vien skaičiai.", [
    (n) => task(`2(x + 1) ≤ ${lt(2*n+2)}. Kokia didžiausia x reikšmė?`, n, "Abi puses padalyk iš 2.", `x + 1 ≤ ${lt(n+1)}. Viršutinė riba: ${lt(n+1)} − 1 = `),
    (n) => task(`3x + 2 < x + ${lt(2*n+2)}. Koks didžiausias sveikasis x?`, n-1, "Atimk x ir 2 iš abiejų pusių.", `Lieka 2x < ${lt(2*n)}. Taigi x < ${lt(n)}. Didžiausias sveikasis: ${lt(n)} − 1 = `),
    (n) => task(`3(x − 2) ≥ x + ${lt(2*n-6)}. Koks mažiausias sveikasis x?`, n, "Tris kartus daugink abu dėmenis skliaustuose.", `3x − 6 ≥ x + ${lt(2*n-6)}. Lieka 2x ≥ ${lt(2*n)}. Mažiausias x: ${lt(2*n)} : 2 = `),
  ]),
  "nelygybes-9": {
    title: "4.9. Dviejų nelygybių su vienu nežinomuoju sistema",
    blocks: [
      "Kaip patikrinti, ar skaičius yra nelygybių sistemos sprendinys?",
      "Įrašyk skaičių vietoj x į abi nelygybes. Jei abi teisingos, skaičius yra sistemos sprendinys.",
      "Ar 2 tenkina abi nelygybes x > −1 ir x ≤ 2?",
      "Taip. Skaičius 2 yra didesnis už −1 ir lygus antrosios nelygybės ribai.",
      "Kokie visi šios sistemos sprendiniai?",
      "Skaičių tiesėje pažymėk abiejų nelygybių sprendinius. Spinduliai persidengia nuo −1 iki 2. Taškas −1 nepriklauso bendrajai daliai, o 2 priklauso. Gauname intervalą (−1; 2].",
      "Išspręsk sistemą x + 1 ≥ 0 ir 2x < 6.",
      "Atėmę 1 iš pirmosios nelygybės abiejų pusių, gauname x ≥ −1. Antrąją padaliję iš 2, gauname x < 3. Bendrieji sprendiniai sudaro intervalą [−1; 3).",
    ],
    questions: systemQuestions,
  },
  "nelygybes-10": practice(round10, "4.10. Dvigubųjų nelygybių sprendimas", "Kaip vienu užrašu nurodyti dvi ribas?", "Užrašas 2 ≤ x < 5 sako, kad x bent 2 ir kartu mažesnis už 5. Keisdamas nelygybę tą patį veiksmą atlik visose trijose dalyse.", [
    (n) => task(`${lt(n)} ≤ x < ${lt(n+5)}. Koks mažiausias sveikasis x?`, n, "Ženklas ≤ leidžia lygybę.", `Kairysis galas tinka, tad mažiausias x – `),
    (n) => task(`${lt(n+2)} ≤ x + 2 < ${lt(2*n+2)}. Koks didžiausias sveikasis x?`, 2*n-1, "Iš visų trijų dalių atimk 2.", `${lt(n)} ≤ x < ${lt(2*n)}. Paskutinis tinkantis sveikasis: ${lt(2*n)} − 1 = `),
    (n) => task(`−${lt(4*n)} < −2x ≤ −${lt(2*n)}. Kiek sveikųjų x tinka?`, n, "Dalyba iš −2 apverčia abu ženklus.", `${lt(2*n)} > x ≥ ${lt(n)}. Tinka nuo ${lt(n)} iki ${lt(2*n-1)}. Jų skaičius: ${lt(2*n)} − ${lt(n)} = `),
  ]),
  "nelygybes-11": practice(round11, "4.11. Sprendžiame tekstinius uždavinius", "Ar pinigų užteks dar vienam bilietui?", "Žodžiai „ne daugiau“ leidžia pasiekti ribą. „Mažiau“ jos pasiekti neleidžia. Kai skaičiuoji žmones ar daiktus, gale pasirink sveikąjį skaičių.", [
    (n) => task(`Turi ${lt(3*n+2)} €. Bilietas kainuoja 3 €. Kiek daugiausia bilietų gali nupirkti?`, n, "Likusiais dviem eurais bilieto nenupirksi.", `${lt(3*n+2)} = 3 · ${lt(n)} + 2. Bilietų skaičius – `),
    (n) => task(`Siuntimas kainuoja 4 €, sąsiuvinis 2 €. Kiek daugiausia sąsiuvinių gali užsakyti už ${lt(2*n+5)} €?`, n, "Pirma atidėk pinigų siuntimui.", `Lieka ${lt(2*n+1)} €. Nupirkus sąsiuvinius liks 1 €. Jų skaičius: ${lt(2*n)} : 2 = `),
    (n) => task(`Kiek mažiausiai 6 vietų automobilių reikia ${lt(6*n+1)} žmogui? Vairuotojai įskaičiuoti.`, n+1, "Patikrink, ar dalybos liekanai reikia dar vieno automobilio.", `${lt(n)} automobiliai sutalpintų ${lt(6*n)} žmonių. Dar vienam reikia vietos, tad automobilių: ${lt(n)} + 1 = `),
  ]),
};

function round1(n: number, [greater,smaller]: Examples): Round {
  const compare = (a: number, b: number, max: boolean, hint: string) => {
    const [left,right] = [Math.min(a,b), Math.max(a,b)].map(lt);
    return task(`Kuris skaičius ${max?'didesnis':'mažesnis'} – ${lt(a)} ar ${lt(b)}?`,max?Math.max(a,b):Math.min(a,b),hint,
      `Skaičių tiesėje ${left} yra kairiau už ${right}. Todėl ${max?'didesnis':'mažesnis'} yra `);
  };
  return [
    compare(n+4,n,true,'Didesnis skaičius yra dešiniau.'),
    compare(n-2,n,false,'Mažesnis skaičius yra kairiau.'),
    greater(n+1),
    compare(0,-n,false,'Neigiamas skaičius yra kairiau už nulį.'),
    smaller(n+1),
    task(`Ryte buvo −${n} °C, vakare −${n+2} °C. Kiek laipsnių rodė termometras, kai buvo šilčiau?`,-n,
      'Aukštesnė temperatūra yra arčiau nulio.', `−${n} > −${n+2}, tad šilčiau buvo ryte. Atsakymas – `),
    compare(n+0.2,n+0.5,false,'Palygink dešimtąsias dalis.'),
    compare(n+0.1,n+0.08,true,'Užrašyk abu skaičius šimtosiomis dalimis.'),
    compare(-n-0.2,-n-0.7,true,'Kuris skaičius arčiau nulio?'),
    task(`Kiek sveikųjų skaičių yra griežtai tarp −${n} ir 3?`,n+2,'Galų neįtrauk. Nepamiršk nulio.',
      `Tinka ${Array.from({length:n+2},(_,i)=>i-n+1).join(', ')}. Jų skaičius – `),
  ];
}

function round2(n: number, [lower,upper]: Examples): Round {
  const ends = 'Laužtinis skliaustas įtraukia ribą, o apvalus jos neįtraukia.';
  const count = (a:number,b:number,left:boolean,right:boolean) => {
    const start = left?a:a+1, end = right?b:b-1;
    return task(`Kiek sveikųjų skaičių priklauso intervalui ${left?'[':'('}${a}; ${b}${right?']':')'}?`,end-start+1,ends,
      `Tinka ${Array.from({length:end-start+1},(_,i)=>i+start).join(', ')}. Suskaičiavę gauname `);
  };
  return [
    lower(n+1),
    task(`Koks didžiausias skaičius intervale (1; ${n+3}]?`,n+3,ends,'Dešinysis galas įtrauktas. Todėl didžiausias skaičius yra '),
    choose(n,`Kuris intervalas apima ir 0, ir ${n}?`,`[0; ${n}]`,`[0; ${n})`,ends,'Abu galai turi būti uždari.'),
    task(`Koks mažiausias sveikasis skaičius intervale (${n}; ${n+5}]?`,n+1,ends,`Skaičius ${n} netinka. Imk kitą sveikąjį. ${n} + 1 = `),
    upper(n+1),
    task(`Koks didžiausias sveikasis skaičius intervale [−${n+4}; −${n})?`,-n-1,ends,`Skaičius −${n} netinka. Eik vienu vienetu į kairę. −${n} − 1 = `),
    count(1,n+2,true,true),
    count(-n,3,false,false),
    count(-2,n,false,true),
    count(-n,2,true,false),
  ];
}

function round3(n: number, [,subtract,add]: Examples): Round {
  const step = (a:number,b:number,d:number,left:boolean) => {
    const shift = d>0?`pridėk ${d} prie abiejų pusių`:`atimk ${-d} iš abiejų pusių`;
    return task(`Duota ${a} < ${b}. Dabar ${shift}. Koks skaičius bus ${left?'kairėje':'dešinėje'}?`,left?a+d:b+d,
      'Atlik tą patį veiksmą abiejose pusėse. Kryptis nesikeičia.',
      `Gauname ${a+d} < ${b+d}. ${left?'Kairėje':'Dešinėje'} yra `);
  };
  return [
    step(n,n+2,2,true), step(n,n+3,4,false), step(n+2,n+5,-1,true), step(n,n+4,-3,false),
    step(-n,n,2,true), step(-n,1,-n,false),
    choose(n,`Prie abiejų nelygybės x − ${n} > 2 pusių pridėk ${n}. Ką gausi?`,`x > ${n+2}`,`x < ${n+2}`,
      'Pridėjus tą patį skaičių ženklas nesikeičia.',`Kairėje lieka x, dešinėje 2 + ${n} = ${n+2}. Lieka ženklas >.`),
    subtract(n+1), add(n+1),
    task(`Iš x + ${n+2} ≤ 1 gauk x ≤ □. Koks skaičius tinka į langelį?`,-n-1,
      `Iš abiejų pusių atimk ${n+2}.`,`Kairėje lieka x. Dešinėje 1 − ${n+2} = `),
  ];
}

function round4(n: number, [first,negative,largest]: Examples): Round {
  const positive = 'Dauginant arba dalijant iš teigiamo skaičiaus ženklas nesikeičia.';
  const flip = 'Dauginant arba dalijant iš neigiamo skaičiaus ženklas apsiverčia.';
  return [
    first(n+1),
    task(`Abi nelygybės ${2*n} < ${2*n+4} puses padalyk iš 2. Koks skaičius liks kairėje?`,n,positive,`Gausi ${n} < ${n+2}, nes ${2*n} : 2 = `),
    choose(n,`Abi nelygybės 1 < ${n} puses padaugink iš 2. Ką gausi?`,`2 < ${2*n}`,`2 > ${2*n}`,positive,`1 · 2 = 2 ir ${n} · 2 = ${2*n}. Lieka ženklas <.`),
    task(`Įrašyk trūkstamą skaičių. Jei 3x ≥ ${3*n+3}, tai x ≥ □.`,n+1,'Padalyk abi puses iš 3.',`${positive} Dešinėje ${3*n+3} : 3 = `),
    task(`Jei x : 2 < ${n}, tai x < □. Koks skaičius tinka į langelį?`,2*n,'Padaugink abi puses iš 2.',`${positive} Dešinėje ${n} · 2 = `),
    choose(n,`Abi nelygybės 0 < ${n} puses padaugink iš −1. Ką gausi?`,`0 > −${n}`,`0 < −${n}`,flip,`Neigiamas skaičius −${n} yra mažesnis už nulį.`),
    task(`Abi nelygybės −${n} < 1 puses padaugink iš −2. Koks skaičius bus kairėje?`,2*n,flip,`Gausi ${2*n} > −2. Kairėje −${n} · (−2) = `),
    negative(n+1),
    choose(n+1,`Abi nelygybės −3x ≥ ${3*n} puses padalyk iš −3. Ką gausi?`,`x ≤ −${n}`,`x ≥ −${n}`,flip,`${3*n} : (−3) = −${n}. Ženklas ≥ tampa ≤.`),
    largest(n+1),
  ];
}

function round5(n: number, [first,double]: Examples): Round {
  const hint = 'Vietoj x paeiliui įrašyk pateiktus skaičius.';
  return [
    first(n+1),
    task(`Kuris iš skaičių ${n-1} ir ${n} tenkina x < ${n}?`,n-1,hint,`Riba ${n} netinka. Už ją mažesnis yra `),
    task(`Kuris iš skaičių ${n} ir ${n-1} tenkina x ≥ ${n}?`,n,hint,'Ženklas ≥ leidžia lygybę. Tinka pati riba – '),
    task(`Kuris iš skaičių −${n} ir −${n+2} tenkina x ≤ −${n+1}?`,-n-2,hint,`Kairiau už −${n+1} yra `),
    task(`Kuris iš skaičių ${n+1} ir ${n} tenkina x + 1 < ${n+2}?`,n,hint,`${n+1} + 1 = ${n+2}, todėl netinka. ${n} + 1 < ${n+2}. Tinka `),
    double(n+1),
    task(`Kuris iš skaičių ${n+2} ir ${n+3} tenkina x − 3 ≥ ${n}?`,n+3,hint,`Pirmu atveju gausi ${n-1}, antru – ${n}. Tinka `),
    task(`Kuris iš skaičių ${n-1}, ${n} ir ${n+1} tenkina 3x < ${3*n}?`,n-1,hint,`Sandaugos yra ${3*n-3}, ${3*n} ir ${3*n+3}. Tinka tik pirmas skaičius – `),
    task(`Kiek iš skaičių nuo 1 iki 8 imtinai tenkina x + 2 ≤ ${n+2}? Skaičiuok tik sveikuosius.`,n,
      'Iš abiejų pusių atimk 2.',`Gauname x ≤ ${n}. Tinka sveikieji nuo 1 iki ${n}. Jų yra `),
    task(`Kiek sveikųjų skaičių nuo 0 iki 8 imtinai tenkina 2x > ${2*n}?`,8-n,
      'Padalyk abi puses iš 2.',`Gauname x > ${n}. Tinka sveikieji nuo ${n+1} iki 8. Jų yra 8 − ${n} = `),
  ];
}

function round6(n: number, [plus,times,minus]: Examples): Round {
  return [
    plus(n+1),
    task(`x − 2 ≥ ${n}. Kokia mažiausia x reikšmė?`,n+2,'Pridėk 2 prie abiejų pusių.',`Gauname x ≥ ${n+2}. Riba tinka, todėl mažiausia reikšmė yra `),
    task(`2x ≤ ${2*n}. Kokia didžiausia x reikšmė?`,n,'Padalyk abi puses iš 2.',`Gauname x ≤ ${n}. Riba tinka, todėl didžiausia reikšmė yra `),
    task(`x : 3 ≥ ${n}. Kokia mažiausia x reikšmė?`,3*n,'Padaugink abi puses iš 3.',`Gauname x ≥ ${3*n}. Mažiausia reikšmė yra `),
    task(`x + 2 < ${n+2}. Koks didžiausias sveikasis sprendinys?`,n-1,'Atimk 2. Ar riba įtraukta?',`x < ${n}. Imk vienetu mažiau. ${n} − 1 = `),
    times(n+1),
    task(`x − 3 > −${n}. Koks mažiausias sveikasis sprendinys?`,4-n,'Pridėk 3 prie abiejų pusių.',`Gauname x > ${3-n}. Mažiausias tinkamas sveikasis skaičius yra ${3-n} + 1 = `),
    minus(n+1),
    task(`−2x ≤ ${2*n}. Kokia mažiausia x reikšmė?`,-n,'Dalyk iš −2 ir apversk ženklą.',`Gauname x ≥ −${n}. Mažiausia reikšmė yra `),
    task(`−3x > −${3*n}. Koks didžiausias sveikasis sprendinys?`,n-1,'Dalyk iš −3 ir apversk ženklą.',`Gauname x < ${n}. Riba netinka. ${n} − 1 = `),
  ];
}

function round10(n: number, [smallest,shifted,negative]: Examples): Round {
  const count = (start:number,end:number) => `Tinka ${Array.from({length:end-start+1},(_,i)=>i+start).join(', ')}. Jų skaičius – `;
  return [
    smallest(n+1),
    task(`0 < x ≤ ${n}. Koks didžiausias sveikasis sprendinys?`,n,
      'Pažiūrėk į dešinįjį ženklą.', 'Ženklas ≤ įtraukia dešinę ribą. Didžiausias sprendinys yra '),
    task(`−${n} < x < 3. Koks mažiausias sveikasis sprendinys?`,1-n,
      'Kairioji riba neįtraukta.', `Pirmas tinkamas sveikasis skaičius yra −${n} + 1 = `),
    task(`1 ≤ x ≤ ${n+1}. Kiek sveikųjų skaičių tinka?`,n+1,
      'Įtrauk abi ribas.',count(1,n+1)),
    task(`${n} < x + 2 < ${n+4}. Koks mažiausias sveikasis sprendinys?`,n-1,
      'Iš visų trijų dalių atimk 2.', `Gauname ${n-2} < x < ${n+2}. Pirmas tinkamas sveikasis skaičius yra ${n-2} + 1 = `),
    shifted(n+1),
    task(`−1 ≤ x − 1 < ${n}. Kiek sveikųjų skaičių tinka?`,n+1,
      'Prie visų trijų dalių pridėk 1.', `Gauname 0 ≤ x < ${n+1}. `+count(0,n)),
    task(`2 < 2x ≤ ${2*n+2}. Koks didžiausias sveikasis sprendinys?`,n+1,
      'Visas tris dalis padalyk iš 2.',`Gauname 1 < x ≤ ${n+1}. Dešinioji riba įtraukta, todėl didžiausias sprendinys yra `),
    task(`0 ≤ 2x < ${2*n+2}. Kiek sveikųjų skaičių tinka?`,n+1,
      'Visas tris dalis padalyk iš 2.', `Gauname 0 ≤ x < ${n+1}. `+count(0,n)),
    negative(n+1),
  ];
}

function round11(n: number): Round {
  const budget = (item: string, units: string, price: number, count: number, remainder: number, fee=0) => {
    const total = price*count+remainder;
    return task(`${item} kainuoja ${lt(price)} €. ${fee?`Viso užsakymo pristatymas kainuoja ${fee} €. `:''}Turi ${lt(total+fee)} €. Kiek daugiausia ${units} gali nusipirkti?`,
      count, fee?'Prieš skaičiuodamas kiekį atimk pristatymo mokestį.':'Kaina negali viršyti turimos sumos. Patikrink ir dar vieno pirkinio kainą.',
      (fee?`Atėmus pristatymo mokestį lieka ${lt(total+fee)} − ${fee} = ${lt(total)} €. `:'')+
      `${count} · ${lt(price)} = ${lt(count*price)} €, bet ${count+1} · ${lt(price)} = ${lt((count+1)*price)} €. Daugiausia gali nusipirkti `);
  };
  return [
    task(`Į batutų salę galima eiti nuo ${n+6} metų imtinai. Kiek mažiausiai metų turi būti lankytojui?`,n+6,
      'Žodis „imtinai“ leidžia lygybę.',`Amžius turi būti ne mažesnis kaip ${n+6} m. Tinka ir pati riba – `),
    task(`Žaidimo raundą laimi surinkęs daugiau nei ${10*n} taškų. Kiek mažiausiai reikia surinkti, jei skaičiuojami tik sveiki taškai?`,10*n+1,
      'Ar tiksliai pasiekus ribą jau laimima?',`Turi surinkti daugiau nei ${10*n}. Pirmas tinkantis skaičius yra ${10*n} + 1 = `),
    task(`Keltuvu galima kelti mažiau nei ${10*n+100} kg. Kokia didžiausia leistina masė sveikais kilogramais?`,10*n+99,
      '„Mažiau“ neleidžia lygybės.',`Riba neįtraukta, todėl atimk 1. ${10*n+100} − 1 = `),
    budget('Kino bilietas','bilietų',6,n,1),
    budget('Picos gabalėlis','gabalėlių',2,n+1,1),
    task(`Per savaitę nori perskaityti bent ${20*n} puslapių. Jau perskaitei ${15*n}. Kiek mažiausiai dar reikia perskaityti?`,5*n,
      'Pakanka pasiekti tikslą.',`Jei x yra likęs puslapių skaičius, tai ${15*n} + x ≥ ${20*n}. Mažiausiai liko ${20*n} − ${15*n} = `),
    task(`Turi ${3*n+1} € ir kas savaitę sutaupai po 3 €. Kiek mažiausiai savaičių dar reikės taupyti, kad galėtum nusipirkti 34 € kainuojančią kuprinę?`,11-n,
      'Pirmiausia apskaičiuok trūkstamą sumą.',`Trūksta 34 − ${3*n+1} = ${33-3*n} €. Reikia bent ${33-3*n} : 3 = `),
    budget('Komiksų žurnalas','žurnalų',4,n,2,3),
    budget('Keksiukas','keksiukų',1.5,n+2,0.5,2),
    task(`Į išvyką išsiruošė klasė. Mokinių skaičius – ${6*n+1}. Vienoje valtyje telpa iki 6 mokinių. Kiek mažiausiai valčių reikia?`,n+1,
      'Patikrink, ar neliks žmonių be vietos.',`Jei paimtume ${n} valtis, vietų būtų 6 · ${n} = ${6*n}. Dar vienam reikia vietos. Reikia ${n} + 1 = `),
  ];
}
