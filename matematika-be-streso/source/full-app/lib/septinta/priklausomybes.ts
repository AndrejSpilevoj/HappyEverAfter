import { lesson, lt, task } from './lesson';

type Product = [string, string, number, number];
const purchases: Product[] = [
  ['Picos gabalėlis', 'gabalėlius', 2, 3],
  ['Batonėlis „Snickers“', 'batonėlius', 0.85, 4], ['Kino bilietas', 'bilietus', 7, 3],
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
  "priklausomybes-1": lesson("Tarpusavyje susiję dydžiai", "Ką rodo kasa įdėjus dar vieną tokį pat pirkinį?", "Jei vienetas kainuoja tiek pat, padvigubinęs kiekį padvigubini kainą. Tai tiesioginis proporcingumas. Pridėjus pastovų pristatymo mokestį suma vis dar priklauso nuo kiekio, bet dvigubas kiekis nebūtinai reiškia dvigubą sumą.", [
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
  "priklausomybes-2": lesson("5.2. Atvirkščiai proporcingi dydžiai", "Kas nutiks porcijai, jei picą dalysis dvigubai daugiau draugų?", "Kiekvienam teks perpus mažiau. Žmonių skaičius kart porcijos dydis duoda tą patį bendrą kiekį. Tokie dydžiai atvirkščiai proporcingi.", [
    (n) => task(`${lt(2*n)} obuolių dalijama dviem po lygiai. Kiek gauna vienas?`, n, "Visą kiekį dalyk iš žmonių skaičiaus.", `${lt(2*n)} : 2 = `),
    (n) => task(`Dalijant pieštukus trims tenka po ${lt(2*n)}. Po kiek tektų šešiems?`, n, "Dvigubai daugiau žmonių gauna perpus mažiau.", `Iš viso ${lt(6*n)}. Vienam teks ${lt(6*n)} : 6 = `),
    (n) => task(`Keturi dažytojai darbą baigia per ${lt(3*n)} val. Per kiek valandų jį baigtų šeši tokiu pačiu pastoviu tempu?`, 2*n, "Darbo kiekį matuok žmogaus darbo valandomis.", `Reikia 4 · ${lt(3*n)} = ${lt(12*n)} žmogaus darbo valandų. Laikas: ${lt(12*n)} : 6 = `),
  ]),
  "priklausomybes-3": lesson("5.3. Atvirkščiai proporcingų dydžių priklausomybės grafikas", "Kodėl taškai leidžiasi, kai judame į dešinę?", "Kai x ir y teigiami, o jų sandauga pastovi, didesniam x tenka mažesnis y. Grafike pirmiausia rask x horizontalioje ašyje, tada pakilk iki y. Taškai priklauso kreivei, vadinamai hiperbole.", [
    (n) => task(`Grafiko taisyklė y = ${lt(2*n)}/x. Koks y, kai x = 2?`, n, "Vietoj x rašyk 2.", `y = ${lt(2*n)} : 2 = `),
    (n) => task(`Taškas (3; ${lt(n)}) yra grafike y = k/x. Koks k?`, 3*n, "Padaugink koordinates.", `k = x · y = 3 · ${lt(n)} = `),
    (n) => task(`Grafikas y = k/x eina per (4; ${lt(3*n)}). Kokia kito taško x koordinatė, jei y = 6?`, 2*n, "Abiejų taškų koordinačių sandauga vienoda.", `k = 4 · ${lt(3*n)} = ${lt(12*n)}. Tada x = ${lt(12*n)} : 6 = `),
  ]),
  "priklausomybes-4": lesson("5.4. Tekstinių uždavinių sprendimas", "Kodėl tuo pačiu keliu dviratininkas užtrunka trumpiau?", "Kai atstumas tas pats, greičio ir laiko sandauga nesikeičia. Pirma rask, kas uždavinyje lieka vienoda. Tada patikrink matavimo vienetus.", [
    (n) => task(`Dviratininkas važiuoja 12 km/h greičiu ${lt(n)} val. Kokį atstumą kilometrais įveikia?`, 12*n, "Kiekvieną valandą prisideda 12 km.", `12 · ${lt(n)} = `),
    (n) => task(`Autobusas kelią įveikė per ${lt(n)} val. važiuodamas 60 km/h. Kiek valandų važiuotų 30 km/h greičiu?`, 2*n, "Pirma rask kelią.", `Kelias ${lt(60*n)} km. Laikas: ${lt(60*n)} : 30 = `),
    (n) => task(`Trys vienodi siurbliai baseiną ištuština per ${lt(2*n)} val. Po ${lt(n)} valandų vienas sustojo. Kiek dar valandų dirbs likę du?`, 1.5*n, "Pirma rask likusį darbą vieno siurblio darbo valandomis.", `Visas darbas ${lt(6*n)}, atlikta ${lt(3*n)}. Likutį dalijame dviem: ${lt(3*n)} : 2 = `),
  ]),
};
