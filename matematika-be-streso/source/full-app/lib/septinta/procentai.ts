import { choose, practice, type Round, type Examples } from './algebra-practice';
import { lt, task } from './lesson';

export default {
  "procentai-1": practice(round1, "3.1. Ieškome, kiek procentų pakito dydis", "Ar 5 eurų nuolaida visada vienodai didelė?", "Jei kaina buvo 10 €, sutaupei pusę. Jei 100 € – tik penkias šimtąsias. Pokytį lygink su pradine verte: skirtumą padalyk iš jos ir padaugink iš 100.", [
    (n) => task(`Kaina pakilo nuo 100 iki ${lt(100+n)} €. Kiek procentų ji pakilo?`, n, "Pirma rask skirtumą.", `(${lt(100+n)} − 100) : 100 · 100 = `),
    (n) => task(`Buvo 200 lankytojų, liko ${lt(200-2*n)}. Kiek procentų sumažėjo jų skaičius?`, n, "Išėjusių skaičių lygink su 200.", `Išėjo ${lt(2*n)}. Procentinis sumažėjimas: ${lt(2*n)} : 200 · 100 = `),
    (n) => task(`Kaina pakilo nuo ${lt(4*n)} iki ${lt(5*n)} €. Kiek procentų ji pakilo?`, 25, "Dalydamas pokytį imk senąją kainą.", `Skirtumas ${lt(n)} €. Skaičiuojame ${lt(n)} : ${lt(4*n)} · 100 = `),
  ]),
  "procentai-2": practice(round2, "3.2. Ieškome dydžio, kai žinoma jo pradinė vertė ir pokytis procentais", "Kiek mokėsi prie kasos?", "Po 20 % nuolaidos iš kiekvieno euro lieka mokėti 80 centų. Vadinasi, seną kainą gali dauginti iš 0,8. Pabrangus 20 %, daugintum iš 1,2.", [
    (n) => task(`Knyga kainuoja ${lt(10*n)} €. Kiek eurų sudaro 10 % nuolaida?`, n, "Rask dešimtadalį.", `${lt(10*n)} : 10 = `),
    (n) => task(`Kuprinė kainavo ${lt(5*n)} €. Kiek eurų mokėsi po 20 % nuolaidos?`, 4*n, "Lieka 80 % kainos.", `${lt(5*n)} · 0,8 = `),
    (n) => task(`Po 25 % pabrangimo bilietas kainuoja ${lt(5*n)} €. Kiek eurų jis kainavo anksčiau?`, 4*n, "Naujoji kaina yra 1,25 senosios kainos.", `Pradinė kaina: ${lt(5*n)} : 1,25 = `),
  ]),
  "procentai-3": practice(round3, "3.3. Paprastosios palūkanos", "Kodėl indėlis kasmet uždirba tiek pat?", "Skaičiuojant paprastąsias palūkanas kiekvienų metų atskaitos taškas yra pradinis indėlis. Vienų metų prieaugį padaugink iš metų skaičiaus.", [
    (n) => task(`Indėlis ${lt(100*n)} €, metinė norma 2 %. Kiek eurų palūkanų gausi per metus?`, 2*n, "Du procentai yra dvi šimtosios.", `${lt(100*n)} · 0,02 = `),
    (n) => task(`Padėjai ${lt(100*n)} € už 3 % paprastųjų metinių palūkanų. Kiek eurų uždirbsi per 4 metus?`, 12*n, "Kiekvienais metais prieaugis vienodas.", `Per metus gauni ${lt(3*n)} €. Per ketverius: ${lt(3*n)} · 4 = `),
    (n) => task(`Po 2 metų su 5 % paprastosiomis metinėmis palūkanomis turi ${lt(110*n)} €. Kiek eurų padėjai?`, 100*n, "Per dvejus metus suma padidėjo 10 %.", `Galutinė suma lygi 110 % pradinės. Dalijame: ${lt(110*n)} : 1,1 = `),
  ]),
  "procentai-4": practice(round4, "3.4. Sudėtinės palūkanos", "Kas nutinka palikus uždirbtas palūkanas sąskaitoje?", "Kitais metais ir jos uždirba palūkanų. Kai norma 10 %, kiekvienų metų pradžioje turimą sumą daugink iš 1,1.", [
    (n) => task(`Metų pradžioje turi ${lt(100*n)} €. Kiek eurų turėsi po metų su 10 % palūkanomis?`, 110*n, "Pridėk dešimtadalį.", `${lt(100*n)} + ${lt(10*n)} = `),
    (n) => task(`Indėlis ${lt(100*n)} €, metinės sudėtinės palūkanos 10 %. Kiek eurų bus po dvejų metų?`, 121*n, "Antrais metais imk jau padidėjusią sumą.", `Po metų yra ${lt(110*n)} €. Po dvejų: ${lt(110*n)} · 1,1 = `),
    (n) => task(`Indėlis ${lt(100*n)} €. Kiek eurų daugiau per 2 metus duos 10 % sudėtinės palūkanos už tokios pat normos paprastąsias?`, n, "Palygink galutines sumas.", `Su sudėtinėmis turi ${lt(121*n)} €, su paprastosiomis ${lt(120*n)} €. Skirtumas: ${lt(121*n)} − ${lt(120*n)} = `),
  ]),
  "procentai-5": practice(round5, "3.5. Sudėtiniai procentai", "Ar du kartus pritaikius 10 % nuolaidą sutaupysi 20 %?", "Antroji nuolaida skaičiuojama nuo jau sumažėjusios kainos. Po kiekvieno žingsnio užsirašyk naują sumą. Ji tampa kito žingsnio pradžia.", [
    (n) => task(`Prekė kainuoja ${lt(4*n)} €. Kiek eurų ji kainuos po pirmos 25 % nuolaidos?`, 3*n, "Lieka trys ketvirtadaliai kainos.", `${lt(4*n)} : 4 · 3 = `),
    (n) => task(`Kaina ${lt(100*n)} €. Ji pakilo 10 %, paskui krito 10 %. Kokia galutinė kaina eurais?`, 99*n, "Pirmas daugiklis 1,1, antras 0,9.", `Po pabrangimo ${lt(110*n)} €. Po nuolaidos: ${lt(110*n)} · 0,9 = `),
    (n) => task(`Po dviejų nuolaidų, 20 % ir 25 %, lentyna kainuoja ${lt(6*n)} €. Kiek eurų ji kainavo pradžioje?`, 10*n, "Skaičiuok atgal: dalyk iš 0,75, paskui iš 0,8.", `Prieš antrą nuolaidą buvo ${lt(8*n)} €. Prieš pirmą: ${lt(8*n)} : 0,8 = `),
  ]),
};

function round1(n: number, [up, down]: Examples): Round {
  const change = (what: string, a: number, b: number, unit: string) => {
    const diff = Math.abs(b-a);
    const verb = b > a ? 'padidėjo' : 'sumažėjo';
    return task(`${what} ${verb} nuo ${a} iki ${b}${unit}. Kiek procentų ${verb}?`, 100*diff/a,
      'Pokytį palygink su pradine verte.', `Skirtumas ${Math.max(a,b)} − ${Math.min(a,b)} = ${diff}. Procentais gauname ${diff} : ${a} · 100 = `);
  };
  return [
    up(n+2),
    choose(n,`Ausinės atpigo nuo 100 € iki ${100-5*n} €. Su kokia suma lyginsi nuolaidą skaičiuodamas pokytį procentais?`,
      '100 €',`${100-5*n} €`,'Kokia kaina buvo iki nuolaidos?', 'Nuolaidą lyginame su pradine 100 € kaina.'),
    down(n+3),
    change('Perskaitytų puslapių skaičius',50,50+n,''),
    change('Žaidimo taškų skaičius',20,20-n,''),
    task(`Iš 10 nuotraukų ištrynei ${n}. Kiek procentų sumažėjo nuotraukų skaičius?`,10*n,
      'Viena iš dešimties sudaro dešimtadalį.',`Ištrynei ${n} iš 10 nuotraukų. Procentais ${n} : 10 · 100 = `),
    change('Koncerto bilieto kaina',40,40-2*n,' €'),
    task(`Vakar nubėgai 5 km, o šiandien ${n} km daugiau. Kiek procentų daugiau nubėgai šiandien?`,20*n,
      'Palygink papildomą atstumą su vakarykščiu.',`1 km sudaro 100 : 5 = 20 % pradinio atstumo. Padidėjimas procentais ${n} · 20 = `),
    change('Paspirtuko kaina',150,150-15*n,' €'),
    change('Treniruotės trukmė',60,60+3*n,' min'),
  ];
}

function round2(n: number, [,sale]: Examples): Round {
  const price = (item: string, cost: number, rate: number) => {
    const diff = cost*Math.abs(rate)/100;
    const sign = rate < 0 ? '−' : '+';
    return task(`${item} kainavo ${cost} €. Kaina ${rate<0?'sumažėjo':'padidėjo'} ${Math.abs(rate)} %. Kokia nauja kaina eurais?`,
      cost + cost*rate/100, `Pirmiausia rask ${Math.abs(rate)} % senos kainos.`,
      `Pokytis ${cost} · ${Math.abs(rate)} : 100 = ${lt(diff)} €. Nauja kaina ${cost} ${sign} ${lt(diff)} = `);
  };
  return [
    price('Telefono dėklas',2*n+4,-50),
    task(`Krepšinio kamuolys kainavo ${10*n} €. Nuolaida – 10 %. Kiek eurų mokėsi?`,9*n,
      'Nuo kainos atimk dešimtadalį.',`Nuolaida ${10*n} : 10 = ${n} €. Mokėsi ${10*n} − ${n} = `),
    price('Kino bilietas',n+4,10),
    sale(n+1),
    price('Marškinėliai',4*n+4,-25),
    task(`Knyga turėjo ${40*n} puslapių. Naujame leidime jų 25 % daugiau. Kiek puslapių dabar turi knyga?`,50*n,
      '25 % yra ketvirtadalis.',`Papildomų puslapių yra ${40*n} : 4 = ${10*n}. Iš viso ${40*n} + ${10*n} = `),
    price('Riedlentė',10*n+20,20),
    task(`Treniruotė trukdavo ${10*n+10} min. Ją sutrumpino 30 %. Kiek minučių ji trunka dabar?`,7*(n+1),
      'Jei atimsi 30 %, kiek procentų liks?',`Lieka 100 − 30 = 70 % laiko. Minutėmis ${10*n+10} · 70 : 100 = `),
    price('Sportbačiai',10*n+30,-15),
    task(`Žaidime surinkai ${20*n} taškų. Gavai dar 15 % premiją. Kiek taškų turi iš viso?`,23*n,
      'Suskaidyk 15 % į 10 % ir 5 %.', `10 % yra ${2*n}, o 5 % yra ${n}. Iš viso ${20*n} + ${2*n} + ${n} = `),
  ];
}

function round3(n: number, [annual,interest]: Examples): Round {
  const deposit = (amount: number, rate: number, years: number, total: boolean) => {
    const yearly = amount*rate/100;
    return task(`Indėlis ${amount} €, paprastosios metinės palūkanos ${rate} %. Kiek eurų ${total?'iš viso turėsi':'palūkanų gausi'} po ${years} metų?`,
      yearly*years + (total ? amount : 0), 'Kiekvienais metais palūkanas skaičiuok nuo pradinio indėlio.',
      `Per metus gausi ${amount} · ${rate} : 100 = ${yearly} €. Per ${years} m. gausi ${yearly} · ${years} = ` +
      (total ? `${yearly*years} €. Pridėk indėlį. ${amount} + ${yearly*years} = ` : ''));
  };
  return [
    annual(n+1),
    task(`Kasmet gauni po ${n+2} € paprastųjų palūkanų. Kiek eurų palūkanų gausi per 3 metus?`,3*(n+2),
      'Kasmet gauni tiek pat.', `Sudėk tris vienodas sumas. ${n+2} · 3 = `),
    deposit(100, n, 2, false),
    deposit(50*n, 10, 2, false),
    deposit(200, n+1, 3, false),
    interest(n+1),
    deposit(100, n+2, 2, true),
    deposit(100*n, 5, 2, true),
    deposit(200, n, 3, true),
    task(`Per ${n} m. gavai ${4*n} € paprastųjų palūkanų. Kiek eurų palūkanų gautum per ${n+1} m. tokiomis pačiomis sąlygomis?`,4*(n+1),
      'Rask vienų metų palūkanas.', `Kasmet gauni ${4*n} : ${n} = 4 €. Per ${n+1} m. gausi 4 · ${n+1} = `),
  ];
}

function round4(n: number, [firstYear,twoYears,comparison]: Examples): Round {
  const compound = (start: number, rate: number, goal: 'second'|'earned'|'total') => {
    const first = start*rate/100, next = start+first, second = next*rate/100;
    const ask = goal==='second'?'palūkanų gausi vien antraisiais metais':goal==='earned'?'palūkanų gausi per dvejus metus':'iš viso turėsi po dvejų metų';
    return task(`Indėlis ${start} €, metinės sudėtinės palūkanos ${rate} %. Kiek eurų ${ask}?`,
      second + (goal==='second'?0:goal==='earned'?first:next),
      'Antraisiais metais skaičiuok palūkanas nuo padidėjusios sumos.',
      `Po metų turi ${start} + ${lt(first)} = ${lt(next)} €. Antrųjų metų palūkanos ${lt(next)} · ${rate} : 100 = ` +
      (goal==='second'?'':`${lt(second)} €. ${goal==='earned'?'Sudėk palūkanas':'Pridėk palūkanas prie turėtos sumos'}. ${lt(goal==='earned'?first:next)} + ${lt(second)} = `));
  };
  return [
    firstYear(n+1),
    choose(n,`Prie ${100*n} € indėlio pridėta ${5*n} € palūkanų. Nuo kokios sumos skaičiuosi kitų metų sudėtines palūkanas?`,
      `${105*n} €`,`${100*n} €`,'Jau gautos palūkanos taip pat uždirba palūkanas.',`Suma dabar yra ${100*n} + ${5*n} = ${105*n} €.`),
    task(`Su palūkanomis po pirmų metų turi ${110*n} €. Kiek eurų gausi vien už antrus metus, jei metinės sudėtinės palūkanos yra 10 %?`,11*n,
      'Naudok visą sukauptą sumą.', `10 % yra dešimtadalis. ${110*n} : 10 = `),
    compound(100*n,10,'second'),
    twoYears(n+1),
    compound(100*n,10,'earned'),
    compound(100*n,5,'total'),
    task(`Po pirmųjų metų sąskaitoje yra ${110*n} €. Antraisiais metais metinės sudėtinės palūkanos yra 5 %. Kiek eurų iš viso bus po antrųjų metų?`,115.5*n,
      'Prie turimos sumos pridėk 5 % tos sumos.',`5 % yra pusė dešimtadalio. ${110*n} : 10 : 2 = ${lt(5.5*n)} €. Iš viso ${110*n} + ${lt(5.5*n)} = `),
    compound(200*n,5,'earned'),
    comparison(n+2),
  ];
}

function round5(n: number): Round {
  const twice = (item: string, start: number, a: number, b: number, saved = false) => {
    const next = start*(100+a)/100, end = next*(100+b)/100;
    const verb = (v: number) => (v<0?'sumažėjo ':'padidėjo ')+Math.abs(v)+' %';
    return task(`${item} kainavo ${start} €. Kaina ${verb(a)}, paskui ${verb(b)}. ${saved?'Kiek eurų sutaupei?':'Kokia galutinė kaina eurais?'}`,
      saved?start-end:end, 'Antrą pokytį skaičiuok nuo naujos kainos.',
      `Po pirmo pokyčio ${start} · ${lt(1+a/100)} = ${lt(next)} €. Po antro ${lt(next)} · ${lt(1+b/100)} = ` +
      (saved?`${lt(end)} €. Sutaupei ${start} − ${lt(end)} = `:''));
  };
  return [
    task(`Kuprinė kainavo ${10*n} €. Po pirmos nuolaidos ji kainuoja ${8*n} €. Nuo kiek eurų skaičiuosi antrą nuolaidą?`,8*n,
      'Naudok paskutinę kainą.', 'Naudok kainą po pirmos nuolaidos. Skaičiuosi nuo '),
    twice('Žaidimas',4*n,-50,-50),
    twice('Knyga',8*n,-50,-25),
    task(`Iš ${8*n} stalo žaidimų parduota 25 %. Kitą dieną parduota pusė likusių. Kiek žaidimų liko?`,3*n,
      'Pirma sužinok, kiek liko po pirmos dienos.',`Parduota ${8*n} : 4 = ${2*n}. Liko ${8*n} − ${2*n} = ${6*n}. Po antros dienos liko pusė. ${6*n} : 2 = `),
    twice('Šalmas',10*n,-20,-25),
    twice('Sportinis krepšys',10*n,20,-25),
    choose(n+1,`Riedlentė kainavo ${10*n+20} €. Kaina sumažėjo 20 %, o tada padidėjo 25 %. Kokia jos kaina dabar?`,
      `${10*n+20} €`,`${lt((10*n+20)*1.05)} €`,'Antrą kartą keičiasi jau sumažėjusi kaina.',
      `Po nuolaidos lieka ${10*n+20} · 0,8 = ${8*n+16} €. Po pabrangimo ${8*n+16} · 1,25 = ${10*n+20} €.`),
    twice('Belaidės ausinės',10*n,10,-10),
    twice('Sportbačiai',20*n,-25,-20,true),
    twice('Striukė',10*n+40,-10,-10,true),
  ];
}
