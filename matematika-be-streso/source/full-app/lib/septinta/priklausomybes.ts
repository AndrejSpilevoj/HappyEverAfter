import { choose, practice, type Round, type Examples } from './algebra-practice';
import { lt, task } from './lesson';

type Product = [string, string, number, number];
const purchases: Product[] = [
  ['Picos gabalėlis', 'gabalėlius', 2, 3],
  ['Batonėlis „Snickers“', 'batonėlius', 1.2, 4], ['Kino bilietas', 'bilietus', 7, 3],
  ['„Nike“ sportbačių pora', 'poras', 75, 2], ['Burbulinės arbatos puodelis', 'puodelius', 4.5, 3],
  ['Šokoladinis keksiukas', 'keksiukus', 1.5, 4], ['„Coca-Cola“ skardinė su užstatu', 'skardines', 1.2, 5],
  ['Telefono dėklas', 'dėklus', 9, 2], ['Krepšinio kamuolys', 'kamuolius', 24, 3],
  ['Ledų porcija', 'porcijas', 2.5, 4], ['„Pokémon“ kortelių pakelis', 'pakelius', 5, 6],
  ['Mėsainis', 'mėsainius', 4.2, 3], ['Porcija gruzdintų bulvyčių', 'porcijas', 2.5, 3],
  ['„Milka“ šokolado plytelė', 'plyteles', 1.8, 3], ['Bilietas į batutų parką', 'bilietus', 12, 4],
  ['„Adidas“ kojinių pora', 'poras', 5, 3], ['USB-C laidas', 'laidus', 6.5, 2],
  ['Bandelė su cinamonu', 'bandeles', 1.25, 4], ['Bilietas į krepšinio rungtynes', 'bilietus', 15, 5],
  ['„Oreo“ sausainių pakelis', 'pakelius', 1.6, 4], ['Vaisių kokteilis', 'kokteilius', 3.5, 2],
];

const shared: Product[] = [
  ['kakavos puodeliai', 'puodeliai', 2, 3],
  ['vanilinių ledų porcijos', 'porcijos', 2.5, 4], ['„Kinder Bueno“ batonėliai', 'batonėliai', 1.2, 3],
  ['bilietai į baseiną', 'bilietai', 6, 2], ['vištienos suktinukai', 'suktinukai', 4.5, 3],
  ['spurgos', 'spurgos', 1.5, 4], ['riedlenčių ratukai', 'ratukai', 6, 4],
  ['teniso kamuoliukai', 'kamuoliukai', 2, 3], ['picos „Margarita“', 'picos', 8, 2],
  ['spragėsių dėžutės', 'dėžutės', 3.5, 2], ['„Minecraft“ lipdukų lapai', 'lapai', 1.5, 3],
  ['bilietai į boulingo turnyrą', 'bilietai', 9, 4], ['braškiniai pieno kokteiliai', 'kokteiliai', 3, 2],
  ['„Uno“ kortų kaladės', 'kaladės', 8, 3], ['badmintono plunksninukai', 'plunksninukai', 2.5, 4],
  ['komiksų žurnalai', 'žurnalai', 4, 3],
];

const orders: Product[] = [
  ['Pica', 'picų', 9, 3],
  ['Mėsainis', 'mėsainių', 5, 2], ['Telefono dėklas', 'dėklų', 8, 3], ['Sušių porcija', 'porcijų', 7, 2.5],
  ['Plakatas', 'plakatų', 4, 3], ['Kepurė', 'kepurių', 12, 2], ['Kebabas', 'kebabų', 5.5, 3],
  ['Manga knyga', 'knygų', 10, 2.5], ['Sportinė gertuvė', 'gertuvių', 9, 3], ['Sumuštinis', 'sumuštinių', 3.5, 2],
  ['„Lego“ figūrėlė', 'figūrėlių', 4, 2.5], ['Marškinėliai', 'marškinėlių', 15, 3], ['Vaflis', 'vaflių', 4.5, 2],
  ['Sportinis krepšys', 'krepšių', 18, 4], ['Raktų pakabukas', 'pakabukų', 3, 2], ['Keksiukas', 'keksiukų', 1.5, 3],
];

export default {
  "priklausomybes-1": practice(round1, "Tarpusavyje susiję dydžiai", "Ką rodo kasa įdėjus dar vieną tokį pat pirkinį?", "Jei vienetas kainuoja tiek pat, padvigubinęs kiekį padvigubini kainą. Tai tiesioginis proporcingumas. Pridėjus pastovų pristatymo mokestį suma vis dar priklauso nuo kiekio, bet dvigubas kiekis nebūtinai reiškia dvigubą sumą.", [
    (n) => {
      const [item, plural, price, count] = purchases[n - 2];
      return task(`${item} kainuoja ${lt(price)} €. Kiek eurų sumokėsi už ${count} ${plural}?`,
        price * count, 'Vienos prekės kainą padaugink iš prekių skaičiaus.', `${lt(price)} · ${count} = `);
    },
    (n) => {
      const [items, plural, price, count] = shared[n - 2];
      const total = lt(price * count);
      return task(`${count} ${items} kainuoja ${total} €. Kiek eurų kainuotų ${count + 2} ${plural}, jei vieneto kaina nesikeistų?`,
        price * (count + 2), 'Padalyk sumą iš pradinio kiekio. Tada padaugink iš naujo kiekio.',
        `${total} : ${count} = ${lt(price)} €. Tada ${lt(price)} · ${count + 2} = `);
    },
    (n) => {
      const [item, plural, price, fee] = orders[n - 2];
      const count = 2 + n % 4;
      const total = lt(price * count + fee);
      return task(`${item} kainuoja ${lt(price)} €. Viso užsakymo pristatymas kainuoja ${lt(fee)} €. Kiek ${plural} užsakyta, jei iš viso sumokėta ${total} €?`,
        count, 'Atimk pristatymo mokestį ir likusią sumą padalyk iš vieneto kainos.',
        `(${total} − ${lt(fee)}) : ${lt(price)} = `);
    },
  ]),
  "priklausomybes-2": practice(round2, "5.2. Atvirkščiai proporcingi dydžiai", "Kas nutiks porcijai, jei picą dalysis dvigubai daugiau draugų?", "Kiekvienam teks perpus mažiau. Žmonių skaičius kart porcijos dydis duoda tą patį bendrą kiekį. Tokie dydžiai atvirkščiai proporcingi.", [
    (n) => task(`${lt(2*n)} obuolių dalijama dviem po lygiai. Kiek gauna vienas?`, n, "Visą kiekį dalyk iš žmonių skaičiaus.", `${lt(2*n)} : 2 = `),
    (n) => task(`Dalijant pieštukus trims tenka po ${lt(2*n)}. Po kiek tektų šešiems?`, n, "Dvigubai daugiau žmonių gauna perpus mažiau.", `Iš viso ${lt(6*n)}. Vienam teks ${lt(6*n)} : 6 = `),
    (n) => task(`Keturi dažytojai darbą baigia per ${lt(3*n)} val. Per kiek valandų jį baigtų šeši tokiu pačiu pastoviu tempu?`, 2*n, "Darbo kiekį matuok žmogaus darbo valandomis.", `Reikia 4 · ${lt(3*n)} = ${lt(12*n)} žmogaus darbo valandų. Laikas: ${lt(12*n)} : 6 = `),
  ]),
  "priklausomybes-3": practice(round3, "5.3. Atvirkščiai proporcingų dydžių priklausomybės grafikas", "Kodėl taškai leidžiasi, kai judame į dešinę?", "Kai x ir y teigiami, o jų sandauga pastovi, didesniam x tenka mažesnis y. Grafike pirmiausia rask x horizontalioje ašyje, tada pakilk iki y. Taškai priklauso kreivei, vadinamai hiperbole.", [
    (n) => task(`Grafiko taisyklė y = ${lt(2*n)}/x. Koks y, kai x = 2?`, n, "Vietoj x rašyk 2.", `y = ${lt(2*n)} : 2 = `),
    (n) => task(`Taškas (3; ${lt(n)}) yra grafike y = k/x. Koks k?`, 3*n, "Padaugink koordinates.", `k = x · y = 3 · ${lt(n)} = `),
    (n) => task(`Grafikas y = k/x eina per (4; ${lt(3*n)}). Kokia kito taško x koordinatė, jei y = 6?`, 2*n, "Abiejų taškų koordinačių sandauga vienoda.", `k = 4 · ${lt(3*n)} = ${lt(12*n)}. Tada x = ${lt(12*n)} : 6 = `),
  ]),
  "priklausomybes-4": practice(round4, "5.4. Tekstinių uždavinių sprendimas", "Kodėl tuo pačiu keliu dviratininkas užtrunka trumpiau?", "Kai atstumas tas pats, greičio ir laiko sandauga nesikeičia. Pirma rask, kas uždavinyje lieka vienoda. Tada patikrink matavimo vienetus.", [
    (n) => task(`Dviratininkas važiuoja 12 km/h greičiu ${lt(n)} val. Kokį atstumą kilometrais įveikia?`, 12*n, "Kiekvieną valandą prisideda 12 km.", `12 · ${lt(n)} = `),
    (n) => task(`Autobusas kelią įveikė per ${lt(n)} val. važiuodamas 60 km/h. Kiek valandų važiuotų 30 km/h greičiu?`, 2*n, "Pirma rask kelią.", `Kelias ${lt(60*n)} km. Laikas: ${lt(60*n)} : 30 = `),
    (n) => task(`Trys vienodi siurbliai baseiną ištuština per ${lt(2*n)} val. Po ${lt(n)} valandų vienas sustojo. Kiek dar valandų dirbs likę du?`, 1.5*n, "Pirma rask likusį darbą vieno siurblio darbo valandomis.", `Visas darbas ${lt(6*n)}, atlikta ${lt(3*n)}. Likutį dalijame dviem: ${lt(3*n)} : 2 = `),
  ]),
};

// Preserve each product exactly once. Whole-euro totals precede decimal
// amounts, unit prices, changes of quantity and one fixed delivery fee.
function round1(n: number, [buy,scale,order]: Examples): Round {
  const i = n-2;
  const [product,kind,rate,number] = purchases[[4,11,13,17,19][i]];
  const [items,,unit,qty] = shared[[1,3,5,7,8][i]];
  const [more,label,each,count] = shared[[2,4,6,9,10][i]];
  const [item,,price,fee] = orders[i+1];
  const [product2,,price2,fee2] = orders[i+6];
  return [
    buy(2+[2,3,7,10,15][i]),
    buy(2+[8,14,18,5,9][i]),
    buy(2+[1,6,12,16,20][i]),
    task(`Kiek eurų kainuoja ${product[0].toLowerCase()+product.slice(1)}, jei už ${number} ${kind} sumokėjai ${lt(rate*number)} € ir visų kaina vienoda?`,
      rate,'Bendrą kainą padalyk iš kiekio.',`${lt(rate*number)} : ${number} = `),
    task(`${qty} ${items} kainuoja ${lt(qty*unit)} €. Kiek eurų sumokėsi pirkdamas dvigubai daugiau ta pačia vieneto kaina?`,
      2*qty*unit,'Padvigubinus kiekį, dvigubėja ir kaina.',`${lt(qty*unit)} · 2 = `),
    task(`${count} ${more} kainuoja ${lt(count*each)} €. Kiek eurų kainuos ${count+1} ${label}, jei vieneto kaina nesikeis?`,
      each*(count+1),'Prie pradinės sumos pridėk vieno pirkinio kainą.',
      `Vieneto kaina ${lt(count*each)} : ${count} = ${lt(each)} €. Iš viso ${lt(count*each)} + ${lt(each)} = `),
    scale(13+i),
    task(`${item} kainuoja ${lt(price)} €. Perki ${n} vnt. Už viso užsakymo pristatymą mokėsi ${lt(fee)} €. Kiek eurų mokėsi iš viso?`,
      n*price+fee,'Pristatymo mokestį pridėk tik kartą.',`Pirkiniai kainuos ${n} · ${lt(price)} = ${lt(n*price)} €. Su pristatymu ${lt(n*price)} + ${lt(fee)} = `),
    task(`${product2} kainuoja ${lt(price2)} €. Už ${n} vnt. su pristatymu sumokėta ${lt(n*price2+fee2)} €. Kiek eurų kainavo pristatymas?`,
      fee2,'Nuo bendros sumos atimk prekių kainą.',`Prekės kainuoja ${n} · ${lt(price2)} = ${lt(n*price2)} €. Pristatymas ${lt(n*price2+fee2)} − ${lt(n*price2)} = `),
    order(13+i),
  ];
}

function round2(n: number, [,pencils,work]: Examples): Round {
  return [
    task(`Ant stalo yra ${2*n} picos ${n>=5?"gabalėlių":"gabalėliai"}. Du draugai juos pasidalija po lygiai. Po kiek gabalėlių gaus kiekvienas?`,n,
      'Visą kiekį padalyk iš draugų skaičiaus.',`Abiem tenka po lygiai. ${2*n} : 2 = `),
    choose(n,`Sultis dalijame po lygiai. Vaikų skaičius padidėjo nuo ${n} iki ${2*n}, o sulčių kiekis nepasikeitė. Kaip pasikeis vieno vaiko porcija?`,
      'Sumažės perpus','Padvigubės','Visas sulčių kiekis nesikeičia.',
      'Vaikų dvigubai daugiau, tad kiekvienam teks perpus mažiau.'),
    task(`Lipdukus dalija po lygiai. Jei dalijasi keturi draugai, kiekvienas gauna po ${n}. Po kiek gautų du draugai?`,2*n,
      'Draugų perpus mažiau.',`Vienam teks dvigubai daugiau. ${n} · 2 = `),
    pencils(n+1),
    task(`Dydžiai x ir y yra atvirkščiai proporcingi. Kai x = 2, y = ${n+1}. Kokia sandauga x · y?`,2*(n+1),
      'Atvirkščiai proporcingų dydžių sandauga pastovi.',`Dauginame žinomas reikšmes. 2 · ${n+1} = `),
    task(`Atvirkščiai proporcingų dydžių sandauga yra ${3*n}. Jei x = 3, kokia y reikšmė?`,n,
      'Ką reikia padauginti iš 3, kad gautum duotą sandaugą?',`3 · y = ${3*n}. Dalijame iš 3. ${3*n} : 3 = `),
    task(`Kai x = 2, y = ${3*n}. Koks bus y, kai x = 6, jei šie dydžiai atvirkščiai proporcingi?`,n,
      'Palygink 6 su 2.',`Dydis x padidėja 6 : 2 = 3 kartus. Todėl y sumažėja 3 kartus. ${3*n} : 3 = `),
    task(`Kai x = 4, y = ${n}. Koks bus y, kai x = 1, jei dydžiai atvirkščiai proporcingi?`,4*n,
      'Abiem atvejais x · y sandauga turi likti ta pati.',`Pastovi sandauga 4 · ${n} = ${4*n}. Kai x = 1, y = ${4*n} : 1 = `),
    task(`Į tris maišelius sudėta po ${2*n} ${n>=5?"saldainių":"saldainius"}. Po kiek saldainių tektų vienam maišeliui, jei tuos pačius saldainius išdalytume po lygiai į du maišelius?`,3*n,
      'Pirma rask visų saldainių skaičių.',`Turime 3 · ${2*n} = ${6*n}. Dalijame į dvi lygias dalis. ${6*n} : 2 = `),
    work(n+1),
  ];
}

function round3(n: number, [direct,product,other]: Examples): Round {
  return [
    task(`Grafike pažymėtas taškas (${n}; ${n+3}). Kokia jo x koordinatė?`,n,
      'Rašome (x; y).','Pirmas skaičius rodo vietą horizontalioje ašyje. Jis yra '),
    task(`Grafike pažymėtas taškas (2; ${n+2}). Kokia jo y koordinatė?`,n+2,
      'Rašome (x; y).','Antras skaičius rodo vietą vertikalioje ašyje. Jis yra '),
    direct(n+1),
    task(`Grafikas y = ${3*n}/x eina per tašką (3; □). Kokia trūkstama koordinatė?`,n,
      'Vietoj x įrašyk pirmąją koordinatę.',`y = ${3*n} : 3 = `),
    choose(n,`Kai x teigiamas ir didėja, kaip kinta grafiko y = ${4*n}/x taškų aukštis?`,
      'Mažėja','Didėja','Pabandyk įrašyti x = 1 ir x = 2.',
      `Kai x = 1, y = ${4*n}. Kai x = 2, y = ${2*n}. Grafikas leidžiasi.`),
    product(n+1),
    choose(n+1,`Kuris taškas priklauso grafikui y = ${2*n}/x?`,`(2; ${n})`,`(2; ${n+1})`,
      'Abiejų taškų x yra 2. Apskaičiuok y.',`y = ${2*n} : 2 = ${n}. Taškas yra (2; ${n}).`),
    task(`Grafikas y = ${4*n}/x eina per tašką (□; 4). Kokia šio taško x koordinatė?`,n,
      'Sandauga x · y visame grafike ta pati.',`x · 4 = ${4*n}. Gauname x = ${4*n} : 4 = `),
    task(`Grafike y = k/x yra taškas (2; ${2*n}). Kokia y koordinatė, kai x = 4?`,n,
      'Pirmiausia rask k.',`k = 2 · ${2*n} = ${4*n}. Kai x = 4, y = ${4*n} : 4 = `),
    other(n+1),
  ];
}

function round4(n: number): Round {
  const speed = (what:string, old:number, time:number, next:number) => {
    const distance = old*time;
    return task(`${what} ${old} m/min. greičiu kelią įveikė per ${time} min. Per kiek minučių tą patį kelią įveiktų ${next} m/min. greičiu?`,distance/next,
      'Pirma rask visą kelią. Tada padalyk jį iš naujo greičio.',
      `Kelias ${old} · ${time} = ${distance} m. Naujas laikas ${distance} : ${next} = `);
  };
  return [
    task(`Žygeivis turi nueiti ${4*n} km. Jis eina 4 km/h greičiu. Per kiek valandų įveiks šį kelią?`,n,
      'Per valandą jis nueina 4 km.',`Kelią dalijame iš greičio. ${4*n} : 4 = `),
    task(`Spausdintuvas per minutę atspausdina 10 lapų. Per kiek minučių atspausdins ${10*n+10} lapų?`,n+1,
      'Kiekvieną minutę atspausdinama tiek pat lapų.',`Bendrą lapų skaičių dalijame iš spausdinimo spartos. ${10*n+10} : 10 = `),
    task(`Du vienodi čiaupai pripildo talpą per ${n+2} min. Per kiek minučių ją pripildytų vienas čiaupas?`,2*(n+2),
      'Vienas čiaupas vandenį pila perpus lėčiau.',`Vienam reikia dvigubai daugiau laiko. ${n+2} · 2 = `),
    task(`Vienas žmogus sudėtų lankstinukus per ${2*n+2} min. Per kiek minučių tai padarys du žmonės, jei abu dirba vienodu tempu?`,n+1,
      'Darbas padalijamas po lygiai.',`Dviem žmonėms reikia perpus mažiau laiko. ${2*n+2} : 2 = `),
    speed('Bėgikas',100,2*n,200),
    speed('Dviratininkas',200,n,100),
    task(`Trys vienodi spausdintuvai plakatus atspausdina per ${n} min. Per kiek minučių tuos pačius plakatus atspausdintų vienas toks spausdintuvas?`,3*n,
      'Vienas atliks visų trijų darbą.',`Vienam reikės triskart daugiau laiko. 3 · ${n} = `),
    speed('Riedutininkas',150,2*n,100),
    task(`Du vienodi siurbliai ištuština baseiną per ${3*n} val. Per kiek valandų jį ištuštintų trys tokie siurbliai?`,2*n,
      'Apskaičiuok, kiek laiko užtruktų vienas siurblys.',`Vienas dirbtų 2 · ${3*n} = ${6*n} val. Trys užtruks ${6*n} : 3 = `),
    task(`Trys draugai už aikštelę turėtų mokėti po ${4*n} €. Kiek eurų mokėtų kiekvienas, jei tą patį nuomos mokestį po lygiai pasidalytų keturi draugai?`,3*n,
      'Mokestis už visą aikštelę nesikeičia.',`Nuoma kainuoja 3 · ${4*n} = ${12*n} €. Keturiems dalijame po lygiai. ${12*n} : 4 = `),
  ];
}
