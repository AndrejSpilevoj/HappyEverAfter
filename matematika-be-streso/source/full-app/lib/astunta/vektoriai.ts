// Each round supplies one variant of each of ten increasingly involved skills.
const fmt = (n: number) => String(n).replace('.', ',').replace('-', '−');
const q = (expression: string, value: number, hint: string, solution: string) =>
  ({expression, answer: fmt(value), hint, solution: solution + ' = ' + fmt(value) + '.'});

export default function vectorQuestions(lesson: number) {
  return [2,3,4,5,6].flatMap(k => {
    const n = k + 3, m = n + k, d = k - 1;
    switch (lesson) {
      case 1: return [
        q(`Skaičių tiesėje A(${k}), B(${m}). Kokia vektoriaus A → B pradžios koordinatė?`, k, 'Pradžią žymi pirmoji raidė.', `Pradžios taškas yra A, jo koordinatė x`),
        q(`A(−${n}), B(${k}). Kokia vektoriaus B → A pabaigos koordinatė?`, -n, 'Kur rodo smaigalys?', 'Rodyklė veda į A. Jo koordinatė x'),
        q(`Rodyklė tęsiasi per ${2*k} langelius į dešinę. Vieno langelio kraštinė yra 0,5 cm. Koks vektoriaus ilgis centimetrais?`, k, 'Langelių skaičių padaugink iš vieno langelio pločio.', `${2*k} · 0,5`),
        q(`A(−${m}), B(−${d}). Koks vektoriaus A → B ilgis?`, m-d, 'Iš didesnės koordinatės atimk mažesnę.', `−${d} − (−${m})`),
        q(`A(−${k}), B(${n}). Kokio ilgio vektorius B → A?`, m, 'Suskaičiuok atstumus iki nulio abiejose jo pusėse.', `${n} + ${k}`),
        q(`Pradžia ties ${n}, kryptis į kairę, ilgis ${m}. Kokia pabaigos koordinatė?`, -k, 'Judant į kairę koordinatė mažėja.', `${n} − ${m}`),
        q(`Rodyklės galas ties ${d}. Ji rodo į dešinę, jos ilgis ${2*k}. Kokia pradžios koordinatė?`, d-2*k, 'Nuo galo grįžk į kairę.', `${d} − ${2*k}`),
        q(`Vektoriaus pradžia ties −${k}, ilgis ${m}. Kuri iš dviejų galimų pabaigos koordinačių didesnė?`, n, 'Pasirink kryptį į dešinę.', `−${k} + ${m}`),
        q(`Pažymėti ${n} skirtingi taškai. Kiek nulinių vektorių brėžinių gausi, jei kiekvieną tašką po vieną kartą pasirinksi ir pradžia, ir pabaiga?`, n, 'Kiekviename taške gali pažymėti vieną nulinį vektorių.', `Taškų skaičius`),
        q(`Iš ${n} skirtingų taškų renkiesi rodyklės pradžią ir kitą tašką jos pabaigai. Kiek yra tokių pasirinkimų, jei svarbi tvarka?`, n*(n-1), 'Kiekvienai pradžiai lieka vienu pasirinkimu mažiau.', `${n} · ${n-1}`),
      ];
      case 2: return [
        q(`Vektorius a⃗ yra ${n} cm ilgio. Jei b⃗ = a⃗, kiek centimetrų yra |b⃗|?`, n, 'Lygių vektorių ilgiai lygūs.', '|b⃗| = |a⃗|'),
        q(`Rodyklė veda ${m} langelius į viršų. Kiek langelių žemyn reikės priešingai rodyklei?`, m, 'Priešingasis vektorius yra tokio pat ilgio.', 'Ilgis langeliais'),
        q(`Du vektoriai rodo į rytus. Vienas yra ${m} m, kitas ${d} m ilgio. Kiek metrų trūksta antrajam, kad abu būtų lygūs?`, m-d, 'Palygink ilgius.', `${m} − ${d}`),
        q(`Vektorius A → B veda iš ${k} į ${m}. Jam lygus vektorius prasideda ties 0. Kur jis baigiasi?`, n, 'Pakartok tą patį poslinkį nuo nulio.', `0 + (${m} − ${k})`),
        q(`Pirmas vektorius rodo ${n} vienetus į kairę. Jam lygus vektorius prasideda ties −${k}. Kokia jo pabaigos koordinatė?`, -m, 'Išsaugok kryptį ir ilgį.', `−${k} − ${n}`),
        q(`Vektorius a⃗ veda ${m} vienetus į dešinę. Nuo taško ${k} atidėjai −a⃗. Kokia pabaigos koordinatė?`, -n, 'Pakeisk kryptį į kairę.', `${k} − ${m}`),
        q(`Stačiakampio ABCD kraštinė AB lygi ${2*n} cm. Koks iš D į C nubrėžto vektoriaus ilgis centimetrais?`, 2*n, 'Stačiakampio priešingos kraštinės lygios.', 'DC = AB'),
        q(`Iš −${k} į ${n} veda vektorius a⃗. Jam lygus vektorius baigiasi ties ${d}. Kokia jo pradžios koordinatė?`, d-m, 'Pirmiausia rask poslinkį į dešinę.', `${d} − (${n} + ${k})`),
        q(`Vektorius a⃗ veda iš ${n} į −${k}. Vektorius −a⃗ prasideda ties ${n}. Kur jis baigiasi?`, n+m, 'Priešingas vektorius čia veda į dešinę.', `${n} + (${n} + ${k})`),
        q(`Dviejų priešingųjų vektorių ilgių suma yra ${4*m} cm. Koks vieno vektoriaus ilgis centimetrais?`, 2*m, 'Abiejų rodyklių ilgiai lygūs.', `${4*m} : 2`),
      ];
      case 3: return [
        q(`Du vienakrypčiai vektoriai yra ${k} cm ir ${n} cm ilgio. Koks jų sumos ilgis centimetrais?`, m, 'Rodyklės veda į tą pačią pusę.', `${k} + ${n}`),
        q(`Koks ${m} cm ilgio vektoriaus ir nulinio vektoriaus sumos ilgis centimetrais?`, m, 'Nulinis vektorius vietos nekeičia.', `${m} + 0`),
        q(`Eini ${m} m į šiaurę ir ${k} m į pietus. Kiek metrų nutolai nuo pradžios?`, n, 'Poslinkiai nukreipti priešpriešiais.', `${m} − ${k}`),
        q(`Nuo nulio pajudi ${k} vienetus į dešinę, paskui ${m} į kairę. Kokia galutinė koordinatė?`, -n, 'Į kairę einamą atstumą atimk.', `${k} − ${m}`),
        q(`A(−${k}), B(0), C(${2*k}). Koks sumos (A → B) + (B → C) ilgis?`, 3*k, 'Suma veda tiesiai iš A į C.', `${2*k} − (−${k})`),
        q(`Nuo −${m} pajudėjai ${k} vienetus į dešinę, paskui dar ${2*n} į dešinę. Kokia galutinė koordinatė?`, n, 'Prie pradžios pridėk abu poslinkius.', `−${m} + ${k} + ${2*n}`),
        q(`Nuėjai ${m} m į rytus, ${n} m į šiaurę ir ${m} m į vakarus. Kiek metrų esi nuo pradžios?`, n, 'Rytų ir vakarų poslinkiai vienas kitą panaikina.', `${n} + 0`),
        q(`Dvi rodyklės veda į kairę. Sumos ilgis ${3*m}, pirmos ilgis ${n}. Koks antros ilgis?`, 3*m-n, 'Vienakrypčių vektorių ilgiai sudedami.', `${3*m} − ${n}`),
        q(`Pirmas poslinkis yra ${k} m į vakarus. Po antrojo esi ${2*n} m į rytus nuo pradžios. Kiek metrų ėjai antrą kartą tiesiai į rytus?`, k+2*n, 'Pirmiausia turi sugrįžti į pradžią.', `${k} + ${2*n}`),
        q(`Robotas nuvažiavo ${m} m į priekį, atsitraukė ${k} m ir pavažiavo pirmyn ${n} m. Kiek metrų turi atsitraukti, kad grįžtų į pradinę vietą?`, 2*n, 'Sudėk poslinkius atsižvelgdamas į kryptį.', `${m} − ${k} + ${n}`),
      ];
      case 4: return [
        q(`Abu vektoriai rodo į rytus. Jų ilgiai ${m} m ir ${k} m. Koks pirmojo ir antrojo vektorių skirtumo ilgis metrais?`, n, 'Palygink jų galus, kai pradžia bendra.', `${m} − ${k}`),
        q(`Koks skirtumo a⃗ − 0⃗ ilgis centimetrais, kai |a⃗| = ${m} cm?`, m, 'Nulinis vektorius poslinkio nekeičia.', `${m} − 0`),
        q(`a⃗ veda ${n} langelius į dešinę. Iš nulio atidėk 0⃗ − a⃗. Kokia pabaigos koordinatė?`, -n, 'Iš nulio atėmę vektorių gauname jam priešingą.', `0 − ${n}`),
        q(`a⃗ veda ${k} m į rytus, b⃗ veda ${m} m į vakarus. Kiek metrų yra |a⃗ − b⃗|?`, k+m, 'Atimdamas pakeisk antrojo kryptį ir sudėk.', `${k} + ${m}`),
        q(`A(0), B(${k}), C(${m}). Koks skirtumo (A → B) − (A → C) ilgis?`, n, 'Skirtumas veda iš C į B.', `${m} − ${k}`),
        q(`Vektoriai prasideda ties 0. Pirmas baigiasi ties −${k}, antras ties ${n}. Kur baigsis iš nulio atidėtas pirmo ir antro vektorių skirtumas?`, -m, 'Iš pirmosios koordinatės atimk antrąją.', `−${k} − ${n}`),
        q(`Taške 0 prasideda a⃗ ir b⃗. Jų galai ties −${k} ir −${2*n}. Kur baigsis nuo 0 nubrėžtas a⃗ − b⃗?`, 2*n-k, 'Atimti neigiamą skaičių reiškia pridėti jam priešingą.', `−${k} − (−${2*n})`),
        q(`|a⃗| = ${n} cm. Koks a⃗ − (−a⃗) ilgis centimetrais?`, 2*n, 'Atėmęs priešingą vektorių pridėsi patį vektorių.', `2 · ${n}`),
        q(`a⃗ − b⃗ veda ${d} m į šiaurę, o b⃗ – ${m} m į šiaurę. Kiek metrų yra |a⃗|?`, d+m, 'Prie skirtumo pridėk b⃗.', `${d} + ${m}`),
        q(`a⃗ veda ${k} vienetus į kairę, o a⃗ − b⃗ veda ${m} į dešinę. Kur baigiasi b⃗, jei prasideda ties nuliu?`, -k-m, 'Atimk skirtumą iš pirmo vektoriaus.', `−${k} − ${m}`),
      ];
      case 5: return [
        q(`|a⃗| = ${k} cm. Kiek centimetrų yra |3a⃗|?`, 3*k, 'Sujunk tris vienodo ilgio rodykles.', `3 · ${k}`),
        q(`|b⃗| = ${n} m. Kiek metrų yra |−2b⃗|?`, 2*n, 'Ilgiui svarbus daugiklio modulis.', `|−2| · ${n}`),
        q(`Rodyklės a⃗ ilgis ${2*m} langelių. Koks 0,5a⃗ ilgis langeliais?`, m, 'Paimk pusę ilgio.', `${2*m} : 2`),
        q(`|v⃗| = ${4*n} cm. Kiek centimetrų yra |−0,25v⃗|?`, n, '0,25 yra ketvirtadalis.', `${4*n} : 4`),
        q(`Vektorius v⃗ rodo į dešinę per ${d} vienetus. Kur baigsis nuo 0 atidėtas −4v⃗?`, -4*d, 'Kryptis apsiverčia, ilgis padidėja keturis kartus.', `−4 · ${d}`),
        q(`|5a⃗| = ${5*m} cm. Kiek centimetrų yra |a⃗|?`, m, 'Atlik atvirkštinį veiksmą.', `${5*m} : 5`),
        q(`Vektorius a⃗ veda 3 m į šiaurę, o b⃗ – ${3*k} m į pietus. Rask skaičių t, kai b⃗ = t · a⃗.`, -k, 'Krypčių skirtumas lemia daugiklio ženklą.', `−${3*k} : 3`),
        q(`Jei |a⃗| = ${n} m, koks 5a⃗ − 3a⃗ ilgis metrais?`, 2*n, 'Prieš skaičiuodamas ilgį atimk koeficientus.', `(5 − 3) · ${n}`),
        q(`Rodyklė a⃗ veda ${2*k} langelius į kairę. Kur baigsis vektorius −1,5a⃗, pradėtas ties ${d}?`, d+3*k, 'Pakeisk kryptį į dešinę ir pridėk pusantro ilgio.', `${d} + 1,5 · ${2*k}`),
        q(`Duota b⃗ = −2a⃗ ir |a⃗| = ${m} cm. Kiek centimetrų yra |3a⃗ − b⃗|?`, 5*m, 'Vietoje b⃗ įrašyk −2a⃗.', `(3 + 2) · ${m}`),
      ];
      default: throw new RangeError('Nežinoma vektorių pamoka');
    }
  });
}
