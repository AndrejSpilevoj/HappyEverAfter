import { boxPlot, histogram, bars, type QuizFigure } from './figures';

// One variant of each skill per round. Keep the keys in the interleaved bank stable.
const fmt = (n: number) => String(n).replace('.', ',');
const list = (...ns: number[]) => ns.map(fmt).join('; ');
const interval = (x: number, y: number) => '[' + fmt(x) + '; ' + fmt(y) + ')';
const unit = (value: number, one: string, several: string, many: string) =>
  value % 10 === 0 || (value % 100 >= 11 && value % 100 <= 19) ? many :
  value % 10 === 1 ? one : several;
const pupils = (value: number) => unit(value, 'mokinys', 'mokiniai', 'mokinių');
const times = (value: number) => unit(value, 'kartą', 'kartus', 'kartų');

function q(expression: string, value: number, hint: string, steps: string, label = '', figure?: QuizFigure) {
  const answer = fmt(value);
  return { expression, answer, hint, ...(figure ? {figure} : {}), solution: steps + ' ' + answer + (label ? ' ' + label : '') + '.' };
}

export default function duomenys(lesson: number) {
  return [1, 2, 3, 4, 5].flatMap(i => {
    const n = 2 + i, a = 4 + i, b = 8 + 2 * i, c = 15 + i;
    const h = 150 + 5 * i;
    if (lesson === 1) {
      const rolls = [6, 2, 5, 1, 3].map(d => (d + i - 1) % 6 + 1);
      const die = rolls[0];
      const sample = [...rolls, ...rolls.slice(0, i)];
      const results = [...rolls, ...Array(i).fill(die), 1 + die % 6];
      return [
        q(`Kauliuko metimų rezultatai – ${list(...sample)}. Koks imties dydis?`, sample.length,
          'Kiekvienas įrašas reiškia vieną metimą. Vienodi rezultatai taip pat skaičiuojami.',
          `Pirmus penkis įrašus perskaitome iki skaičiaus ${rolls[4]} imtinai. Toliau lieka dar ${i}. Imties dydis yra visų įrašų skaičius, taigi 5 + ${i} =`),
        q(`Kokiu skaičiumi prasidės reikšmių ${list(a, i, n, b, i + 1)} variacinė eilutė?`, i,
          'Skaičius išrikiuok nuo mažiausio iki didžiausio. Ką rašysi kairėje?',
          `Variacinėje eilutėje mažesni skaičiai eina prieš didesnius. Surikiavę gauname ${list(i, i + 1, n, a, b)}. Pirmasis skaičius yra`),
        q(`Mėtant kauliuką iškrito ${list(...results)}. Koks reikšmės ${die} dažnis?`, i + 1,
          `Apibrauk kiekvieną skaičių ${die}. Dažnis parodo, kiek įrašų apibraukei.`,
          `Tarp pirmų penkių metimų skaičius ${die} pasitaikė kartą, toliau – dar ${i} ${times(i)}. Jo dažnis yra 1 + ${i} =`),
        q(`Kiekvienas klasės mokinys lanko 1, 2 arba 3 būrelius. Šių atsakymų dažniai yra ${a}, ${n} ir ${i}. Kiek mokinių klasėje?`, a + n + i,
          'Skaičiuok atsakymus. Kiekvienas mokinys pateikė tik vieną atsakymą.',
          `Pirmose dviejose grupėse yra ${a} + ${n} = ${a + n} ${pupils(a + n)}. Pridėk trečiąją grupę. Iš viso ${a + n} + ${i} =`, pupils(a + n + i)),
        q(`Iš 20 mokinių ${a} atvyko dviračiu. Koks šio atsakymo santykinis dažnis? Įrašyk dešimtainę trupmeną.`, a / 20,
          `Trupmenos skaitiklyje rašyk, kiek atvyko dviračiu. Vardiklyje bus visi 20 mokinių.`,
          `Dviračiu atvykusiųjų dalis yra ${a}/20. Skaitiklį ir vardiklį padaugink iš 5, kad vardiklis būtų 100. Gauni ${a * 5}/100 =`),
        q(`Per 25 metimus į krepšį pataikyta ${c} kartų. Koks pataikymų procentas?`, 4 * c,
          'Užrašyk pataikymų dalį trupmena. Kiek kartų reikia padidinti vardiklį 25, kad gautum 100?',
          `Pataikymų dalis yra ${c}/25. Skaitiklį ir vardiklį padaugink iš 4 ir gausi ${4 * c}/100. Tiek šimtųjų atitinka`, '%'),
        q(`30 mokinių pasirinko po vieną mėgstamiausią sporto šaką. Futbolą rinkosi ${a}, krepšinį – ${b}, likusieji – tinklinį. Kiek mokinių rinkosi tinklinį?`, 30 - a - b,
          'Sudėk futbolą ir krepšinį pasirinkusiųjų skaičius. Kiek atsakymų liko?',
          `Futbolą arba krepšinį pasirinko ${a} + ${b} = ${a + b} ${pupils(a + b)}. Tinklinį rinkosi likusieji, taigi 30 − ${a + b} =`, pupils(30 - a - b)),
        q(`Iš trijų santykinių dažnių žinomi du – ${a * 4} % ir ${n * 5} %. Kiek procentų trūksta?`, 100 - a * 4 - n * 5,
          'Visų grupių santykiniai dažniai kartu sudaro 100 %. Pirmiausia sudėk žinomus procentus.',
          `Dvi grupės sudaro ${a * 4} % + ${n * 5} % = ${a * 4 + n * 5} %. Trečiai grupei lieka 100 % − ${a * 4 + n * 5} % =`, '%'),
        q(`Monetą metėme 40 kartų. Herbo santykinis dažnis buvo ${fmt(a / 20)}. Kiek kartų moneta atsivertė herbu?`, 2 * a,
          'Padaugink metimų skaičių iš santykinio dažnio. Gausi, kiek metimų baigėsi herbu.',
          `Santykinis dažnis ${fmt(a / 20)} reiškia dalį ${a}/20. Iš 40 metimų tiek sudaro 40 : 20 · ${a}. Vadinasi, herbas iškrito 2 · ${a} =`, times(2 * a)),
        q(`Mokyklos komandai priklauso ${b} apklaustų mokinių. Tai 40 % apklaustųjų. Kiek mokinių apklausta iš viso?`, b * 2.5,
          '40 % sudaro dvi lygios dalys po 20 %. Rask vienos tokios dalies dydį.',
          `Jei 40 % sudaro ${b} mokinių, tai 20 % sudaro ${b} : 2 = ${a} mokiniai. Visoje imtyje yra penkios tokios dalys. Iš viso ${a} · 5 =`, pupils(b * 2.5)),
      ];
    }
    if (lesson === 2) {
      const survey = `Mokiniai nurodė, kiek knygų perskaitė per mėnesį. Atsakymų 1, 2, 3 ir 4 dažniai atitinkamai yra ${n}, ${a}, ${i} ir ${25 - n - a - i}. `;
      const firstTwo = n + a, firstThree = n + a + i;
      return [
        q(survey + 'Koks pirmosios reikšmės sukauptasis dažnis?', n,
          'Pradėk nuo vieną knygą perskaičiusių mokinių. Ar lentelėje yra dar mažesnių reikšmių?',
          `Nė vienas nenurodė 0 knygų. Po 1 knygą perskaitė ${n} mokiniai. Sukauptasis dažnis lygus 0 + ${n} =`),
        q(survey + 'Kiek mokinių perskaitė ne daugiau kaip 2 knygas?', firstTwo,
          'Žodžiai „ne daugiau kaip“ leidžia įtraukti ir tuos, kurie perskaitė lygiai dvi.',
          `Tinka atsakymai „1 knyga“ ir „2 knygos“. Sudėk šių grupių dažnius. Iš viso ${n} + ${a} =`, pupils(firstTwo)),
        q(survey + 'Koks sukauptasis dažnis ties 3 knygomis?', firstThree,
          'Kaupk dažnius nuo mažiausio atsakymo. Sustok įtraukęs trijų knygų grupę.',
          `Iki 2 knygų imtinai suskaičiuojame ${n} + ${a} = ${firstTwo}. Pridedame perskaičiusius 3 knygas. Sukauptasis dažnis yra ${firstTwo} + ${i} =`),
        q(`Sukauptųjų dažnių laužtės paskutinio taško aukštis yra ${c}. Kiek mokinių atsakė į klausimą apie lankomus būrelius?`, c,
          'Pagalvok, ar pasiekus paskutinį tašką dar yra neįtrauktų atsakymų.',
          `Laužtės gale jau sudėti visų grupių dažniai. Paskutinis taškas rodo ${c} atsakymų. Kiekvienas mokinys pateikė po vieną, taigi iš viso atsakė`, pupils(c)),
        q(`Sukauptieji dažniai ties pažymiais 7 ir 8 yra ${a} ir ${b}. Kiek mokinių gavo 8?`, b - a,
          'Pagalvok, kurie mokiniai įtraukti į abi sumas. Jų antrą kartą skaičiuoti nereikia.',
          `Pažymį 8 ar mažesnį gavo ${b} mokinių. Iš jų ${a} gavo 7 ar mažiau. Vadinasi, aštuonetą gavo ${b} − ${a} =`, pupils(b - a)),
        q(`Iš 20 bėgikų ${b} įveikė trasą per 15 min. arba greičiau. Koks sukauptasis santykinis dažnis ties 15 min.? Įrašyk dešimtainę trupmeną.`, b / 20,
          'Įskaičiuoti visi, kurių laikas neviršijo 15 min. Jų skaičių padalyk iš visų bėgikų skaičiaus.',
          `Sukauptasis dažnis ties 15 min. yra ${b}. Jo dalis tarp 20 bėgikų lygi ${b}/20. Skaitiklį ir vardiklį padauginę iš 5 gauname ${5 * b}/100 =`),
        q(survey + 'Kiek procentų mokinių perskaitė mažiau nei 3 knygas?', firstTwo * 4,
          'Šį kartą trijų knygų grupė neįeina. Rask, kokią visų atsakymų dalį sudaro pirmos dvi grupės.',
          `Iš viso yra ${n} + ${a} + ${i} + ${25 - firstThree} = 25 atsakymai. Tinka pirmi du dažniai, jų suma ${n} + ${a} = ${firstTwo}. Dalį paversk procentais. ${firstTwo} : 25 · 100 % =`, '%'),
        q(`Iš 40 mokinių ne daugiau kaip 10 min. į mokyklą keliauja ${c}. Kiek procentų keliauja ilgiau?`, (40 - c) * 2.5,
          'Ilgiau keliaujančius rasi atėmęs iki 10 minučių imtinai keliaujančius mokinius.',
          `Ilgiau nei 10 min. keliauja 40 − ${c} = ${40 - c} ${pupils(40 - c)}. Šį skaičių dalijame iš 40 ir paverčiame procentais. ${40 - c} : 40 · 100 % =`, '%'),
        q(`50 mokinių gautų pažymių sukauptasis santykinis dažnis ties 8 yra ${fmt(b / 25)}. Kiek mokinių gavo 9 arba 10?`, 50 - 2 * b,
          'Pirmiausia rask, kiek mokinių gavo 8 ar mažiau. Aukštesnius pažymius gavo likusieji.',
          `Iki 8 imtinai yra ${fmt(b / 25)} visų pažymių. Tai 50 · ${fmt(b / 25)} = ${2 * b} ${pupils(2 * b)}. Devynetą arba dešimtuką gavo 50 − ${2 * b} =`, pupils(50 - 2 * b)),
        q(`Apklausta 100 mokinių. Iki 15 min. imtinai į mokyklą keliauja ${a * 5} %, o iki 30 min. imtinai – ${60 + i * 4} %. Kiek mokinių keliauja ilgiau nei 15 min., bet ne ilgiau kaip 30 min.?`, 40 - i,
          'Į didesnę grupę įeina ir visi keliaujantys iki 15 minučių. Jų dalį reikia atimti.',
          `Iš didesnės dalies atimame mažesnę, kad liktų tik kelionės tarp nurodytų ribų. Gauname ${60 + i * 4} % − ${a * 5} % = ${40 - i} %. Iš 100 mokinių vieną procentą sudaro vienas mokinys. Vadinasi, į grupę patenka`, pupils(40 - i)),
      ];
    }
    if (lesson === 3) {
      const R = interval(h, h + 5);
      const inside = Array.from({length: i}, (_, k) => a + k);
      const durations = list(a - 1, ...inside, a + 5, a + 7);
      const rest = 40 - a - n;
      return [
        q(`Kokia intervalo ${R} apatinė riba?`, h,
          'Pažvelk į intervalo pradžią. Laužtinis skliaustas rodo, kad ši riba įtraukta.',
          `Intervalas prasideda ties ${h} ir baigiasi prieš ${h + 5}. Apatinė riba yra mažesnis iš dviejų skaičių, todėl rašyk`),
        q(`Koks intervalo ${interval(a, a + n)} ilgis?`, n,
          'Įsivaizduok dvi žymas liniuotėje. Reikia atstumo tarp jų.',
          `Kairysis kraštas ties ${a}, dešinysis ties ${a + n}. Atstumui rasti iš didesnės ribos atimk mažesnę. Intervalo ilgis lygus ${a + n} − ${a} =`),
        q(`Koks didžiausias sveikasis skaičius priklauso intervalui ${R}?`, h + 4,
          `Apvalusis skliaustas rodo, kad ${h + 5} į grupę nepatenka. Koks sveikasis skaičius yra iškart prieš jį?`,
          `Tinka skaičiai nuo ${h} imtinai iki ${h + 5} neimtinai. Todėl nuo viršutinės ribos ženk vieną vienetą atgal. ${h + 5} − 1 =`),
        q(`Koks intervalo ${R} vidurys?`, h + 2.5,
          'Vidurys vienodai nutolęs nuo abiejų ribų. Gali prie pradžios pridėti pusę ilgio.',
          `Intervalo ilgis yra ${h + 5} − ${h} = 5. Pusė ilgio yra 5 : 2 = 2,5. Nuo kairiosios ribos pasislink tiek į dešinę. ${h} + 2,5 =`),
        q(`Kelionės truko tiek minučių – ${durations}. Koks intervalo ${interval(a, a + 5)} dažnis?`, i,
          `Įtrauk kelionę, trukusią ${a} min. Kelionė, trukusi ${a + 5} min., priklauso kitai grupei.`,
          `Ieškok reikšmių, kurios siekia bent ${a}, bet nesiekia ${a + 5}. Tinka ${list(...inside)}. Suskaičiavę šias reikšmes gauname dažnį`),
        q(`Kelionės į mokyklą suskirstytos į 4 grupes po 5 min. nuo 0 iki 20 min. Stulpelių aukščiai iš eilės yra ${n}, ${b}, ${a} ir ${i}. Kiek kelionių užrašyta?`, n + b + a + i,
          'Kiekvienas stulpelis rodo vis kitos grupės kelionių skaičių. Sudėk visus aukščius.',
          `Pirmų dviejų grupių dažnių suma yra ${n} + ${b} = ${n + b}, kitų dviejų – ${a} + ${i} = ${a + i}. Visų grupių dažnių suma lygi imties dydžiui. ${n + b} + ${a + i} =`,
          unit(n + b + a + i, 'kelionė', 'kelionės', 'kelionių'), bars([0,5,10,15,20], [n,b,a,i], 'min')),
        q(`Nuo ${h} cm iki ${h + 6 * n} cm atidėti 6 vienodo ilgio intervalai. Koks vieno intervalo ilgis centimetrais?`, n,
          'Pirmiausia rask atstumą nuo mažiausios ribos iki didžiausios. Kiek lygių dalių jį sudaro?',
          `Bendras ilgis yra ${h + 6 * n} − ${h} = ${6 * n} cm. Visi 6 intervalai vienodi, todėl vieno ilgis yra ${6 * n} : 6 =`, 'cm'),
        q(`Intervalo vidurys yra ${b}, o ilgis ${2 * n}. Kokia jo kairioji riba?`, b - n,
          'Nuo vidurio iki kiekvieno krašto yra pusė viso ilgio. Į kurią pusę eisi iki mažesnės ribos?',
          `Nuo vidurio iki krašto yra ${2 * n} : 2 = ${n}. Kairioji riba yra mažesnė už vidurį, todėl atimk. ${b} − ${n} =`),
        q(`Intervalų ${interval(a, a + 5)}, ${interval(a + 5, a + 10)} ir ${interval(a + 10, a + 15)} dažniai yra ${a}, ${n} ir ${i}. Koks sujungto intervalo ${interval(a + 5, a + 15)} dažnis?`, n + i,
          `Rask stulpelį, kuris prasideda ties ${a + 5}. Įtrauk jį ir visus kitus iki ${a + 15}.`,
          `Pirmas intervalas baigiasi ten, kur prasideda ieškomas. Lieka antras ir trečias stulpeliai. Jų bendras dažnis yra ${n} + ${i} =`,
          '', bars([a,a + 5,a + 10,a + 15], [a,n,i], '')),
        q(`40 mokinių kelionės laikas sugrupuotas kas 5 min. nuo 0 iki 20 min. Grupių dažniai iš eilės yra ${a}, ${n}, 12 ir ${rest - 12}. Kiek procentų mokinių keliauja bent 10 min.?`, rest * 2.5,
          'Lygiai 10 minučių patenka į grupę, kuri prasideda ties 10. Tinkamų grupių dažnių sumą palygink su 40.',
          `Tinka du dešinieji stulpeliai. Jie apima 12 + ${rest - 12} = ${rest} ${unit(rest, 'mokinį', 'mokinius', 'mokinių')}. Šią dalį paverčiame procentais. ${rest} : 40 · 100 % =`,
          '%', bars([0,5,10,15,20], [a,n,12,rest - 12], 'min')),
      ];
    }
    if (lesson === 4) {
      return [
        q(`Histogramos stulpelis prasideda ties ${c} ir baigiasi ties ${c + n}. Koks jo plotis?`, n,
          'Žiūrėk į horizontaliąją ašį. Kiek vienetų skiria stulpelio kraštus?',
          `Stulpelio plotis lygus intervalo ilgiui. Iš dešiniosios ribos ${c + n} atimk kairiąją ${c}. Gauni ${c + n} − ${c} =`),
        q(`Intervalo ilgis 2, dažnis ${b}. Koks dažnio tankis?`, b / 2,
          'Tankis rodo, kiek duomenų vidutiniškai tenka vienam intervalo ilgio vienetui.',
          `Per du ilgio vienetus pasiskirsto ${b} duomenų. Vienam vienetui tenka pusė šio skaičiaus. Dažnio tankis lygus ${b} : 2 =`),
        q(`Histogramos stulpelio plotis 3, aukštis ${a}. Koks grupės dažnis?`, 3 * a,
          'Aukštis rodo tankį. Kurį stačiakampio dydį gausi padauginęs aukštį iš pločio?',
          `Stulpelio aukštis ${a} rodo tankį. Stulpelis apima tris tokius vienetus, todėl dažnis lygus jo plotui. 3 · ${a} =`),
        q(`Intervalo ${interval(c, c + 5)} dažnis ${b}. Kokio aukščio stulpelį braižysi histogramoje?`, b / 5,
          'Iš ribų rask stulpelio plotį. Jo aukštis lygus dažnio tankiui.',
          `Stulpelio plotis yra ${c + 5} − ${c} = 5. Plotas turi būti lygus ${b}, todėl aukštį gausi padalijęs plotą iš pločio. ${b} : 5 =`),
        q(`Dažnio tankis ${n}, o šios grupės dažnis ${a * n}. Koks intervalo ilgis?`, a,
          'Ieškok pločio, kurį padauginus iš duoto aukščio gautum visos grupės dažnį.',
          `Histogramos stulpelio plotas yra ${a * n}, o aukštis ${n}. Kad rastum plotį, padalyk plotą iš aukščio. ${a * n} : ${n} =`),
        q(`Kuprinių masių histogramoje intervalo ${interval(i, i + .25)} kg tankis yra ${4 * a}. Kiek kuprinių pateko į šį intervalą?`, a,
          'Atimk mažesnę masę iš didesnės. Jei plotis lygus ketvirčiui, pakaks tankį padalyti iš keturių.',
          `Stulpelio plotis ${fmt(i + .25)} − ${i} = 0,25 kg. Kuprinių skaičių rodo plotas. Kadangi 0,25 yra ketvirtis, 0,25 · ${4 * a} = ${4 * a} : 4 =`, 'kuprinės'),
        q(`Histograma turi du stulpelius. Jų pločiai 2 ir 5, abu aukščiai po ${n}. Koks imties dydis?`, 7 * n,
          'Vienodi aukščiai reiškia vienodą tankį. Platesnis stulpelis apima daugiau duomenų.',
          `Pirmas plotas lygus 2 · ${n} = ${2 * n}, o antras – 5 · ${n} = ${5 * n}. Imties dydį rodo plotų suma. ${2 * n} + ${5 * n} =`,
          '', histogram([0,2,7], [n,n], '')),
        q(`Pirmo histogramos stulpelio plotis 3, aukštis ${b}. Antro plotis 5, aukštis ${a}. Kiek pirmos grupės dažnis didesnis už antros grupės dažnį?`, 3 * b - 5 * a,
          'Palygink abiejų stulpelių plotus. Apskaičiuok kiekvieną atskirai.',
          `Pirmas dažnis yra 3 · ${b} = ${3 * b}, antras – 5 · ${a} = ${5 * a}. Iš didesnio dažnio atimk mažesnį. ${3 * b} − ${5 * a} =`,
          '', histogram([0,3,8], [b,a], '')),
        q(`Dviejų stulpelių histogramoje matavimų skaičius yra ${10 + 3 * a}. Pirmo plotis 2 ir aukštis 5, antro plotis 3. Koks antro stulpelio aukštis?`, a,
          'Iš visų matavimų skaičiaus atimk pirmo stulpelio plotą. Ką reikės daryti su likusiu plotu?',
          `Pirmoje grupėje yra 2 · 5 = 10 matavimų. Antrai lieka ${10 + 3 * a} − 10 = ${3 * a}. Jos plotą padalyk iš pločio. ${3 * a} : 3 =`),
        q(`Pirmo intervalo ilgis 2, tankis ${n}. Gretimo intervalo ilgis 3, tankis ${a}. Abu sujungiame. Koks naujasis dažnio tankis?`, (2 * n + 3 * a) / 5,
          'Sujungus intervalus duomenų skaičius išlieka. Sudėk plotus, o tada rask bendrą plotį.',
          `Bendras dažnis yra 2 · ${n} + 3 · ${a} = ${2 * n + 3 * a}. Naujasis intervalas yra 2 + 3 = 5 vienetų ilgio. Dažnį dalijame iš ilgio. ${2 * n + 3 * a} : 5 =`,
          '', histogram([0,2,5], [n,a], '')),
      ];
    }
    if (lesson === 5) {
      const row = list(i, n, a, a + 1, b);
      const scores = list(a - 2, a + 1, a - 1, a + 1, a);
      return [
        q(`Koks imties ${row} plotis?`, b - i,
          'Rask du labiausiai nutolusius imties skaičius. Koks atstumas tarp jų?',
          `Mažiausia reikšmė yra ${i}, didžiausia – ${b}. Imties plotis lygus jų skirtumui, todėl ${b} − ${i} =`),
        q(`Kokia šių pažymių moda? ${scores}.`, a + 1,
          'Pažymius sugrupuok poromis, jei jie vienodi. Kurio pažymio dažnis didžiausias?',
          `Pažymiai ${a - 2}, ${a - 1} ir ${a} pasitaiko po kartą, o ${a + 1} – du kartus. Moda yra pats dažniausias pažymys, taigi`),
        q(`Kokia surikiuotos imties ${row} mediana?`, a,
          'Uždenk po vieną skaičių iš abiejų galų. Kartok, kol viduryje liks vienas.',
          `Iš penkių skaičių atmesk du mažiausius ir du didžiausius. Lieka trečiasis skaičius, esantis pačiame viduryje. Mediana yra`),
        q(`Per trejas rungtynes pelniau atitinkamai ${i}, ${n} ir ${a} taškus. Koks mano taškų vidurkis?`, n,
          'Įsivaizduok, kad visus taškus paskirstai po lygiai trejoms rungtynėms.',
          `Iš viso pelnei ${i} + ${n} + ${a} = ${3 * n} ${unit(3 * n, 'tašką', 'taškus', 'taškų')}. Padalyk sumą iš rungtynių skaičiaus. Vidurkis yra ${3 * n} : 3 =`, 'taškai'),
        q(`Rask imties ${list(b, i, a + 1, n, c, a)} medianą.`, a + .5,
          'Skaičių yra šeši. Surikiavęs pažvelk į trečiąją ir ketvirtąją vietas.',
          `Surikiavę gauname ${list(i, n, a, a + 1, b, c)}. Viduryje du skaičiai, todėl reikia jų vidurkio. (${a} + ${a + 1}) : 2 = ${2 * a + 1} : 2 =`),
        q(`Per savaitę kasdien vidutiniškai perskaičiau po ${c} puslapių. Kiek puslapių perskaičiau per visą savaitę?`, c * 7,
          'Skaičiuojant vidurkį bendrą sumą dalijame iš 7. Kokiu veiksmu tą sumą atkursi?',
          `Vienai dienai vidutiniškai tenka ${c} puslapių. Savaitėje yra 7 dienos, tad visą kiekį gauname daugindami. ${c} · 7 =`, unit(7 * c, 'puslapis', 'puslapiai', 'puslapių')),
        q(`Tris kartus gavau pažymį ${a}, du kartus – ${a + 1}. Koks penkių pažymių vidurkis?`, a + .4,
          'Kiekvieną pažymį į sumą įtrauk tiek kartų, kiek jis gautas. Iš kiek pažymių dalysi?',
          `Trijų vienodų pažymių suma yra 3 · ${a} = ${3 * a}, kitų dviejų – 2 · ${a + 1} = ${2 * (a + 1)}. Sudėk ir padalyk iš 5. (${3 * a} + ${2 * (a + 1)}) : 5 = ${5 * a + 2} : 5 =`),
        q(`Keturių skaičių vidurkis yra ${a}. Trys iš jų yra ${list(n, a, a + 1)}. Koks ketvirtasis skaičius?`, a + 1,
          'Kokią sumą turi duoti visi keturi skaičiai? Kiek iki jos trūksta sudėjus tris žinomus?',
          `Keturių skaičių suma turi būti 4 · ${a} = ${4 * a}. Jau žinome ${n} + ${a} + ${a + 1} = ${3 * a - 1}. Trūkstamas skaičius yra ${4 * a} − ${3 * a - 1} =`),
        q(`Per pirmus 3 žaidimus vidutiniškai surinkau po ${b} taškų, per kitus 2 – po ${c}. Koks visų 5 žaidimų vidurkis?`, (3 * b + 2 * c) / 5,
          'Žaidimų skaičius skiriasi. Pirmiausia atkurk abiejų grupių taškų sumas.',
          `Per pirmus žaidimus surinkai 3 · ${b} = ${3 * b} ${unit(3 * b, 'tašką', 'taškus', 'taškų')}, per kitus – 2 · ${c} = ${2 * c}. Dalijame iš visų 5 žaidimų skaičiaus. (${3 * b} + ${2 * c}) : 5 = ${3 * b + 2 * c} : 5 =`, 'tšk'),
        q(`Keturių bėgimų laiko vidurkis buvo ${c} sekundžių. Ilgiausias laikas – ${c + 3} s. Koks likusių trijų bėgimų vidurkis sekundėmis?`, c - 1,
          'Atkurk keturių laikų sumą. Atmesk ilgiausią laiką ir suskaičiuok, kiek bėgimų liko.',
          `Visų laikų suma lygi 4 · ${c} = ${4 * c} s. Atėmus ilgiausią laiką lieka ${4 * c} − ${c + 3} = ${3 * (c - 1)} s. Trijų bėgimų vidurkis yra ${3 * (c - 1)} : 3 =`, 's'),
      ];
    }
    if (lesson === 6) {
      const row = list(i, n, n + 1, a, a + 2, b);
      const even = list(i, i + 1, a, a, a + 1, b, b + 2, c + 6);
      return [
        q(`Surikiuotos imties mediana yra ${b}. Koks antrasis kvartilis?`, b,
          'Kuris kvartilis žymi visos imties vidurį?',
          `Antrasis kvartilis dalija surikiuotą imtį į dvi puses. Tą pačią vietą žymi mediana, todėl jos reikšmę perrašome. Q₂ =`),
        q(`Rask imties ${row} pirmąjį kvartilį.`, n,
          'Padalyk imtį į dvi lygias dalis. Pirmojo kvartilio ieškok tarp trijų mažiausių skaičių.',
          `Apatinė pusė yra ${list(i, n, n + 1)}. Jos viduryje yra ${n}, o šios pusės mediana ir yra pirmasis kvartilis. Q₁ =`),
        q(`Rask imties ${row} trečiąjį kvartilį.`, a + 2,
          'Trečiasis kvartilis yra viršutinės pusės mediana. Pasirink tris didžiausias reikšmes.',
          `Viršutinė pusė yra ${list(a, a + 2, b)}. Atmetus mažiausią ir didžiausią iš šių trijų reikšmių lieka vidurinė. Q₃ =`),
        q(`Q₁ = ${n}, Q₃ = ${c + i}. Koks kvartilinis plotis?`, c + i - n,
          'Ieškok atstumo tarp pirmojo ir trečiojo kvartilių.',
          `Vidurinė imties dalis prasideda ties ${n} ir baigiasi ties ${c + i}. Iš trečiojo kvartilio atimame pirmąjį. Q₃ − Q₁ = ${c + i} − ${n} =`),
        q(`Rask imties ${even} pirmąjį kvartilį.`, (i + 1 + a) / 2,
          'Apatinėje pusėje yra keturi skaičiai. Reikės dviejų vidurinių skaičių vidurkio.',
          `Pirmoji pusė yra ${list(i, i + 1, a, a)}. Vidurinės reikšmės yra ${i + 1} ir ${a}. Jų vidurkis Q₁ = (${i + 1} + ${a}) : 2 = ${i + 1 + a} : 2 =`),
        q(`Rask imties ${even} trečiąjį kvartilį.`, b + 1,
          'Uždenk pirmus keturis skaičius. Kokie du skaičiai yra likusio ketverto viduryje?',
          `Viršutinė pusė yra ${list(a + 1, b, b + 2, c + 6)}. Jos mediana lygi dviejų vidurinių skaičių vidurkiui. Q₃ = (${b} + ${b + 2}) : 2 = ${2 * b + 2} : 2 =`),
        q(`Imtis yra ${list(i, n, a, a + 1, b, b + 1, c + 6)}. Nepriskirk medianos nė vienai pusei. Koks kvartilinis plotis?`, b + 1 - n,
          'Atidėk ketvirtą skaičių. Iš kiekvienos likusios trijulės imk vidurinį skaičių.',
          `Atidėję medianą ${a + 1}, gauname dvi grupes – (${list(i, n, a)}) ir (${list(b, b + 1, c + 6)}). Jų medianos yra ${n} ir ${b + 1}. Kvartilinis plotis lygus ${b + 1} − ${n} =`),
        q(`Q₁ = ${c}, Q₃ = ${c + n}. Kokia apatinė išskirčių riba?`, c - 1.5 * n,
          'Rask kvartilinį plotį. Nuo pirmojo kvartilio pasislink pusantro tokio pločio į kairę.',
          `Kvartilinis plotis yra ${c + n} − ${c} = ${n}. Jį padauginę iš 1,5 gauname ${fmt(1.5 * n)}. Apatinei ribai šį dydį atimame iš Q₁. ${c} − ${fmt(1.5 * n)} =`),
        q(`Q₁ = ${a}, Q₃ = ${b}. Kokia viršutinė išskirčių riba?`, b + 1.5 * (b - a),
          'Viršutinė riba yra už trečiojo kvartilio. Prie jo pridėk pusantro kvartilinio pločio.',
          `Kvartilinis plotis yra ${b} − ${a} = ${b - a}. Pusantro pločio sudaro 1,5 · ${b - a} = ${fmt(1.5 * (b - a))}. Pridėk šį dydį prie Q₃. ${b} + ${fmt(1.5 * (b - a))} =`),
        q(`Q₁ = ${a}, Q₃ = ${a + 4}. Koks mažiausias sveikasis skaičius yra didesnis už viršutinę išskirčių ribą?`, a + 11,
          'Apskaičiuok viršutinę ribą. Reikia pirmo sveikojo skaičiaus, kuris ją viršija.',
          `Kvartilinis plotis yra ${a + 4} − ${a} = 4. Viršutinė riba lygi ${a + 4} + 1,5 · 4 = ${a + 10}. Pati riba dar nėra išskirtis. Kitas sveikasis skaičius yra ${a + 10} + 1 =`),
      ];
    }
    if (lesson === 7) {
      const low = h - b, high = h + a + 4, med = h + n;
      const chart = `Ūgių diagramoje „ūsų“ galai ties ${low} ir ${high} cm, stačiakampio kraštai ties ${h} ir ${h + a} cm, vidinė linija ties ${med} cm. `;
      const heights = boxPlot([low, h, med, h + a, high], 'cm');
      return [
        q(chart + 'Koks mažiausias ūgis centimetrais?', low,
          'Sek kairįjį „ūsą“ nuo stačiakampio iki pat galo. Kurią reikšmę jis žymi?',
          `Kairysis stačiakampio kraštas ties ${h} cm rodo pirmąjį kvartilį. Mažiausia reikšmė yra dar kairiau. Kairiojo „ūso“ gale nuskaitome`, 'cm', heights),
        q(`Žaidimo trukmės diagramoje „ūsų“ galai yra ties ${i} ir ${b + 2} min. Stačiakampio kraštai žymi ${n} ir ${b} min. Vidinė linija yra ties ${a} min. Kokia mediana minutėmis?`, a,
          'Medianos linija gali būti arčiau vieno stačiakampio krašto. Ieškok pažymėtos linijos jo viduje.',
          `Stačiakampio kraštai rodo pirmąjį ir trečiąjį kvartilius. Vidinė linija žymi antrąjį kvartilį, kuris sutampa su mediana. Ties šia linija nuskaitome`, 'min', boxPlot([i,n,a,b,b + 2], 'min')),
        q(`Bėgimo laikų diagramoje stačiakampis tęsiasi nuo ${c} iki ${c + 4} s. Jo vidinė linija yra ties ${c + 1} s. Koks pirmasis kvartilis sekundėmis?`, c,
          'Pirmasis kvartilis žymi stačiakampio pradžią. Palygink jo kraštų reikšmes.',
          `Vidinė linija rodo medianą. Pirmajam kvartiliui reikia kairiojo krašto. Iš ${c} s ir ${c + 4} s renkiesi trumpesnį laiką. Q₁ =`, 's'),
        q(`Pažymių diagramos „ūsų“ galai yra ties ${i} ir 10. Stačiakampio kraštai žymi ${n} ir ${a}, mediana lygi ${n + 1}. Koks trečiasis kvartilis?`, a,
          'Eik nuo medianos į dešinę. Sustok ties stačiakampio kraštu, dar prieš „ūso“ galą.',
          `Dešinysis „ūsas“ baigiasi ties 10. Trečiąjį kvartilį rodo vieta, kur tas „ūsas“ prasideda. Tai didesnė iš dviejų stačiakampio kraštų reikšmių. Q₃ =`, '', boxPlot([i,n,n + 1,a,10], '')),
        q(`Žingsnių skaičiaus diagramoje kairysis „ūsas“ baigiasi ties ${i * 1000}, o dešinysis – ties ${b * 1000}. Koks imties plotis žingsniais?`, (b - i) * 1000,
          'Visos imties plotis apima ir stačiakampį, ir abu „ūsus“. Rask atstumą tarp išorinių galų.',
          `Mažiausias žingsnių skaičius yra ${i * 1000}, didžiausias – ${b * 1000}. Jų skirtumas rodo visos imties plotį. ${b * 1000} − ${i * 1000} =`, 'žingsnių'),
        q(chart + 'Koks kvartilinis plotis centimetrais?', a,
          'Čia reikia tik stačiakampio pločio. „Ūsų“ ilgių nepridėk.',
          `Kairysis kraštas žymi Q₁ = ${h} cm, o dešinysis Q₃ = ${h + a} cm. Jų skirtumas yra kvartilinis plotis. ${h + a} − ${h} =`, 'cm', heights),
        q(`Šuolių į tolį diagramos stačiakampis tęsiasi nuo ${h + 100} iki ${h + 160} cm. Trumpiausias šuolis yra ${low + 100} cm. Kiek centimetrų atitinka kairysis „ūsas“?`, b,
          'Kairysis „ūsas“ jungia mažiausią šuolio ilgį ir pirmąjį kvartilį.',
          `„Ūsas“ prasideda ties ${low + 100} cm ir siekia kairįjį stačiakampio kraštą ties ${h + 100} cm. Jo ilgis lygus šių žymų skirtumui. ${h + 100} − ${low + 100} =`, 'cm'),
        q(chart + 'Kiek centimetrų kairysis „ūsas“ ilgesnis už dešinįjį?', b - 4,
          'Kiekvieno „ūso“ ilgį matuok nuo jo galo iki artimesnio stačiakampio krašto.',
          `Kairiojo „ūso“ ilgis yra ${h} − ${low} = ${b} cm. Dešiniojo ilgis yra ${high} − ${h + a} = 4 cm. Dabar palygink abu ilgius. ${b} − 4 =`, 'cm', heights),
        q(`Pirmos komandos laikų stačiakampis tęsiasi nuo ${n} iki ${b} s. Antros – nuo ${a} iki ${a + 4} s. Kiek sekundžių pirmos komandos kvartilinis plotis didesnis?`, b - n - 4,
          'Atskirai apskaičiuok kiekvienos komandos stačiakampio plotį. Palygink gautus rezultatus.',
          `Pirmos komandos kvartilinis plotis yra ${b} − ${n} = ${b - n} s. Antros – ${a + 4} − ${a} = 4 s. Kvartilinių pločių skirtumas yra ${b - n} − 4 =`, 's'),
        q(chart + 'Kiek centimetrų mažiausias ūgis yra žemiau apatinės išskirčių ribos?', b - 1.5 * a,
          'Rask stačiakampio plotį. Iš pirmojo kvartilio atimk pusantro pločio ir gautą ribą palygink su kairiojo „ūso“ galu.',
          `Stačiakampio plotis yra ${h + a} − ${h} = ${a} cm. Apatinė riba lygi ${h} − 1,5 · ${a} = ${fmt(h - 1.5 * a)} cm. Mažiausias ūgis yra ${low} cm. Jis žemiau ribos per ${fmt(h - 1.5 * a)} − ${low} =`, 'cm', heights),
      ];
    }
    return [];
  });
}
