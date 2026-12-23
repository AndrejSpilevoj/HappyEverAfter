// Each row contains ten skills in teaching order. Slot i is sampled from
// positions i, i+10, ... so a new round varies the numbers and the answers.
function q(expression: string, value: string | number, hint: string, solution: string) {
  const answer = String(value).replace('-', '−').replace('.', ',');
  return { expression, answer, hint, solution };
}
function yes(expression: string, condition: boolean, hint: string, explanation: string) {
  const answer = condition ? 'taip' : 'ne';
  return q(expression + ' Įrašyk „taip“ arba „ne“.', answer, hint, explanation + ` Atsakymas – ${answer}.`);
}
type Row = (i: number, n: number, a: number, b: number, r: number) => ReturnType<typeof q>[];
// For each variant use small coefficients and a non-square radicand r.
const bank = (row: Row) => () => [0,1,2,3,4].flatMap(i =>
  row(i, i + 2, [2,3,4,2,3][i], [3,2,2,4,4][i], [2,3,5,6,7][i]));
const fmt = (n: number) => String(n).replace('-', '−').replace('.', ',');

const irrationals = bank((i,n,_a,_b,r) => {
  const square = n*n, next = (n+1)**2, test = i%2 ? square : square+1;
  const [base,rad] = [[2,10],[3,30],[1,5],[2,18],[4,70]][i];
  const [root,approx] = [['√2','1,414'],['√3','1,732'],['√5','2,236'],['√6','2,449'],['√15','3,873']][i];
  const rounded = ['1,4','1,7','2,2','2,4','3,9'][i];
  const other = i%2 ? square+2 : square-1;
  const near = i%2 ? next-1 : square+1;
  const approxRoot = ['2,24','3,87','4,12','5,92','6,08'][i];
  return [
    yes(`Ar √${test} yra iracionalusis skaičius?`, test !== square,
      'Patikrink, ar po šaknimi yra sveikojo skaičiaus kvadratas.',
      test === square ? `√${square} = ${n}. Sveikieji skaičiai yra racionalieji.` :
      `${square} < ${test} < ${next}. Pošaknis yra sveikasis skaičius, tačiau nėra sveikojo skaičiaus kvadratas.`),
    q(`Kuri šaknis iracionali? 1) √${i%2 ? r : square}, 2) √${i%2 ? square : r}. Įrašyk numerį.`, i%2 ? 1 : 2,
      'Pabandyk ištraukti abi šaknis.', `√${square} = ${n}. Skaičius ${r} nėra sveikojo skaičiaus kvadratas. Tinka √${r}, taigi ${i%2 ? 1 : 2} variantas.`),
    q(`□ < √${square+2} < ${n+1}. Įrašyk gretimą sveikąjį skaičių.`, n,
      'Kuris kvadratas yra vos mažesnis už pošaknį?', `${n}² = ${square}, o ${n+1}² = ${next}. Taigi ${n} < √${square+2} < ${n+1}.`),
    q(`${n} < √${next-1} < □. Įrašyk gretimą sveikąjį skaičių.`, n+1,
      'Rask kitą didesnį kvadratą.', `${square} < ${next-1} < ${next}. Ištraukus šaknis gauname ${n} < √${next-1} < ${n+1}.`),
    yes(`Ar √${other} yra didesnis už ${n}?`, other > square,
      'Palygink pošaknį su duoto skaičiaus kvadratu.', `${n}² = ${square}. Kadangi ${other} ${other>square?'>':'<'} ${square}, tai √${other} ${other>square?'>':'<'} ${n}.`),
    q(`Žinoma, kad ${root} ≈ ${approx}. Suapvalink iki dešimtųjų.`, rounded,
      'Pažiūrėk į antrą skaitmenį po kablelio.', `Šimtųjų skaitmuo yra ${approx[3]}. ${Number(approx[3])>=5?'Jis ne mažesnis už 5, todėl dešimtųjų skaitmenį didink vienetu.':'Jis mažesnis už 5, todėl dešimtųjų skaitmens nekeisk.'} Gauname ${rounded}.`),
    q(`Kuriam sveikajam skaičiui artimiausia √${near}? Žinome, kad √${near} ≈ ${approxRoot}.`, n+i%2,
      'Pažiūrėk į dešimtųjų skaitmenį.', `Trupmeninė dalis ${i%2?'didesnė':'mažesnė'} už 0,5, todėl artimiausias sveikasis skaičius yra ${n+i%2}.`),
    q(`□ < −√${square+3} < −${n}. Įrašyk gretimą sveikąjį skaičių.`, -n-1,
      'Pirma rask teigiamos šaknies ribas.', `${square} < ${square+3} < ${next}, todėl ${n} < √${square+3} < ${n+1}. Pakeitus ženklus tvarka apsiverčia. Gauni −${n+1} < −√${square+3} < −${n}.`),
    q(`${base} < ∛${rad} < □. Įrašyk gretimą sveikąjį skaičių.`, base+1,
      'Ieškok dviejų gretimų skaičių kubų.', `${base}³ = ${base**3}, o ${base+1}³ = ${(base+1)**3}. Tarp jų yra ${rad}, tad viršutinė riba lygi ${base+1}.`),
    q(`Kortelėse užrašyta √${square}, √${square+1}, √${next}, √${i%2 ? next-1 : 1}. Kiek šių skaičių yra iracionaliųjų?`, i%2 ? 2 : 1,
      'Pirmiausia surask visas šaknis, kurių reikšmės sveikosios.',
      `√${square} = ${n} ir √${next} = ${n+1}. ${i%2 ? `Skaičiai ${square+1} ir ${next-1} yra tarp gretimų kvadratų, tad iracionaliųjų šaknų yra 2.` : `Dar √1 = 1. Tik ${square+1} yra tarp gretimų kvadratų, tad iracionaliųjų skaičių yra tik 1.`}`),
  ];
});

const compare = (left: string, right: string, diff: number, reason: string, hint: string) => {
  const sign = diff < 0 ? '<' : diff > 0 ? '>' : '=';
  return q(`${left} □ ${right}. Įrašyk ženklą <, > arba =.`, sign, hint, `${reason} Todėl ${left} ${sign} ${right}.`);
};
const comparisons = bank((i,n,a,b,r) => {
  const m = [4,2,4,7,5][i], p = [4,12,16,24,40][i], s = [8,25,30,63,125][i];
  const d = [2,3,3,4,5][i], left = [5,8,7,9,10][i], right = [7,5,7,10,8][i];
  const roots = 'Palygink pošaknius. Didesnio skaičiaus šaknis didesnė.';
  const least = [['−√3','√2','−√2'],['√3','−√4','−√3'],['−√5','√4','−√6'],['−√7','−√6','√6'],['√7','−√8','−√7']][i];
  const letter = 'ABCAB'[i];
  return [
    compare(`√${n}`,`√${m}`,n-m, `Palygink pošaknius. ${n} ${n<m?'<':n>m?'>':'='} ${m}.`, roots),
    compare(`√${p}`,String(n),p-n*n, `Skaičių ${n} užrašome kaip √${n*n}. Palyginame ${p} ir ${n*n}.`, 'Pakelk dešinįjį skaičių kvadratu.'),
    compare(`∛${left}`,`∛${right}`,left-right, `Kubinę šaknį traukiant tvarka nesikeičia. ${left} ${left<right?'<':left>right?'>':'='} ${right}.`,roots),
    yes(`Ar ∛${s} yra didesnis už ${d}?`,s>d**3,'Pakelk duotą skaičių kubu.', `${d}³ = ${d**3}. Pošaknis ${s} ${s>d**3?'didesnis už':s<d**3?'mažesnis už':'lygus skaičiui'} ${d**3}.`),
    compare(`−√${left}`,`−√${right}`,right-left,'Abu skaičiai neigiami. Didesnis tas, kurio atstumas nuo nulio mažesnis.', 'Pirma palygink šaknis be minuso.'),
    compare(`∛(−${n})`,`−∛${m}`,m-n, `Minusą galima įkelti po kubinės šaknies ženklu. Palygink −${n} ir −${m}.`,'Užrašyk abi kubines šaknis su neigiamais pošakniais.'),
    compare(`√(${n}/${n+a})`,`√(${n}/${n+b})`,b-a, `Skaitikliai vienodi. Kuo didesnis vardiklis, tuo mažesnė trupmena. Palygink ${n+a} ir ${n+b}.`,'Palygink trupmenas po šaknimis.'),
    q(`Kuris skaičius mažiausias? A = ${least[0]}, B = ${least[1]}, C = ${least[2]}. Įrašyk raidę.`,letter,'Iš dviejų neigiamų skaičių mažesnis tas, kuris toliau nuo nulio.',`Iš neigiamų skaičių toliausiai nuo nulio yra ${least['ABC'.indexOf(letter)]}, todėl tinka ${letter}.`),
    yes(`Ar skirtumas √${r+1} − √${m} yra teigiamas?`, r+1>m, 'Kada atėmus antrą skaičių iš pirmo lieka teigiamas rezultatas?',`Skirtumas teigiamas tik tada, kai pirma šaknis didesnė. Čia ${r+1} ${r+1>m?'>':r+1<m?'<':'='} ${m}.`),
    q(`Kokia didžiausia sveikoji x reikšmė tenkina √x < ${n}?`, n*n-1,'Abu skaičiai neneigiami. Pakelk juos kvadratu.',`Reikia, kad x būtų mažesnis už ${n}² = ${n*n}. Pati riba netinka. Didžiausias tinkamas sveikasis skaičius yra ${n*n} − 1 = ${n*n-1}.`),
  ];
});

const fractions = bank((i,n,a,b,r) => {
  const d = n+1, denominator = d*d;
  const [u,v] = [[1,2],[1,3],[2,3],[3,4],[2,5]][i];
  const p = r*a*a, t = [2,3,2,3,2][i], cube = r*t**3;
  const [x,y] = [[2,3],[3,4],[2,5],[3,5],[4,5]][i];
  return [
    q(`√(1/${n*n}) = 1/□`,n,'Pradėk nuo vardiklio. Kokio skaičiaus kvadratas ten parašytas?',`√1 = 1, o √${n*n} = ${n}. Gauni 1/${n}, tad trūksta ${n}.`),
    q(`√(${n*n}/${denominator}) = □/${d}`,n,'Skaitiklio ir vardiklio šaknis trauk atskirai.',`√${n*n} = ${n}, o √${denominator} = ${d}. Trupmena lygi ${n}/${d}.`),
    q(`√(${r}/${a*a}) = √${r} / □`, a,'Skaitiklyje šaknis jau užrašyta. Ištrauk vardiklio šaknį.',`√(${r}/${a*a}) = √${r} / √${a*a}. Kadangi ${a}² = ${a*a}, vardiklis lygus ${a}.`),
    q(`√(${x*x}/${y*y}) = □. Atsakymą gali įrašyti kaip trupmeną su / ženklu.`,`${x}/${y}`,'Ištrauk abi kvadratines šaknis.',`√${x*x} = ${x}, o √${y*y} = ${y}. Vadinasi, gauni ${x}/${y}.`),
    q(`√${p} / √${r} = □`,a,'Padalyk pošaknius, tada trauk šaknį.',`Abi šaknys kvadratinės, todėl √(${p} / ${r}) = √${a*a} = ${a}.`),
    q(`∛(${u**3}/${v**3}) = □. Trupmeną rašyk naudodamas / ženklą.`,`${u}/${v}`,'Ieškok dviejų mažų skaičių kubų.',`${u}³ = ${u**3}, o ${v}³ = ${v**3}. Taigi šaknis lygi ${u}/${v}.`),
    q(`∛(−${x**3}/${y**3}) = □. Trupmeną rašyk naudodamas / ženklą.`,`−${x}/${y}`,'Iš neigiamo skaičiaus ištraukta kubinė šaknis yra neigiama.',`(−${x})³ = −${x**3}, o ${y}³ = ${y**3}. Gauni −${x}/${y}.`),
    q(`∛${r} / ∛${cube} = 1/□`,t,'Sujunk šaknis ir suprastink trupmeną po šaknimi.',`${r}/${cube} = 1/${t**3}. Kadangi ${t}³ = ${t**3}, gauni 1/${t}. Vardiklis yra ${t}.`),
    q(`√(□/${denominator}) = ${a}/${d}. Kokio skaičiaus trūksta?`,a*a,'Pakelk abi lygybės puses kvadratu.',`Trupmeną kelk kvadratu. Vardiklis ${d}² = ${denominator}, o trūkstamas skaitiklis ${a}² = ${a*a}.`),
    q(`Mažojo kvadrato plotas ${r} cm², didžiojo – ${r*b*b} cm². Kiek kartų didžiojo kvadrato kraštinė ilgesnė?`,b,'Kvadrato kraštinė lygi jo ploto kvadratinei šakniai.',`Padalyk kraštinių ilgius. √${r*b*b} / √${r} = √(${r*b*b} / ${r}) = √${b*b} = ${b}.`),
  ];
});

const factors = bank((i,_n,a,b,r) => {
  const t = [2,3,2,3,2][i], s = 5-t;
  const p = a*a*r, d = b*b*r;
  const [u,v] = [[3,2],[4,3],[4,2],[5,2],[5,3]][i];
  const rootHint = 'Ieškok skaičiaus, kurį pakėlęs kvadratu gausi pirmąjį daugiklį.';
  return [
    q(`√(${a*a} · ${r}) = □√${r}`,a,rootHint,`Ištrauk pirmojo daugiklio šaknį. √${a*a} = ${a}, todėl gauni ${a}√${r}.`),
    q(`${b}√${r} = √□`,d,'Daugiklį prieš šaknį pakelk kvadratu.',`Po šaknimi turėsime ${b}² · ${r} = ${b*b} · ${r} = ${d}.`),
    q(`√${p} = □√${r}`,a,`Padalyk ${p} iš ${r}. Kokį kvadratą gavai?`,`${p} = ${a*a} · ${r}. Kadangi √${a*a} = ${a}, tai √${p} = ${a}√${r}.`),
    q(`−${a}√${r} = −√□`,p,'Palik minusą prieš šaknį. Įkelk tik teigiamą daugiklį.',`${a}² · ${r} = ${p}. Vadinasi, gauni −√${p}. Įrašyk ${p}.`),
    q(`−√${d} = □√${r}`, -b,'Pagalvok, koks kvadratas liks padalijus pošaknį iš skaičiaus dešinėje.',`−√${d} = −√(${b*b} · ${r}) = −${b}√${r}. Minusas išlieka, tad įrašyk −${b}.`),
    q(`∛(${s**3} · ${r}) = □∛${r}`,s,'Kubinei šakniai ieškok skaičiaus kubo.',`Kadangi ${s}³ = ${s**3}, gauni ∛${s**3} · ∛${r} = ${s}∛${r}.`),
    q(`${t}∛${r} = ∛□`,t**3*r,'Prieš įkeldamas daugiklį po kubinės šaknies ženklu, pakelk jį kubu.',`${t}³ = ${t**3}. Naujasis pošaknis yra ${t**3} · ${r} = ${t**3*r}.`),
    q(`∛(−${t**3*r}) = □∛${r}`,-t,'Neigiamą pošaknį išskaidyk taip, kad vienas daugiklis būtų neigiamas kubas.',`−${t**3*r} = −${t**3} · ${r}. Kadangi (−${t})³ = −${t**3}, tai prieš šaknį iškeliame −${t}.`),
    q(`Kuris užrašas lygus √${i%2?p:d}? 1) ${a}√${r}, 2) ${b}√${r}. Įrašyk numerį.`,
      i%2?1:2,'Įkelk į pošaknį abu siūlomus daugiklius.',`${a}² · ${r} = ${p}, o ${b}² · ${r} = ${d}. Taigi tinka ${i%2?1:2} variantas.`),
    q(`√(${u*u} · ${r}) / ${v} = □ · √${r}. Trupmeną rašyk naudodamas / ženklą.`,`${u}/${v}`,
      'Iškelk daugiklį iš skaitiklio šaknies. Vardiklio nekeisk.',`√${u*u} = ${u}, todėl skaitiklis yra ${u}√${r}. Padalijus iš ${v}, prieš šaknį lieka ${u}/${v}.`),
  ];
});

const numericExpressions = bank((i,n,a,b,r) => {
  const p = a*a*r, s = b*b*r, d = [2,3,2,3,2][i], cube = r*d**3;
  const reduced = `${p} = ${a*a} · ${r}, todėl √${p} = ${a}√${r}.`;
  return [
    q(`√${n*n} + √${(n+1)**2} = □`,2*n+1,'Pirmiausia ištrauk abi šaknis.',`√${n*n} = ${n}, o √${(n+1)**2} = ${n+1}. Suma lygi ${n} + ${n+1} = ${2*n+1}.`),
    q(`${n} · √${a*a} − ${b} = □`,n*a-b,'Pirma šaknis, paskui daugyba, galiausiai atimtis.',`√${a*a} = ${a}. Apskaičiuok ${n} · ${a} − ${b} = ${n*a} − ${b} = ${n*a-b}.`),
    q(`∛${a**3} + √${b*b} = □`,a+b,'Pirmoji šaknis kubinė, o antroji kvadratinė.',`Kadangi ${a}³ = ${a**3} ir ${b}² = ${b*b}, suma yra ${a} + ${b} = ${a+b}.`),
    q(`(√${n*n} + ${a}) · √${b*b} = □`,(n+a)*b,'Pirmiausia apskaičiuok reiškinį skliaustuose.',`Skliaustuose gauni ${n} + ${a} = ${n+a}. Dabar daugink iš √${b*b} = ${b}. Gauni ${n+a} · ${b} = ${(n+a)*b}.`),
    q(`√${p} + ${b}√${r} = □√${r}`,a+b,'Iš pirmosios šaknies iškelk daugiklį.',`${reduced} Dabar sudėk daugiklius. ${a} + ${b} = ${a+b}.`),
    q(`${a}√${r} − √${s} = □√${r}`,a-b,`Išskaidyk ${s} į kvadrato ir ${r} sandaugą.`,`√${s} = √${b*b} · √${r} = ${b}√${r}. Prieš šaknį lieka ${a} − ${b} = ${fmt(a-b)}.`),
    q(`${a}√${r} · √${r} + ${n} = □`,a*r+n,'Dviejų vienodų kvadratinių šaknų sandauga lygi pošakniui.',`√${r} · √${r} = ${r}. Lieka ${a} · ${r} + ${n} = ${a*r} + ${n} = ${a*r+n}.`),
    q(`∛${cube} − ∛${r} = □∛${r}`,d-1,'Prieš antrąją šaknį yra numanomas daugiklis 1.',`${cube} = ${d**3} · ${r}, todėl ∛${cube} = ${d}∛${r}. Atimk daugiklius. ${d} − 1 = ${d-1}.`),
    q(`(√${p} + ${n}√${r}) / √${r} = □`,a+n,'Suvienodink šaknis skaitiklyje ir sutrauk panašius narius.',`${reduced} Skaitiklis lygus (${a} + ${n})√${r} = ${a+n}√${r}. Padalijus iš √${r} lieka ${a+n}.`),
    q(`${b}(√${p} − √${r}) = □√${r}`,b*(a-1),'Pirma iškelk daugiklį ir atlik atimtį skliaustuose.',`${reduced} Skliaustuose prieš √${r} lieka ${a} − 1 = ${a-1}. Padaugink iš ${b}. Gauni ${b} · ${a-1} = ${b*(a-1)}.`),
  ];
});

const letterExpressions = bank((_i,n,a,b,r) => {
  const d = n+2;
  return [
    q(`Kam lygi √x, kai x = ${d*d}?`, d,'Raidę pakeisk duotu skaičiumi.',`√x = √${d*d} = ${d}, nes ${d} · ${d} = ${d*d}.`),
    q(`Apskaičiuok ${n}√x, kai x = ${a*a}.`, n*a,'Pirma rask šaknies reikšmę.',`√${a*a} = ${a}. Gauname ${n} · ${a} = ${n*a}.`),
    q(`${n}√x + ${b}√x = □√x, kai x > 0.`, n+b,'Šaknys vienodos, todėl sudėk daugiklius.',`Prieš √x rašyk jų sumą. ${n} + ${b} = ${n+b}.`),
    q(`${a}∛y − ${b}∛y = □∛y, kai y > 0.`, a-b,'Atimk tik skaičius prieš vienodas kubines šaknis.',`Šaknis ∛y lieka ta pati. Daugiklių skirtumas ${a} − ${b} = ${fmt(a-b)}.`),
    q(`√(${d*d}x) = □√x, kai x > 0.`,d,'Ištrauk šaknį iš skaitinio daugiklio.',`√(${d*d}x) = √${d*d} · √x. Kadangi ${d}² = ${d*d}, daugiklis yra ${d}.`),
    q(`Apskaičiuok √x + ∛y, kai x = ${d*d} ir y = −${a**3}.`,d-a,'Kubinė šaknis iš neigiamo skaičiaus yra neigiama.',`√${d*d} = ${d}, o ∛(−${a**3}) = −${a}. Sudėję gauname ${d} − ${a} = ${d-a}.`),
    q(`${n}√x · ${b}√x = □x, kai x > 0.`,n*b,'Prisimink, kad √x · √x = x.',`Lieka sudauginti skaičius prieš šaknis. ${n} · ${b} = ${n*b}, taigi sandauga lygi ${n*b}x.`),
    q(`√(${d*d}x) − ${b}√x = □√x, kai x > 0.`,d-b,'Pirma iškelk daugiklį iš pirmosios šaknies.',`√(${d*d}x) = ${d}√x. Dabar atimk daugiklius. ${d} − ${b} = ${d-b}.`),
    q(`Dvi juostos yra po ${a}√x cm. Koks bendras ilgis centimetrais, kai x = ${n*n}?`,2*a*n,'Rask vienos juostos ilgį, tada jį padvigubink.',`√${n*n} = ${n}. Viena juosta yra ${a} · ${n} = ${a*n} cm ilgio. Abiejų ilgis 2 · ${a*n} = ${2*a*n} cm.`),
    q(`Apskaičiuok ${d}√x − ${b}√x + √y, kai x = ${a*a} ir y = ${r*r}.`,(d-b)*a+r,'Pirmus du narius sujunk, nes jų šaknys vienodos.',`${d} − ${b} = ${d-b}. Įrašę reikšmes gauname ${d-b} · √${a*a} + √${r*r} = ${d-b} · ${a} + ${r} = ${(d-b)*a+r}.`),
  ];
});


const list = (...values: number[]) => values.map(fmt).join('; ');
const sets = bank((i,n,a,b) => {
  const x = n + (i % 2 ? 1 : 2);
  const routes = list(n,n+2,n+4), repeat = [n,n+1,n,n+1,n+2].slice(0, i % 2 ? 4 : 5);
  const unique = [...new Set(repeat)];
  const end = n+a;
  const odds = Array.from({length: a},(_,k)=> 2*(k+n)+1);
  const multiples = Array.from({length:b},(_,j)=>(j+1)*n);
  return [
    yes(`A = {${routes}}. Ar ${x} ∈ A?`,x===n+2,'Ženklas ∈ reiškia „priklauso“. Patikrink sąrašą.',`Skaičius ${x} ${x===n+2?'priklauso aibei':'nepriklauso aibei'} {${routes}}.`),
    q(`Stotelėje stoja autobusai, kurių numeriai sudaro aibę {${routes}}. Koks didžiausias šios aibės elementas?`,n+4,'Palygink visus tris maršrutų numerius.',`${n} < ${n+2} < ${n+4}, todėl didžiausias numeris yra ${n+4}.`),
    q(`Kiek elementų sudaro skaičiaus ${repeat.join('')} skaitmenų aibę?`,unique.length,'Vienodą skaitmenį skaičiuok tik vieną kartą.',`Skaitmenų aibė yra {${list(...unique)}}. Skirtingų skaitmenų skaičius yra ${unique.length}.`),
    yes(`Ar aibė {${list(n,2*n,3*n)}${i%2 ? '' : '; …'}} yra baigtinė?${i%2 ? '' : ' Daugtaškis reiškia, kad kartotinius rašome be galo.'}`,Boolean(i%2),'Ar sąrašas turi paskutinį elementą?', i%2 ? `Yra tik trys elementai, paskutinis yra ${3*n}.` : `Prie kiekvieno kartotinio galime pridėti ${n}. Paskutinio elemento nėra.`),
    q(`Kiek sveikųjų skaičių yra tarp ${n} ir ${end}, neįskaitant galų?`,a-1,'Prie mažesniojo skaičiaus pridėk 1. Nuo šio skaičiaus pradėk sąrašą.',`Tinka ${list(...Array.from({length:a-1},(_,j)=>n+1+j))}. Taigi skaičių yra ${a-1}.`),
    q(`Koks didžiausias sveikasis skaičius priklauso intervalui [${n}; ${end}${i%2 ? ']' : ')'}?`,end-1+i%2,'Pažiūrėk, koks skliaustas yra dešinėje.',i%2 ? `Laužtinis skliaustas įtraukia ribą. Didžiausias skaičius yra ${end}.` : `Apvalusis skliaustas neįtraukia ribos. Paskutinis sveikasis skaičius yra ${end} − 1 = ${end-1}.`),
    q(`A = {${n}t + 1 | t = 1, 2, 3}. Koks didžiausias aibės A elementas?`,3*n+1,'Įrašyk kiekvieną t reikšmę į formulę.',`A = {${list(n+1,2*n+1,3*n+1)}}. Didžiausias elementas yra ${n} · 3 + 1 = ${3*n+1}.`),
    q(`B sudaro visi sveikieji skaičiai iš intervalo [−${n}; ${a}). Kiek elementų turi B?`, n+a,'Pradėk nuo neigiamos ribos ir nepamiršk nulio.',`Surašyk tinkamus skaičius. B = {${list(...Array.from({length:n+a},(_,j)=>j-n))}}. Iš viso ${n+a}.`),
    q(`Aibę C sudaro teigiami skaičiaus ${n} kartotiniai, mažesni už ${n*(b+1)}. Kiek elementų turi C?`, b,'Pradėk nuo paties skaičiaus. Kaskart pridėk tiek pat.',`C = {${list(...multiples)}}. Kitas kartotinis būtų pati riba ${n*(b+1)}. Ji netinka, todėl lieka ${b} elementai.`),
    q(`Aibę sudaro visi nelyginiai sveikieji skaičiai iš intervalo [${2*n}; ${2*end}). Kokia mažiausio ir didžiausio elemento suma?`, odds[0]+odds[a-1],'Atrink nelyginius skaičius. Sudėk tik pirmąjį ir paskutinį.',`Gauni aibę {${list(...odds)}}. Ieškoma suma yra ${odds[0]} + ${odds[a-1]} = ${odds[0]+odds[a-1]}.`),
  ];
});

const subsets = bank((i,n,a,b) => {
  const x = n+(i%2?3:2), y = n+(i%2?2:3), end = n+a;
  const items = list(n,n+1,n+2), even = [2*n,2*n+2,2*n+4].slice(0,i%2?2:3);
  const multiples = Array.from({length:b},(_,j)=>n*(j+1));
  const candidates = Array.from({length:n},(_,j)=>j+1);
  const selected = candidates.filter(v=>v%2===0);
  return [
    yes(`A = {${items}}. Ar {${x}} yra A poaibis?`,x===n+2,'Patikrink, ar vienintelis mažosios aibės elementas yra aibėje A.',`Skaičius ${x} ${x===n+2?'priklauso aibei A':'nepriklauso aibei A'}.`),
    q(`Kuris skaičius iš {${list(2*n,2*n+1)}} nepriklauso lyginių skaičių poaibiui?`,2*n+1,'Lyginis skaičius dalijasi iš 2 be liekanos.',`${2*n} = 2 · ${n}. Kitas skaičius yra nelyginis, tad įrašyk ${2*n+1}.`),
    yes(`Ar {${list(n,y)}} yra aibės {${items}} poaibis?`,y===n+2,'Mažosios aibės elementus tikrink po vieną.',`Skaičius ${n} yra abiejose aibėse. Skaičius ${y} ${y===n+2?'taip pat yra abiejose':'antrajai aibei nepriklauso'}.`),
    q(`Iš aibės {${list(2*n-1,...even,2*n+5)}} atrink lyginius skaičius. Kiek elementų turi gautas poaibis?`,even.length,'Pasilik tik tuos skaičius, kurie dalijasi iš 2.',`Gauni poaibį {${list(...even)}}. Jo elementų skaičius yra ${even.length}.`),
    yes(`Ar aibė {${list(n+1,n)}} yra aibės {${list(n,n+1+i%2)}} poaibis?`,i%2===0,'Ar svarbi elementų užrašymo tvarka?',i%2 ? `Pirmojoje aibėje yra ${n+1}, o antrojoje šio skaičiaus nėra.` : `Abi aibes sudaro ${n} ir ${n+1}. Visa aibė yra savo pačios poaibis.`),
    q(`Į išvyką užsirašė mokiniai, kurių numeriai ${items}. Komandai priklauso ${n} ir ${x}. Kiek komandos narių užsirašė į išvyką?`,x===n+2?2:1,'Surask tuos numerius, kurie yra abiejuose sąrašuose.',`Abiejuose sąrašuose randi ${x===n+2 ? n+' ir '+x : 'tik '+n}. Iš viso ${x===n+2?2:1}.`),
    yes(`Ar [${n}; ${end}] yra intervalo [${n-1}; ${end}${i%2 ? ']' : ')'} poaibis?`,Boolean(i%2),'Patikrink, ar į antrą intervalą patenka abu pirmojo intervalo galai.',i%2 ? `Antras intervalas prasideda anksčiau ir apima dešinę ribą ${end}.` : `Skaičius ${end} priklauso pirmajam intervalui, bet antrajam nepriklauso.`),
    q(`A = {${list(...multiples, n*b+1)}}. Kiek elementų sudaro skaičiaus ${n} kartotinių poaibį?`,b,'Atrink skaičius, kuriuos galima padalyti be liekanos.',`Tinka {${list(...multiples)}}. Paskutinis skaičius dalijant duoda liekaną 1. Atrinkta ${b}.`),
    q(`A = {${list(...candidates)}}. Kiek yra skirtingų vieno elemento poaibių?`,n,'Kiekvieną kartą pasirink po vieną elementą.',`Galimi poaibiai yra ${candidates.map(x=>'{'+x+'}').join(', ')}. Jų tiek, kiek A elementų, taigi ${n}.`),
    q(`A = {${list(...candidates)}}. Kiek skirtingų poaibių gali sudaryti vien iš lyginių skaičių? Įskaityk ir tuščiąją aibę.`,2**selected.length,'Atrink lyginius skaičius. Kiekvieną jų gali paimti arba palikti.',`Tinka {${list(...selected)}}. Kiekvienam elementui turi po du pasirinkimus. Pradedame nuo tuščiosios aibės ir kaskart dvigubiname. ${['1',...selected.map(()=>'2')].join(' · ')} = ${2**selected.length}.`),
  ];
});

const reals = bank((i,n,_a,_b,r) => {
  const choose = (term:string,answer:string,why:string) => q(`Kuriai mažiausiai aibei iš N, Z, Q, I, R priklauso ${term}? Įrašyk raidę.`,answer,
    'N žymi natūraliuosius, Z – sveikuosius, Q – racionaliuosius, I – iracionaliuosius, R – realiuosius skaičius.',why+` Įrašyk ${answer}.`);
  const x = i%2 ? -n : n, term = i%2 ? n*n : r;
  const step = i%2 ? n : n+1, cubeRoot = [2,3,4,5,1][i];
  const sign = i%2 ? '' : '−';
  const unit = i%2 ? '0,'+n : String(n);
  const number = i%2 ? '0,'+n : '0,('+n+')';
  const y = i%2 ? n*n+2 : n*n;
  const items = [`−${n}`,`${n}/${n+1}`,`√${y}`,`√${r}`];
  return [
    yes(`Ar ${fmt(x)} priklauso natūraliųjų skaičių aibei N?`,x>0,'Pagalvok, nuo ko pradedi skaičiuoti daiktus.',`Natūralieji skaičiai yra 1, 2, 3 ir taip toliau. Skaičius ${fmt(x)} yra ${x>0?'teigiamas':'neigiamas'} sveikasis skaičius.`),
    choose(`${sign}${n}`,i%2?'N':'Z',i%2?'Tai teigiamas sveikasis skaičius, kuriuo gali skaičiuoti daiktus.':'Neigiamas sveikasis skaičius priklauso Z, bet nepriklauso N.'),
    choose(`${i%2?'−'+n:'0,'+n}`,i%2?'Z':'Q',i%2?'Neigiami sveikieji skaičiai priklauso Z, bet nepriklauso N.':`0,${n} = ${n}/10. Tai dviejų sveikųjų skaičių dalmuo tarp 0 ir 1.`),
    yes(`Ar skaičius ${n}/${step} yra sveikasis?`,i%2===1,'Palygink skaitiklį ir vardiklį.',i%2 ? `${n}/${step} = 1. Tai sveikasis skaičius.` : `Trupmena ${n}/${n+1} didesnė už 0, bet mažesnė už 1. Tarp šių skaičių sveikųjų nėra.`),
    choose(`√${term}`,i%2 ? 'N' : 'I',i%2 ? `√${term} = ${n}. Tai natūralusis skaičius.` : `${term} nėra sveikojo skaičiaus kvadratas, todėl šaknis iracionali.`),
    q(`Duoti skaičiai −${n}; ${unit}; ${n+1}. Kiek iš jų priklauso sveikųjų skaičių aibei Z?`,i%2?2:3,'Patikrink, kurie neturi trupmeninės dalies.',i%2 ? `Skaičiai −${n} ir ${n+1} sveikieji, o 0,${n} yra tarp 0 ir 1. Tinka 2 skaičiai.` : `Nė vienas iš trijų skaičių neturi trupmeninės dalies. Tinka visi 3.`),
    yes(`Ar skaičiuje ${number} pažymėtas pasikartojantis periodas?`,i%2===0,'Skliaustuose žymimi skaitmenys, kurie kartojasi be galo.',i%2 ? `0,${n} yra baigtinė dešimtainė trupmena. Joje nėra pažymėto periodo.` : `Užrašas 0,(${n}) reiškia, kad skaitmuo ${n} po kablelio kartojasi be galo.`),
    choose(`∛(${sign}${cubeRoot**3})`,i%2?'N':'Z',`Kadangi (${sign}${cubeRoot})³ = ${sign}${cubeRoot**3}, šaknis lygi ${sign}${cubeRoot}. Tai ${i%2?'teigiamas':'neigiamas'} sveikasis skaičius.`),
    choose(`${sign}√${r} · √${r}`,i%2?'N':'Z',`Sudauginęs dvi vienodas kvadratines šaknis gauni pošaknį ${r}. Įvertink ir ženklą. Rezultatas yra ${sign}${r}.`),
    q(`Kiek iš šių skaičių yra racionalieji? ${items.join('; ')}.`,i%2?2:3,'Sveikuosius skaičius taip pat galima užrašyti trupmena.',`−${n} ir ${n}/${n+1} yra racionalieji. √${r} yra iracionalusis skaičius. ${i%2 ? '√'+y+' taip pat iracionalusis. Tinka 2.' : '√'+y+' = '+n+', taigi tinka 3.'}`),
  ];
});

const operations = bank((_i,n,a,b) => {
  const count = a;
  return [
    q(`${n} + 2 · ${a} = □`,n+2*a,'Pirmiausia atlik daugybą.',`2 · ${a} = ${2*a}. Pridėk ${n} ir gausi ${n+2*a}.`),
    q(`(${n} + 2) · ${a} = □`,(n+2)*a,'Pradėk nuo skliaustų.',`${n} + 2 = ${n+2}. Tada ${n+2} · ${a} = ${(n+2)*a}.`),
    q(`${n*6} : 3 · 2 = □`,n*4,'Dalyba ir daugyba vienodo pirmumo. Pradėk iš kairės.',`${6*n} : 3 = ${2*n}. Dabar ${2*n} · 2 = ${4*n}.`),
    q(`Kino bilietas kainuoja ${n+3} €, šokoladinis batonėlis – 2 €. Kiek eurų mokėsi už vieną bilietą ir ${count} batonėlius?`,n+3+2*count,'Pirma rask visų batonėlių kainą.',`Batonėliai kainuoja ${count} · 2 = ${2*count} €. Pridėk bilieto kainą. ${n+3} + ${2*count} = ${n+3+2*count} €.`),
    q(`${n}² − √${a*a} = □`,n*n-a,'Atskirai apskaičiuok laipsnį ir šaknį.',`${n}² = ${n*n}, o √${a*a} = ${a}. Atimk ${n*n} − ${a} = ${n*n-a}.`),
    q(`${b}² + ∛(−${a**3}) = □`,b*b-a,'Kubinė šaknis iš neigiamo skaičiaus yra neigiama.',`${b}² = ${b*b}, o ∛(−${a**3}) = −${a}. Sudėję gauname ${b*b} − ${a} = ${b*b-a}.`),
    q(`−${n}² + (−${b})² = □`,b*b-n*n,'Atkreipk dėmesį, kuris minusas yra skliaustuose.',`−${n}² = −${n*n}, bet (−${b})² = ${b*b}. Taigi −${n*n} + ${b*b} = ${fmt(b*b-n*n)}.`),
    q(`${a}⁻² · ${a*a*n} = □`,n,'Pakeisk laipsnį trupmena. Neigiamas rodiklis reiškia atvirkštinį skaičių.',`${a}⁻² = 1/${a*a}. Todėl skaičiuojame ${a*a*n} : ${a*a} = ${n}.`),
    q(`(√${n*n} + ∛${a**3}) · ${b} = □`,(n+a)*b,'Skliaustuose pirmiausia ištrauk šaknis.',`√${n*n} = ${n}, o ∛${a**3} = ${a}. Gauname (${n} + ${a}) · ${b} = ${n+a} · ${b} = ${(n+a)*b}.`),
    q(`Kai x = ${n*n}, apskaičiuok (√x + 1)² − x.`,2*n+1,'Vietoj x įrašyk tą patį skaičių abiejose vietose.',`√${n*n} = ${n}. Skliaustuose gauni ${n+1}. Lieka ${n+1}² − ${n*n} = ${(n+1)**2} − ${n*n} = ${2*n+1}.`),
  ];
});

export const basic8Questions: Record<string, () => ReturnType<typeof q>[]> = {
  'iracionalieji-skaiciai': irrationals,
  'saknu-palyginimas': comparisons,
  'saknis-is-trupmenos': fractions,
  'dauginamasis-ir-posaknis': factors,
  'skaitiniai-reiskiniai-su-saknimis': numericExpressions,
  'raidiniai-reiskiniai-su-saknimis': letterExpressions,
  'skaiciu-aibes': sets,
  'skaiciu-aibes-poaibis': subsets,
  'realieji-skaiciai': reals,
  'veiksmai-su-realiaisiais-skaiciais': operations,
};

