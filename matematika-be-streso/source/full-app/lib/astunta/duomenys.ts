// Each set spans ten skills, from reading a value to combining or reversing steps.
const fmt = (n: number) => String(Math.round(n * 1e6) / 1e6).replace('.', ',');
const list = (...ns: number[]) => ns.map(fmt).join('; ');
const interval = (x: number, y: number) => '[' + fmt(x) + '; ' + fmt(y) + ')';
const q = (expression: string, value: number, hint: string, solution: string) => ({
  expression, answer: fmt(value), hint, solution: solution + ' = ' + fmt(value) + '.',
});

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
        q(`Kiek duomenų yra imtyje ${list(...sample)}?`, sample.length,
          'Įskaičiuok ir pasikartojančias reikšmes.', `Iš pradžių suskaičiuok penkis, tada pridėk likusius. 5 + ${i}`),
        q(`Kokiu skaičiumi prasidės reikšmių ${list(a, i, n, b, i + 1)} variacinė eilutė?`, i,
          'Pradėk nuo mažiausio skaičiaus.', `Surikiuok. ${list(i, i + 1, n, a, b)}. Pirmoji reikšmė`),
        q(`Mėtant kauliuką iškrito ${list(...results)}. Koks reikšmės ${die} dažnis?`, i + 1,
          'Skaičiuok tik nurodytos reikšmės pasikartojimus.', `Tarp pirmų penkių rezultatų ši reikšmė pasitaiko kartą. Iš viso 1 + ${i}`),
        q(`Klasėje mokiniai lanko po 1, 2 arba 3 būrelius. Šių reikšmių dažniai atitinkamai yra ${a}, ${n} ir ${i}. Kiek mokinių klasėje?`, a + n + i,
          'Vienas mokinys pateikė vieną atsakymą.', `Dažnių suma yra ${a} + ${n} + ${i}`),
        q(`Iš 20 mokinių ${a} atvyko dviračiu. Koks šio atsakymo santykinis dažnis? Įrašyk dešimtainę trupmeną.`, a / 20,
          'Dažnį padalyk iš visų atsakymų skaičiaus.', `${a} : 20`),
        q(`Per 25 metimus į krepšį pataikyta ${c} kartų. Koks pataikymų procentas?`, 4 * c,
          'Apskaičiuok pataikymų dalį ir padaugink iš 100.', `${c} : 25 · 100`),
        q(`Iš 30 apklaustųjų ${a} labiausiai patinka futbolas, ${b} – krepšinis, likusiems – tinklinis. Koks tinklinio dažnis?`, 30 - a - b,
          'Iš visų atsakymų skaičiaus atimk abu žinomus dažnius.', `30 − ${a} − ${b}`),
        q(`Iš trijų santykinių dažnių žinomi du – ${a * 4} % ir ${n * 5} %. Kiek procentų trūksta?`, 100 - a * 4 - n * 5,
          'Visi procentai kartu sudaro 100 %.', `100 − ${a * 4} − ${n * 5}`),
        q(`Per 40 bandymų vienos baigties santykinis dažnis buvo ${fmt(a / 20)}. Kiek kartų ji pasitaikė?`, 2 * a,
          'Santykinį dažnį daugink iš bandymų skaičiaus.', `40 · ${fmt(a / 20)}`),
        q(`Mokyklos komandai priklauso ${b} apklaustų mokinių. Tai 40 % apklaustųjų. Kiek mokinių apklausta iš viso?`, b * 2.5,
          'Žinomą dažnį dalyk iš santykinio dažnio.', `${b} : 0,4`),
      ];
    }
    if (lesson === 2) {
      const survey = `Mokiniai nurodė, kiek knygų perskaitė per mėnesį. Atsakymų 1, 2, 3 ir 4 dažniai atitinkamai yra ${n}, ${a}, ${i} ir ${25 - n - a - i}. `;
      const firstTwo = n + a, firstThree = n + a + i;
      return [
        q(survey + 'Koks pirmosios reikšmės sukauptasis dažnis?', n,
          'Iki pirmos reikšmės dar nėra kitų grupių.', 'Pirmos grupės dažnis'),
        q(survey + 'Kiek mokinių perskaitė ne daugiau kaip 2 knygas?', firstTwo,
          'Įtrauk ir tuos, kurie perskaitė lygiai dvi.', `${n} + ${a}`),
        q(survey + 'Koks sukauptasis dažnis ties 3 knygomis?', firstThree,
          'Sudėk pirmus tris dažnius.', `${n} + ${a} + ${i}`),
        q(`Apklausta ${c} mokinių. Koks bus paskutinis sukauptasis dažnis?`, c,
          'Paskutinėje sumoje turi būti visi atsakymai.', 'Paskutinis sukauptasis dažnis lygus imties dydžiui. Imties dydis'),
        q(`Sukauptieji dažniai ties pažymiais 7 ir 8 yra ${a} ir ${b}. Kiek mokinių gavo 8?`, b - a,
          'Atimk iki 7 imtinai suskaičiuotus pažymius.', `${b} − ${a}`),
        q(`Iš 20 bėgikų ${b} įveikė trasą per 15 min. arba greičiau. Koks sukauptasis santykinis dažnis ties 15 min.? Įrašyk dešimtainę trupmeną.`, b / 20,
          'Sukauptąjį dažnį padalyk iš visų bėgikų skaičiaus.', `${b} : 20`),
        q(survey + 'Kiek procentų mokinių perskaitė mažiau nei 3 knygas?', firstTwo * 4,
          'Reikia pirmų dviejų grupių dalies tarp visų 25 mokinių.', `(${n} + ${a}) : 25 · 100`),
        q(`Iš 40 mokinių ne daugiau kaip 10 min. keliauja ${c} mokinių. Kiek procentų keliauja ilgiau?`, (40 - c) * 2.5,
          'Pradėk nuo ilgiau keliaujančių mokinių skaičiaus.', `(40 − ${c}) : 40 · 100`),
        q(`50 mokinių gautų pažymių sukauptasis santykinis dažnis ties 8 yra ${fmt(b / 25)}. Kiek mokinių gavo 9 arba 10?`, 50 - 2 * b,
          'Iš visų mokinių skaičiaus atimk gavusiųjų 8 ar mažiau skaičių.', `50 − 50 · ${fmt(b / 25)}`),
        q(`Apklausta 100 mokinių. Iki 15 min. imtinai į mokyklą keliauja ${a * 5} %, o iki 30 min. imtinai – ${60 + i * 4} %. Kiek mokinių keliauja ilgiau nei 15 min., bet ne ilgiau kaip 30 min.?`, 40 - i,
          'Surask dviejų sukauptųjų procentų skirtumą, tada apskaičiuok mokinių skaičių.', `(${60 + i * 4} − ${a * 5}) : 100 · 100`),
      ];
    }
    if (lesson === 3) {
      const R = interval(h, h + 5);
      const inside = Array.from({length: i}, (_, k) => a + k);
      const times = list(a - 1, ...inside, a + 5, a + 7);
      return [
        q(`Kokia intervalo ${R} apatinė riba?`, h,
          'Žiūrėk į pirmąjį skaičių.', 'Kairioji riba'),
        q(`Koks intervalo ${interval(a, a + n)} ilgis?`, n,
          'Iš dešiniosios ribos atimk kairiąją.', `${a + n} − ${a}`),
        q(`Koks didžiausias sveikasis skaičius priklauso intervalui ${R}?`, h + 4,
          'Dešinioji riba į intervalą nepatenka.', `${h + 5} − 1`),
        q(`Koks intervalo ${R} vidurys?`, h + 2.5,
          'Rask abiejų ribų aritmetinį vidurkį.', `(${h} + ${h + 5}) : 2`),
        q(`Kelionės truko tiek minučių – ${times}. Koks intervalo ${interval(a, a + 5)} dažnis?`, i,
          'Įtrauk apatinę ribą, praleisk viršutinę.', `Patenka ${list(...inside)}. Dažnis`),
        q(`Keturių gretimų grupių dažniai yra ${n}, ${b}, ${a} ir ${i}. Koks imties dydis?`, n + b + a + i,
          'Visi duomenys suskirstyti į keturias grupes.', `${n} + ${b} + ${a} + ${i}`),
        q(`Nuo ${h} cm iki ${h + 6 * n} cm atidėti 6 vienodo ilgio intervalai. Koks vieno intervalo ilgis centimetrais?`, n,
          'Bendrą ilgį padalyk iš intervalų skaičiaus.', `(${h + 6 * n} − ${h}) : 6`),
        q(`Intervalo vidurys yra ${b}, o ilgis ${2 * n}. Kokia jo kairioji riba?`, b - n,
          'Nuo vidurio į kairę atidėk pusę ilgio.', `${b} − ${2 * n} : 2`),
        q(`Intervalų ${interval(a, a + 5)}, ${interval(a + 5, a + 10)} ir ${interval(a + 10, a + 15)} dažniai yra ${a}, ${n} ir ${i}. Koks sujungto intervalo ${interval(a + 5, a + 15)} dažnis?`, n + i,
          'Nustatyk, kurios dvi grupės patenka tarp nurodytų ribų.', `Antros ir trečios grupių suma yra ${n} + ${i}`),
        q(`Sugrupuoti 40 mokinių ūgiai. Pirmų dviejų grupių dažniai ${a} ir ${n}. Kiek procentų mokinių pateko į likusias grupes?`, (40 - a - n) * 2.5,
          'Rask likusių mokinių skaičių ir paversk jį procentais.', `(40 − ${a} − ${n}) : 40 · 100`),
      ];
    }
    if (lesson === 4) {
      return [
        q(`Histogramos stulpelis prasideda ties ${c} ir baigiasi ties ${c + n}. Koks jo plotis?`, n,
          'Atimk kairiąją ribą iš dešiniosios.', `${c + n} − ${c}`),
        q(`Intervalo ilgis 2, dažnis ${b}. Koks dažnio tankis?`, b / 2,
          'Dažnį padalyk iš intervalo ilgio.', `${b} : 2`),
        q(`Histogramos stulpelio plotis 3, aukštis ${a}. Koks grupės dažnis?`, 3 * a,
          'Rask stačiakampio plotą.', `3 · ${a}`),
        q(`Intervalo ${interval(c, c + 5)} dažnis ${b}. Kokio aukščio stulpelį braižysi histogramoje?`, b / 5,
          'Aukštis lygus dažnio tankiui.', `${b} : (${c + 5} − ${c})`),
        q(`Dažnio tankis ${n}, o šios grupės dažnis ${a * n}. Koks intervalo ilgis?`, a,
          'Žinomą plotą padalyk iš stačiakampio aukščio.', `${a * n} : ${n}`),
        q(`Kuprinių masių histogramoje intervalo ${interval(i, i + .25)} tankis yra ${4 * a}. Kiek kuprinių pateko į šį intervalą?`, a,
          'Ketvirtį kilogramo daugink iš dažnio tankio.', `0,25 · ${4 * a}`),
        q(`Histograma turi du stulpelius. Jų pločiai 2 ir 5, abu aukščiai po ${n}. Koks imties dydis?`, 7 * n,
          'Reikia abiejų plotų sumos.', `2 · ${n} + 5 · ${n}`),
        q(`Pirmo stulpelio plotis 3, aukštis ${b}. Antro plotis 5, aukštis ${a}. Kiek pirmos grupės dažnis didesnis už antros grupės dažnį?`, 3 * b - 5 * a,
          'Atskirai apskaičiuok abu plotus ir palygink.', `3 · ${b} − 5 · ${a}`),
        q(`Dviejų stulpelių histogramoje matavimų skaičius yra ${10 + 3 * a}. Pirmo plotis 2 ir aukštis 5, antro plotis 3. Koks antro stulpelio aukštis?`, a,
          'Iš bendro ploto atimk pirmąjį plotą. Likutį dalyk iš antrojo pločio.', `(${10 + 3 * a} − 2 · 5) : 3`),
        q(`Pirmo intervalo ilgis 2, tankis ${n}. Antro ilgis 3, tankis ${a}. Abu sujungiame. Koks naujasis dažnio tankis?`, (2 * n + 3 * a) / 5,
          'Sudėk dažnius ir gautą sumą padalyk iš bendro ilgio.', `(2 · ${n} + 3 · ${a}) : (2 + 3)`),
      ];
    }
    if (lesson === 5) {
      const row = list(i, n, a, a + 1, b);
      const scores = list(a - 2, a + 1, a - 1, a + 1, a);
      return [
        q(`Koks imties ${row} plotis?`, b - i,
          'Iš didžiausios reikšmės atimk mažiausią.', `${b} − ${i}`),
        q(`Kokia šių pažymių moda? ${scores}.`, a + 1,
          'Kuris pažymys pasikartojo dažniausiai?', `Du kartus gautas tas pats pažymys. Moda`),
        q(`Kokia surikiuotos imties ${row} mediana?`, a,
          'Iš penkių reikšmių imk vidurinę.', 'Trečioji reikšmė'),
        q(`Per trejas rungtynes mano pelnytų taškų skaičiai buvo ${i}, ${n} ir ${a}. Koks mano taškų vidurkis?`, n,
          'Visų taškų sumą dalyk iš rungtynių skaičiaus.', `(${i} + ${n} + ${a}) : 3`),
        q(`Rask imties ${list(b, i, a + 1, n, c, a)} medianą.`, a + 0.5,
          'Surikiuok skaičius ir rask dviejų vidurinių reikšmių vidurkį.', `Viduryje lieka ${a} ir ${a + 1}. (${a} + ${a + 1}) : 2`),
        q(`Per savaitę kasdien vidutiniškai perskaičiau po ${c} puslapių. Kiek puslapių perskaičiau per visą savaitę?`, c * 7,
          'Vidurkį daugink iš dienų skaičiaus.', `7 · ${c}`),
        q(`Tris kartus gavau pažymį ${a}, du kartus – ${a + 1}. Koks penkių pažymių vidurkis?`, a + .4,
          'Kiekvieną pažymį padaugink iš jo dažnio.', `(3 · ${a} + 2 · ${a + 1}) : 5`),
        q(`Keturių skaičių vidurkis yra ${a}. Trys iš jų yra ${list(n, a, a + 1)}. Koks ketvirtasis skaičius?`, a + 1,
          'Rask visų keturių sumą ir atimk tris žinomus skaičius.', `4 · ${a} − ${n} − ${a} − ${a + 1}`),
        q(`Per pirmus 3 žaidimus vidutiniškai surinkau po ${b} taškų, per kitus 2 – po ${c}. Koks visų 5 žaidimų vidurkis?`, (3 * b + 2 * c) / 5,
          'Pirmiausia apskaičiuok bendrą taškų sumą.', `(3 · ${b} + 2 · ${c}) : 5`),
        q(`Keturių bėgimų laiko vidurkis buvo ${c} sekundžių. Ilgiausias laikas – ${c + 3} s. Koks likusių trijų bėgimų vidurkis sekundėmis?`, c - 1,
          'Atkurk keturių laikų sumą. Atimk ilgiausią laiką ir dalyk iš 3.', `(4 · ${c} − ${c + 3}) : 3`),
      ];
    }
    if (lesson === 6) {
      const row = list(i, n, n + 1, a, a + 2, b);
      const even = list(i, i + 1, a, a, a + 1, b, b + 2, c + 6);
      return [
        q(`Koks antrasis kvartilis, jei mediana yra ${b}?`, b,
          'Tai du tos pačios charakteristikos pavadinimai.', 'Q₂'),
        q(`Rask imties ${row} pirmąjį kvartilį.`, n,
          'Apatinėje pusėje yra trys skaičiai. Imk vidurinį.', `Apatinė pusė – ${list(i, n, n + 1)}. Q₁`),
        q(`Rask imties ${row} trečiąjį kvartilį.`, a + 2,
          'Pažvelk į paskutinius tris skaičius.', `Viršutinė pusė – ${list(a, a + 2, b)}. Q₃`),
        q(`Q₁ = ${n}, Q₃ = ${c + i}. Koks kvartilinis plotis?`, c + i - n,
          'Iš trečiojo kvartilio atimk pirmąjį.', `${c + i} − ${n}`),
        q(`Rask imties ${even} pirmąjį kvartilį.`, (i + 1 + a) / 2,
          'Paimk pirmų keturių skaičių medianą.', `(${i + 1} + ${a}) : 2`),
        q(`Rask imties ${even} trečiąjį kvartilį.`, b + 1,
          'Viršutinės pusės viduryje lieka šeštasis ir septintasis skaičiai.', `(${b} + ${b + 2}) : 2`),
        q(`Imtis yra ${list(i, n, a, a + 1, b, b + 1, c + 6)}. Nepriskirk medianos nė vienai pusei. Koks kvartilinis plotis?`, b + 1 - n,
          'Kiekvienoje pusėje liks po tris skaičius.', `Iš šeštosios reikšmės atimk antrąją. ${b + 1} − ${n}`),
        q(`Q₁ = ${c}, Q₃ = ${c + n}. Kokia apatinė išskirčių riba?`, c - 1.5 * n,
          'Iš pirmojo kvartilio atimk 1,5 kvartilinio pločio.', `${c} − 1,5 · (${c + n} − ${c})`),
        q(`Q₁ = ${a}, Q₃ = ${b}. Kokia viršutinė išskirčių riba?`, b + 1.5 * (b - a),
          'Prie trečiojo kvartilio pridėk 1,5 kvartilinio pločio.', `${b} + 1,5 · (${b} − ${a})`),
        q(`Q₁ = ${a}, Q₃ = ${a + 4}. Koks mažiausias sveikasis skaičius būtų išskirtis virš viršutinės ribos?`, a + 11,
          'Skaičius ant ribos dar nėra išskirtis.', `Riba yra ${a + 4} + 1,5 · 4 = ${a + 10}. Kitas sveikasis skaičius yra ${a + 10} + 1`),
      ];
    }
    if (lesson === 7) {
      const low = h - b, high = h + a + 4, med = h + n;
      const chart = `Ūgių diagramoje „ūsų“ galai ties ${low} ir ${high} cm, stačiakampio kraštai ties ${h} ir ${h + a} cm, vidinė linija ties ${med} cm. `;
      return [
        q(chart + 'Koks mažiausias ūgis centimetrais?', low,
          'Rask kairiojo „ūso“ galą.', 'Mažiausias ūgis'),
        q(`Žaidimo trukmės diagramoje stačiakampio kraštai žymi ${n} ir ${b} min. Vidinė linija yra ties ${a} min. Kokia mediana minutėmis?`, a,
          'Žiūrėk į liniją stačiakampio viduje.', 'Mediana yra antrasis kvartilis. Q₂'),
        q(`Bėgimo laikų diagramoje stačiakampis tęsiasi nuo ${c} iki ${c + 4} s. Jo vidinė linija yra ties ${c + 1} s. Koks pirmasis kvartilis sekundėmis?`, c,
          'Jį rodo stačiakampio kairysis kraštas.', 'Q₁'),
        q(`Pažymių diagramos „ūsų“ galai yra ties ${i} ir 10. Stačiakampio kraštai žymi ${n} ir ${a}. Koks trečiasis kvartilis?`, a,
          'Jį rodo stačiakampio dešinysis kraštas.', 'Q₃'),
        q(`Žingsnių skaičiaus diagramoje kairysis „ūsas“ baigiasi ties ${i * 1000}, o dešinysis – ties ${b * 1000}. Koks imties plotis žingsniais?`, (b - i) * 1000,
          'Skaičiuok atstumą nuo vieno „ūso“ galo iki kito.', `${b * 1000} − ${i * 1000}`),
        q(chart + 'Koks kvartilinis plotis centimetrais?', a,
          'Rask atstumą tarp stačiakampio kraštų.', `${h + a} − ${h}`),
        q(`Šuolių į tolį diagramos stačiakampis tęsiasi nuo ${h + 100} iki ${h + 160} cm. Trumpiausias šuolis yra ${low + 100} cm. Kiek centimetrų atitinka kairysis „ūsas“?`, b,
          'Nuo pirmojo kvartilio atimk mažiausią ūgį.', `${h + 100} − ${low + 100}`),
        q(chart + 'Kiek centimetrų kairysis „ūsas“ ilgesnis už dešinįjį?', b - 4,
          'Rask abiejų „ūsų“ ilgius ir juos palygink.', `(${h} − ${low}) − (${high} − ${h + a})`),
        q(`Pirmos komandos laikų stačiakampis tęsiasi nuo ${n} iki ${b} s. Antros – nuo ${a} iki ${a + 4} s. Kiek sekundžių pirmos komandos kvartilinis plotis didesnis?`, b - n - 4,
          'Reikia abiejų stačiakampių pločių skirtumo.', `(${b} − ${n}) − (${a + 4} − ${a})`),
        q(chart + 'Kiek centimetrų mažiausias ūgis yra žemiau apatinės išskirčių ribos?', b - 1.5 * a,
          'Iš pirmojo kvartilio atimk 1,5 kvartilinio pločio. Gautą ribą palygink su mažiausiu ūgiu.', `${h} − 1,5 · ${a} − ${low}`),
      ];
    }
    return [];
  });
}
