// Five variants of each of ten skills per lesson. The bank samples by index % 10.
const triples = [[3,4,5], [5,12,13], [8,15,17], [7,24,25], [9,40,41]];
const fmt = (n: number) => String(n).replace('.', ',');
const q = (expression: string, value: number, hint: string, solution: string) =>
  ({expression, answer: fmt(value), hint, solution});

export default function planeQuestions(lesson: number) {
  return triples.flatMap(([a,b,c], i) => {
    const n = i + 1;
    const x = 3*n, y = 4*n, z = 5*n;
    const [u,v,w] = triples[(i+2)%5];
    const hyp = `√(${a}² + ${b}²) = √${c*c} = ${c}`;
    const leg = `√(${w}² − ${u}²) = √${v*v} = ${v}`;
    const square = `${a}² + ${b}² = ${c*c}`;
    const test = `${square} = ${c}²`;
    const area = a*b/2;

    if (lesson === 1) return [
      q(`Statinių ilgių kvadratų suma yra ${z*z} cm². Koks įžambinės ilgis centimetrais?`, z,
        'Ši suma lygi įžambinės ilgio kvadratui.', `√${z*z} = ${z} cm.`),
      q(`Stačiojo trikampio statiniai yra ${a} cm ir ${b} cm. Kiek centimetrų ilgio yra įžambinė?`, c,
        'Sudėk statinių ilgių kvadratus ir ištrauk šaknį.', `c = ${hyp} cm.`),
      q(`Įžambinė yra ${w} m, vienas statinis ${u} m. Koks kito statinio ilgis metrais?`, v,
        'Iš įžambinės ilgio kvadrato atimk žinomo statinio ilgio kvadratą.', `b = ${leg} m.`),
      q(`∠ABC = 90°, AC = ${2*c} cm, BC = ${2*b} cm. Koks AB ilgis centimetrais?`, 2*a,
        'Įžambinė yra prieš kampą B.', `AB = √(${2*c}² − ${2*b}²) = √${4*a*a} = ${2*a} cm.`),
      q(`Stačiakampio piešinio kraštinės yra ${x} cm ir ${y} cm. Koks jo įstrižainės ilgis centimetrais?`, z,
        'Įstrižainė padalija stačiakampį į du stačiuosius trikampius.', `d = √(${x}² + ${y}²) = ${z} cm.`),
      q(`Stačiojo trikampio įžambinė yra ${c} cm, trumpesnis statinis ${a} cm. Koks jo perimetras centimetrais?`, a+b+c,
        'Pirma rask ilgesnį statinį.', `√(${c}² − ${a}²) = ${b}. P = ${a} + ${b} + ${c} = ${a+b+c} cm.`),
      q(`Lygiašonio trikampio pagrindas yra ${2*u} cm, o aukštinė į pagrindą ${v} cm. Koks vienos šoninės kraštinės ilgis centimetrais?`, w,
        'Pagrindo pusė ir aukštinė sudaro statųjį kampą.', `Pusė pagrindo yra ${u} cm. Šoninė kraštinė yra √(${u}² + ${v}²) = ${w} cm.`),
      q(`Rombo įstrižainės yra ${2*x} cm ir ${2*y} cm. Koks jo perimetras centimetrais?`, 4*z,
        'Rombo įstrižainės statmenos ir dalija viena kitą pusiau.', `Kraštinė yra √(${x}² + ${y}²) = ${z} cm. P = 4 · ${z} = ${4*z} cm.`),
      q(`Stačiakampio perimetras ${2*(a+b)} cm. Ilgis ${b-a} cm didesnis už plotį. Rask įstrižainės ilgį centimetrais.`, c,
        'Ilgio ir pločio suma lygi pusei perimetro.', `Plotis yra (${a+b} − ${b-a}) / 2 = ${a} cm, ilgis ${b} cm. Įstrižainė yra ${hyp} cm.`),
      q(`Kilometro trasos dalis eina palei dvi stačiakampio parko kraštines, kurių ilgiai ${10*u} m ir ${10*v} m. Kiek metrų sutaupytum kirsdamas parką įstrižai?`, 10*(u+v-w),
        'Palygink kelią išilgai dviejų gretimų kraštinių su įstrižaine.', `Įstrižainė yra √(${10*u}² + ${10*v}²) = ${10*w} m. Skirtumas ${10*u} + ${10*v} − ${10*w} = ${10*(u+v-w)} m.`),
    ];

    if (lesson === 2) {
      const d = c + (i%2 ? 0 : 1);
      const e = w + (i%2 ? 1 : 0);
      const check = 'Jei trikampis statusis, įrašyk 1, jei ne – 0.';
      return [
        q(`Kraštinių ilgiai yra ${b}, ${c} ir ${a}. Kurio skaičiaus kvadratą lyginsi su kitų dviejų kvadratų suma?`, c,
          'Ieškok ilgiausios kraštinės.', `Ilgiausios kraštinės ilgis yra ${c}.`),
        q(`Trikampio kraštinių ilgiai yra ${a}, ${d} ir ${b}. ${check}`, d===c?1:0,
          'Palygink dviejų trumpesnių kraštinių ilgių kvadratų sumą su ilgiausios ilgio kvadratu.', `${square}, o ${d}² = ${d*d}. ${d===c?'Lygybė galioja.':'Lygybė negalioja.'}`),
        q(`AB = ${e} cm, BC = ${v} cm, CA = ${u} cm. ${check}`, e===w?1:0,
          'Ar AB² = BC² + CA²?', `${v}² + ${u}² = ${w*w}, o ${e}² = ${e*e}. ${e===w?'Kampas C statusis.':'Kampas C nėra statusis.'}`),
        q(`Koks trečias skaičius, didesnis už ${y}, kartu su ${x} ir ${y} sudaro Pitagoro skaičių trejetą?`, z,
          'Trečiojo skaičiaus kvadratas turi būti dviejų duotųjų kvadratų suma.', `√(${x}² + ${y}²) = ${z}.`),
        q(`Koks skaičius turi būti vietoj k, kad ${2*u}, k ir ${2*w} sudarytų Pitagoro skaičių trejetą, kurio didžiausias skaičius ${2*w}?`, 2*v,
          'Nežinomas skaičius atitinka statinį.', `k = √(${2*w}² − ${2*u}²) = ${2*v}.`),
        q(`Trikampio kraštinės ${a} cm, ${b} cm ir ${c} cm. Kiek laipsnių turi didžiausias kampas?`, 90,
          'Prieš ilgiausią kraštinę yra didžiausias kampas. Patikrink jo statumą.', `${test}, tad didžiausias kampas lygus 90°.`),
        q(`Trikampio kraštinių ilgiai yra ${fmt(x/2)}, ${fmt(y/2)} ir ${fmt(z/2)} cm. Kiek kvadratinių centimetrų sudaro jo plotą?`, x*y/8,
          'Patikrink, ar trikampis statusis. Gali padvigubinti ilgius, bet plotui naudok tikruosius ilgius.', `${x}² + ${y}² = ${z}², todėl ir pradinis trikampis statusis. S = ${fmt(x/2)} · ${fmt(y/2)} / 2 = ${fmt(x*y/8)} cm².`),
        q(`Trikampio kraštinės yra ${c} cm, ${b} cm ir ${a} cm. Rask jo plotą kvadratiniais centimetrais.`, area,
          'Ar dvi trumpesnės kraštinės statmenos?', `${test}. Tai statusis trikampis, todėl S = ${a} · ${b} / 2 = ${area} cm².`),
        q(`Trikampio perimetras ${u+v+w} cm, dvi jo kraštinės yra ${v} cm ir ${w} cm. Koks jo plotas kvadratiniais centimetrais?`, u*v/2,
          'Rask trečiąją kraštinę ir pritaikyk atvirkštinę Pitagoro teoremą.', `Trečia kraštinė yra ${u+v+w} − ${v} − ${w} = ${u} cm. ${u}² + ${v}² = ${w}². S = ${u} · ${v} / 2 = ${u*v/2} cm².`),
        q(`Trikampio kraštinių ilgiai yra ${y} cm, ${z} cm ir ${x} cm. Koks aukštinės į ilgiausią kraštinę ilgis centimetrais?`, x*y/z,
          'Patikrink, ar trikampis statusis. Jo plotą išreikšk dviem būdais.', `${x}² + ${y}² = ${z}², todėl ${x} · ${y} / 2 = ${z} · h / 2. Taigi h = ${x} · ${y} / ${z} = ${fmt(x*y/z)} cm.`),
      ];
    }

    if (lesson === 3) {
      const px = n+1, py = 2*n+3;
      return [
        q(`Skaičių tiesėje pažymėti A(${n}) ir B(${py}). Koks atstumas AB?`, py-n,
          'Iš didesnės koordinatės atimk mažesnę.', `AB = ${py} − ${n} = ${py-n}.`),
        q(`Skaičių tiesėje M(−${px}) ir N(${y}). Rask MN.`, px+y,
          'Kiek yra nuo M iki nulio ir nuo nulio iki N?', `MN = |${y} − (−${px})| = ${px+y}.`),
        q(`Koks atstumas tarp A(−${py}; ${n}) ir B(−${n}; ${n})?`, py-n,
          'Abiejų taškų antrosios koordinatės vienodos.', `AB = |−${n} − (−${py})| = ${py-n}.`),
        q(`P(${x}; −${b}), R(${x}; ${a}). Koks PR ilgis?`, a+b,
          'Abscisės vienodos. Rask ordinačių skirtumo modulį.', `PR = |${a} − (−${b})| = ${a+b}.`),
        q(`Koks atstumas nuo taško K(−${x}; ${y}) iki koordinačių pradžios?`, z,
          'Koordinačių pradžios taškas yra O(0; 0).', `OK = √((−${x})² + ${y}²) = ${z}.`),
        q(`Rask atstumą tarp A(${n}; ${px}) ir B(${n+a}; ${px+b}).`, c,
          'Apskaičiuok horizontalaus ir vertikalaus poslinkių ilgius.', `Poslinkių ilgiai yra ${a} ir ${b}. AB = ${hyp}.`),
        q(`M(−${n}; ${v-n}), N(${u-n}; −${n}). Koks atstumas MN?`, w,
          'Skliaustuose užrašyk neigiamas koordinates, kurias atimi.', `Skirtumai yra ${u} ir −${v}. MN = √(${u}² + (−${v})²) = ${w}.`),
        q(`Taškai A(−${a}; 0), B(0; ${b}) ir C(0; 0) sudaro trikampį. Koks jo perimetras?`, a+b+c,
          'Dvi kraštinės yra ant koordinačių ašių. Trečią rask pagal Pitagoro teoremą.', `AC = ${a}, BC = ${b}, AB = ${hyp}. P = ${a+b+c}.`),
        q(`Taškai P(0; ${n}) ir R(${x}; k) yra nutolę per ${z} vienetų. Rask k, jei R yra aukščiau už P.`, y+n,
          'Pirma apskaičiuok vertikalųjį atstumą, tada pridėk P ordinatę.', `k − ${n} = √(${z}² − ${x}²) = ${y}. Vadinasi, k = ${y+n}.`),
        q(`Žemėlapyje pažymėti taškai A(−${u}; 0) ir B(0; ${v}). Vienas koordinačių vienetas atitinka ${10*n} m. Koks tiesus atstumas metrais?`, w*10*n,
          'Pirma rask atstumą koordinačių vienetais.', `AB = √(${u}² + ${v}²) = ${w}. Tikrasis atstumas ${w} · ${10*n} = ${w*10*n} m.`),
      ];
    }

    if (lesson === 4) {
      const h = 2*n+5, k = 2*n+3;
      return [
        q(`Stačiojo trikampio įžambinė yra ${2*h} cm. Koks statinio prieš 30° kampą ilgis centimetrais?`, h,
          'Šis statinis perpus trumpesnis už įžambinę.', `${2*h} / 2 = ${h} cm.`),
        q(`Prieš 30° kampą esančio stačiojo trikampio statinio ilgis ${a} m. Koks įžambinės ilgis metrais?`, 2*a,
          'Įžambinė dvigubai ilgesnė už trumpesnį statinį.', `2 · ${a} = ${2*a} m.`),
        q(`∠C = 90°, ∠A = 30°, AB = ${2*b} cm. Koks BC ilgis centimetrais?`, b,
          'BC yra prieš kampą A. Įžambinė yra AB.', `BC = ${2*b} / 2 = ${b} cm.`),
        q(`Stačiojo trikampio įžambinė yra ${k} cm. Kampas prie ilgesnio statinio ir įžambinės yra 30°. Rask trumpesnio statinio ilgį centimetrais.`, k/2,
          'Pusę gali užrašyti dešimtaine trupmena.', `${k} / 2 = ${fmt(k/2)} cm.`),
        q(`Įžambinė lygi ${2*c} cm, vienas statinis ${c} cm. Kiek laipsnių turi kampas prieš šį statinį?`, 30,
          'Palygink statinio ir įžambinės ilgius.', `${c} / ${2*c} = 1/2. Prieš šį statinį esantis kampas lygus 30°.`),
        q(`∠K = 90°, ∠M = 60°, KM = ${v} cm. Koks trikampio KMN kraštinės MN ilgis centimetrais?`, 2*v,
          'Iš 90° atimk duotą smailųjį kampą. Kuri kraštinė yra prieš likusį kampą?', `∠N = 30°, todėl MN = 2 · KM = ${2*v} cm.`),
        q(`Tiesus ${2*u} m lynas sudaro su horizontu 30° kampą. Koks aukščio skirtumas tarp lyno galų metrais?`, u,
          'Aukščio skirtumas yra vertikalaus statinio ilgis.', `Lynas yra įžambinė. Aukščio skirtumas ${2*u} / 2 = ${u} m.`),
        q(`Stačiojo trikampio vieno smailiojo kampo priekampis lygus 120°. Įžambinė yra ${2*w} cm. Rask trumpesnio statinio ilgį centimetrais.`, w,
          'Priekampio ir vidaus kampo suma yra 180°.', `Vidaus kampas yra 60°, kitas smailusis kampas 30°. Trumpesnis statinis ${2*w} / 2 = ${w} cm.`),
        q(`Stačiojo trikampio su 30° kampu įžambinės ir trumpesnio statinio ilgių suma lygi ${3*h} cm. Koks įžambinės ilgis centimetrais?`, 2*h,
          'Trumpesnį statinį pažymėk x, o įžambinę 2x.', `3x = ${3*h}, todėl x = ${h}. Įžambinės ilgis 2 · ${h} = ${2*h} cm.`),
        q(`Stačiojo trikampio vienas kampas yra 60°, įžambinė ${2*k} cm. Kam lygus ilgesnio statinio ilgio kvadratas kvadratiniais centimetrais?`, 3*k*k,
          'Rask statinį prieš 30° kampą ir pritaikyk Pitagoro teoremą.', `Trumpesnio statinio ilgis ${k} cm. Ilgesnio statinio ilgio kvadratas ${2*k}² − ${k}² = ${3*k*k} cm².`),
      ];
    }

    if (lesson === 5) {
      const alpha = 30+8*n, beta = 90-alpha/2;
      return [
        q(`Lygiakraščio trikampio kraštinė yra ${a} cm. Koks jo perimetras centimetrais?`, 3*a,
          'Visos trys kraštinės lygios.', `P = 3 · ${a} = ${3*a} cm.`),
        q(`Lygiašonio trikampio kampas prie pagrindo yra ${alpha}°. Kiek laipsnių turi kitas kampas prie pagrindo?`, alpha,
          'Palygink kraštines prieš šiuos kampus.', `Prieš lygias kraštines esantys kampai lygūs. Kitas kampas taip pat ${alpha}°.`),
        q(`Trikampyje ABC kraštinės AB ir BC lygios. ∠B = ${alpha}°. Kiek laipsnių turi kampas A?`, beta,
          'Likusią kampų sumą dalyk pusiau.', `∠A = (180° − ${alpha}°) / 2 = ${beta}°.`),
        q(`Lygiašonio trikampio kampas prie pagrindo ${beta}°. Kiek laipsnių turi kampas prieš pagrindą?`, alpha,
          'Iš 180° atimk abu vienodus kampus.', `180° − 2 · ${beta}° = ${alpha}°.`),
        q(`Lygiašonio trikampio perimetras ${2*b+a} cm, pagrindas ${a} cm. Koks šoninės kraštinės ilgis centimetrais?`, b,
          'Atimk pagrindą. Liks dviejų lygių kraštinių ilgių suma.', `(${2*b+a} − ${a}) / 2 = ${b} cm.`),
        q(`AB = BC. Pusiaukampinė BD kerta pagrindą AC taške D. Jei AD = ${n} cm, o AB = ${z} cm, koks ABC perimetras centimetrais?`, 2*(z+n),
          'BD kartu yra pusiaukraštinė.', `AC = 2 · ${n} = ${2*n} cm. P = ${2*n} + 2 · ${z} = ${2*(z+n)} cm.`),
        q(`Lygiašonio trikampio kampo prie pagrindo priekampis yra ${180-alpha}°. Kiek laipsnių turi kampas tarp šoninių kraštinių?`, 180-2*alpha,
          'Rask vieną vidaus kampą prie pagrindo. Kitas jam lygus.', `180° − ${180-alpha}° = ${alpha}°. Kampas tarp šoninių kraštinių yra 180° − 2 · ${alpha}° = ${180-2*alpha}°.`),
        q(`Lygiašonio trikampio pagrindas ${2*a} cm, šoninė kraštinė ${c} cm. Koks aukštinės į pagrindą ilgis centimetrais?`, b,
          'Pusė pagrindo yra statinis, šoninė kraštinė – įžambinė.', `h = √(${c}² − ${a}²) = ${b} cm.`),
        q(`Lygiašonio trikampio šoninės kraštinės yra po ${w} cm, o pagrindas ${2*u} cm. Rask plotą kvadratiniais centimetrais.`, u*v,
          'Apskaičiuok aukštinę pagal Pitagoro teoremą.', `h = ${leg} cm. S = ${2*u} · ${v} / 2 = ${u*v} cm².`),
        q(`Lygiakraščio trikampio perimetras ${6*n} cm. Apskaičiuok jo aukštinės ilgio kvadratą kvadratiniais centimetrais.`, 3*n*n,
          'Iš perimetro rask kraštinę. Aukštinė dalija ją pusiau.', `Kraštinė yra ${2*n} cm, jos pusė ${n} cm. h² = ${2*n}² − ${n}² = ${3*n*n} cm².`),
      ];
    }


    if (lesson === 6) {
      const p = a+b+c, l = n+4, m = n+6, r = n+8;
      return [
        q(`Trikampio kraštinė yra ${2*l} cm. Koks jai lygiagrečios vidurio linijos ilgis centimetrais?`, l,
          'Vidurio linija perpus trumpesnė už jai lygiagrečią kraštinę.', `${2*l} / 2 = ${l} cm.`),
        q(`Trikampio vidurio linija yra ${u} cm. Koks jai lygiagrečios kraštinės ilgis centimetrais?`, 2*u,
          'Dvigubink vidurio linijos ilgį.', `2 · ${u} = ${2*u} cm.`),
        q(`M ir N yra trikampio ABC kraštinių AB ir AC vidurio taškai. BC = ${2*n+9} cm. Koks MN ilgis centimetrais?`, n+4.5,
          'Kuri kraštinė lygiagreti su MN?', `MN = BC / 2 = ${2*n+9} / 2 = ${fmt(n+4.5)} cm.`),
        q(`Trikampio ABC kraštinės AB ir BC lygios po ${2*m} cm, AC = ${2*l} cm. Koks trumpiausios vidurio linijos ilgis centimetrais?`, l,
          'Trumpiausia vidurio linija lygiagreti trumpiausiai kraštinei.', `Trumpiausia kraštinė AC, tad trumpiausia vidurio linija yra ${2*l} / 2 = ${l} cm.`),
        q(`Trikampio kraštinių ilgiai yra ${a}, ${b} ir ${c} cm. Kokia visų trijų vidurio linijų ilgių suma centimetrais?`, p/2,
          'Visų vidurio linijų ilgių suma lygi pusei perimetro.', `(${a} + ${b} + ${c}) / 2 = ${p/2} cm.`),
        q(`Trikampio vidurio linijų ilgiai yra ${l}, ${m} ir ${r} cm. Koks pradinio trikampio perimetras centimetrais?`, 2*(l+m+r),
          'Visos trys pradinio trikampio kraštinės dvigubai ilgesnės už atitinkamas vidurio linijas.', `P = 2 · (${l} + ${m} + ${r}) = ${2*(l+m+r)} cm.`),
        q(`Trikampio ABC perimetras ${2*(l+m+r)} cm, AB = ${2*l} cm, AC = ${2*m} cm. Koks vidurio linijos, lygiagrečios su BC, ilgis centimetrais?`, r,
          'Iš perimetro atimk dviejų žinomų kraštinių ilgius.', `BC = ${2*(l+m+r)} − ${2*l} − ${2*m} = ${2*r} cm. Vidurio linijos ilgis ${2*r} / 2 = ${r} cm.`),
        q(`Trikampio plotas ${4*v} cm². Koks trikampio, gauto sujungus visų trijų kraštinių vidurius, plotas kvadratiniais centimetrais?`, v,
          'Vidurio linijos padalija trikampį į keturis lygius trikampius.', `S = ${4*v} / 4 = ${v} cm².`),
        q(`Stačiojo trikampio statiniai yra ${2*x} cm ir ${2*y} cm. Rask vidurio linijos, lygiagrečios įžambinei, ilgį centimetrais.`, z,
          'Pirma apskaičiuok įžambinės ilgį, tada jį dalyk pusiau.', `Įžambinė yra √(${2*x}² + ${2*y}²) = ${2*z} cm. Vidurio linijos ilgis ${2*z} / 2 = ${z} cm.`),
        q(`Trikampio plotas ${4*m} cm². Vidurio linija atkirpo mažąjį trikampį. Koks likusios trapecijos plotas kvadratiniais centimetrais?`, 3*m,
          'Nubrėžk kitas dvi vidurio linijas. Kiek iš keturių vienodų dalių liko trapecijoje?', `Mažojo trikampio plotas ${4*m} / 4 = ${m} cm². Trapecijos plotas ${4*m} − ${m} = ${3*m} cm².`),
      ];
    }

    if (lesson === 7) {
      const p = n+3, r = 3*n+7, m = 2*n+5;
      const side = n+5;
      return [
        q(`Trapecijos pagrindų ilgių suma ${2*r} cm. Koks vidurio linijos ilgis centimetrais?`, r,
          'Pagrindų ilgių sumą dalyk iš 2.', `${2*r} / 2 = ${r} cm.`),
        q(`Trapecijos pagrindai yra ${p} cm ir ${r} cm. Rask vidurio linijos ilgį centimetrais.`, m,
          'Sudėk abiejų pagrindų ilgius, tada dalyk iš 2.', `(${p} + ${r}) / 2 = ${m} cm.`),
        q(`Trapecijos vidurio linija yra ${a} cm. Kokia pagrindų ilgių suma centimetrais?`, 2*a,
          'Pagrindų ilgių suma dvigubai didesnė už vidurio linijos ilgį.', `2 · ${a} = ${2*a} cm.`),
        q(`Trapecijos ABCD pagrindai AD ir BC yra ${r+1} cm ir ${p} cm. Koks vidurio linijos ilgis centimetrais?`, m+0.5,
          'Vidurio linijos ilgis gali būti trupmeninis.', `(${r+1} + ${p}) / 2 = ${fmt(m+0.5)} cm.`),
        q(`Trapecijos trumpesnis pagrindas yra ${p} cm, o vidurio linija ${m} cm. Koks ilgesnio pagrindo ilgis centimetrais?`, r,
          'Dvigubink vidurio linijos ilgį ir atimk duotą pagrindą.', `2 · ${m} − ${p} = ${r} cm.`),
        q(`Trapecijos vidurio linija yra ${2*m} cm, ilgesnis pagrindas ${2*r} cm. Koks trumpesnio pagrindo ilgis centimetrais?`, 2*p,
          'Abu pagrindai kartu yra dvigubai ilgesni už vidurio liniją.', `2 · ${2*m} − ${2*r} = ${2*p} cm.`),
        q(`Trapecijos pagrindų ilgiai skiriasi ${r-p} cm, vidurio linija yra ${m} cm. Koks trumpesnio pagrindo ilgis centimetrais?`, p,
          'Nuo vidurkio iki trumpesnio pagrindo ilgio yra pusė skirtumo.', `${m} − ${r-p} / 2 = ${p} cm.`),
        q(`Trapecijos vienas pagrindas tris kartus ilgesnis už kitą. Vidurio linija lygi ${2*side} cm. Koks ilgesnio pagrindo ilgis centimetrais?`, 3*side,
          'Pagrindus pažymėk x ir 3x. Jų vidurkis lygus 2x.', `2x = ${2*side}, todėl x = ${side}. Ilgesnis pagrindas yra 3 · ${side} = ${3*side} cm.`),
        q(`Lygiašonės trapecijos perimetras ${2*(m+side)} cm, šoninės kraštinės po ${side} cm. Koks vidurio linijos ilgis centimetrais?`, m,
          'Iš perimetro atimk abi šonines kraštines.', `Pagrindų ilgių suma ${2*(m+side)} − 2 · ${side} = ${2*m} cm. Vidurio linijos ilgis ${2*m} / 2 = ${m} cm.`),
        q(`Lygiašonės trapecijos smailusis kampas yra 60°, šoninė kraštinė ${2*p} cm, trumpesnis pagrindas ${m} cm. Rask vidurio linijos ilgį centimetrais.`, m+p,
          'Nuleisk abi aukštines į ilgesnį pagrindą. Kiekviename krašte gausi statųjį trikampį su 30° kampu.', `Kiekvienas kraštinis ruožas yra ${2*p} / 2 = ${p} cm. Ilgesnis pagrindas yra ${m} + 2 · ${p} = ${m+2*p} cm. Vidurio linijos ilgis (${m} + ${m+2*p}) / 2 = ${m+p} cm.`),
      ];
    }
    return [];
  });
}

