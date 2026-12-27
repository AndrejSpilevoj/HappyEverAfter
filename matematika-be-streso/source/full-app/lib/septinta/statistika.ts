import { choose, practice, type Round, type Examples } from './algebra-practice';
import { lt, task } from './lesson';

const surveys = [
  ['septintokų', 'septintokai', 'kelionės į mokyklą trukmę', 'Kiek minučių paprastai keliauji į mokyklą', 'Kuo dažniausiai keliauji į mokyklą'],
  ['krepšinio komandos narių', 'krepšinio komandos nariai', 'ūgį', 'Koks tavo ūgis centimetrais', 'Koks tavo batų dydis'],
  ['klasės mokinių', 'klasės mokiniai', 'miego trukmę', 'Kiek valandų miegojai praėjusią naktį', 'Kada vakar nuėjai miegoti'],
  ['choro narių', 'choro nariai', 'repeticijų skaičių', 'Kiek kartų šią savaitę repetavai', 'Kiek minučių trunka tavo repeticija'],
  ['aštuntokų', 'aštuntokai', 'perskaitytų knygų skaičių', 'Kiek knygų perskaitei šį mėnesį', 'Kokią knygą skaitei paskutinį kartą'],
];

function round1(n: number): Round {
  const [members,group,subject,question,other] = surveys[n-2];
  return [
    task(`Klasėje mokosi ${n+20} mokiniai. Tyrimas apima visą klasę. Koks populiacijos dydis?`,n+20,
      'Skaičiuok visus tiriamos grupės narius.','Populiaciją sudaro visi klasės mokiniai. Jų yra '),
    choose(n,`Tiriame visų ${members} ${subject}. Kas yra populiacija?`,`Visi ${group}`,'Tik atsakiusieji',
      'Apie ką norime sužinoti?',`Išvados skirtos visai grupei. Tai visi ${group}.`),
    choose(n+1,`Tiriame ${subject}. Kuris klausimas padės surinkti reikiamus duomenis?`,`„${question}?“`,`„${other}?“`,
      'Patikrink, ar atsakymas tiesiogiai nusako tiriamą savybę.',`Klausimas „${question}?“ tiesiogiai klausia apie ${subject}.`),
    task(`Būrelyje yra ${n+14} narių. Tyrimas apie visą būrelį, bet atsakė tik ${n+4}. Koks populiacijos dydis?`,n+14,
      'Skaičiuok visus, apie kuriuos atliekamas tyrimas.',`Atsakė ${n+4}, tačiau tiriami visi nariai. Jų yra `),
    task(`Tiriamos dvi septintos klasės. Vienoje mokosi ${n+20} mokiniai, kitoje – 20. Koks populiacijos dydis?`,n+40,
      'Įtrauk abi klases.',`Mokinių skaičius sudedame. ${n+20} + 20 = `),
    task(`Tiriame klasės mokinių pomėgius. Apklausoje dalyvavo 18 klasės mokinių, dar ${n} nedalyvavo. Koks populiacijos dydis?`,18+n,
      'Nedalyvavę mokiniai taip pat priklauso klasei.',`Įtraukiame ir nedalyvavusius. 18 + ${n} = `),
    task(`Tiriame visus trijų septintų klasių mokinius. Kiekvienoje klasėje yra po ${n+20} mokinius. Koks populiacijos dydis?`,3*(n+20),
      'Visos trys klasės vienodo dydžio.',`Sudedame trijų klasių mokinių skaičius. 3 · ${n+20} = `),
    task(`Tiriame tik bibliotekos lankytojus. Iš 100 mokinių bibliotekoje nesilankė ${5*n}. Kiek mokinių sudaro populiaciją?`,100-5*n,
      'Atskirk tuos, kurie nesilankė.',`Lankytojų skaičius yra 100 − ${5*n} = `),
    task(`Tyrimas skirtas tik septintokams. 7a klasėje jų ${n+20}, 7b – 22, o 8a klasėje mokosi 20 mokinių. Koks populiacijos dydis?`,n+42,
      'Kurios klasės patenka į tyrimą?',`8a klasė į tyrimą nepatenka. Sudedame tik 7a ir 7b mokinių skaičius. ${n+20} + 22 = `),
    task(`Tiriame septintokų miegą. Mokykloje yra ${200+10*n} mokinių, iš jų 180 mokosi kitose klasėse. Atsakė tik 10 septintokų. Koks populiacijos dydis?`,20+10*n,
      'Įtrauk visus septintokus, net jeigu atsakė tik dalis.',`Atimame kitų klasių mokinius. ${200+10*n} − 180 = `),
  ];
}

function round2(n: number, [sample]: Examples): Round {
  const random = 'Burtus trauk iš visos grupės. Kiekviena tokio pat dydžio grupelė turi turėti vienodą galimybę.';
  return [
    sample(n+8),
    choose(n,`Iš 20 mokinių reikia paprastąja atsitiktine atranka parinkti ${n} mokinius. Kaip tai padaryti?`,
      `Iš sumaišytų visų vardų ištraukti ${n} skirtingus vardus`,`Imti pirmus ${n} mokinius sąraše`,
      random,'Pirmų sąraše vieta jau nustatyta. Iš sumaišytų lapelių gali būti ištrauktas bet kuris derinys.'),
    task(`Klasėje mokosi ${n+20} mokiniai. Kiek lapelių reikia paruošti burtams, jei kiekvienam mokiniui skirtas vienas lapelis?`,n+20,
      'Visi turi turėti galimybę patekti į imtį.', 'Vienas lapelis kiekvienam mokiniui. Reikia tiek lapelių, kiek klasėje mokinių – '),
    choose(n+1,`Norime iš 30 mokinių atsitiktinai atrinkti ${n+1}. Ką daryti su jau ištrauktu numeriu, kad tas pats mokinys nepatektų į imtį dukart?`,
      'Atidėti į šalį','Grąžinti į dėžutę','Ar tą patį numerį bus galima ištraukti dar kartą?',
      'Atidėjus numerį į šalį, jo dar kartą ištraukti neįmanoma.'),
    task(`Iš 24 mokinių burtų keliu atrinkta ${n+2}. Kiek nepateko į imtį?`,22-n,
      'Atimk imties dydį iš populiacijos dydžio.',`Iš visų atimame atrinktus. 24 − ${n+2} = `),
    task(`Iš 30 komandos narių burtų keliu atrinkta dalis, o ${n+20} liko neatrinkti. Koks imties dydis?`,10-n,
      'Atskirk neatrinktus narius.',`Atrinkome 30 − ${n+20} = `),
    task(`Reikia sudaryti 10 mokinių imtį. Jau ištraukti ${n} skirtingi numeriai. Kiek dar numerių reikia ištraukti?`,10-n,
      'Vienam mokiniui tenka vienas numeris.',`Iki norimo imties dydžio trūksta 10 − ${n} = `),
    task(`Burtų keliu atrenkama pusė iš ${4*n} žmonių. Koks imties dydis?`,2*n,
      'Pusė – viena iš dviejų lygių dalių.',`Grupės dydį dalijame iš 2. ${4*n} : 2 = `),
    task(`Iš ${4*n} mokinių atsitiktinai parenkamas ketvirtadalis. Koks imties dydis?`,n,
      'Kiek lygių dalių sudaro visumą?',`Ketvirtadalis reiškia vieną iš keturių dalių. ${4*n} : 4 = `),
    task(`Iš 20 mokinių burtų keliu atrinkta ${n}. Kiek procentų visų mokinių sudaro imtis?`,5*n,
      'Vienas iš 20 mokinių sudaro 5 %.',`Vienas mokinys sudaro 100 : 20 = 5 %. Imtis sudaro ${n} · 5 = `),
  ];
}

function round3(n: number, [next]: Examples): Round {
  const ordinal = ['antras', 'trečias', 'ketvirtas', 'penktas', 'šeštas'][n-2];
  return [
    next(n+1),
    choose(n,`Iš sąrašo imamas kas ${ordinal} mokinys, pradžią parinkus atsitiktinai. Kokia tai atranka?`,
      'Sisteminė','Sluoksninė','Ar einame vienodu žingsniu, ar dalijame į grupes?',
      `Kas ${ordinal} reiškia pastovų žingsnį. Tai sisteminė atranka.`),
    task(`Sisteminės atrankos numeriai yra 1, ${1+n}, ${1+2*n}, ${1+3*n}. Koks žingsnis?`,n,
      'Atimk du gretimus numerius vieną iš kito.',`Antras numeris už pirmą didesnis tiek. ${n+1} − 1 = `),
    task(`Sisteminės atrankos pirmas numeris 2, žingsnis ${n}. Koks bus trečias numeris?`,2+2*n,
      'Nuo pirmojo iki trečiojo atlik du žingsnius.',`Antras numeris 2 + ${n} = ${n+2}. Trečias ${n+2} + ${n} = `),
    task(`Iš ${10*n} mokinių sąrašo sistemine atranka norima atrinkti 10. Koks bus žingsnis?`,n,
      'Sąrašo ilgį padalyk iš imties dydžio.',`Vienodi tarpai gaunami dalijant. ${10*n} : 10 = `),
    choose(n+1,`Iš kiekvienos klasės atskirai burtų keliu atrenkama po ${n} mokinius. Kokia tai atranka?`,
      'Sluoksninė','Sisteminė','Kas šiuo atveju yra atskiros grupės?',
      'Kiekviena klasė sudaro atskirą sluoksnį. Atrenkame iš kiekvieno sluoksnio.'),
    task(`Iš trijų klasių atskirai burtų keliu atrenkama po ${n} mokinius. Kiek mokinių bus visoje imtyje?`,3*n,
      'Kiekvienos klasės indėlis vienodas.',`Iš trijų klasių gauname 3 · ${n} = `),
    task(`Sluoksninėje imtyje bus 12 mokinių iš dviejų klasių. Iš 7a parinkta ${n+1}. Kiek dar reikės parinkti iš 7b?`,11-n,
      'Imtį sudaro abiejų klasių atstovai.',`Iš visos imties atimame 7a dalį. 12 − ${n+1} = `),
    task(`Viename sluoksnyje yra 20 žmonių, kitame – ${2*n}. Iš kiekvieno atsitiktinai atrenkama pusė. Koks imties dydis?`,10+n,
      'Rask pusę kiekvienos grupės ir sudėk.',`Iš pirmos grupės 20 : 2 = 10, iš antros ${2*n} : 2 = ${n}. Iš viso 10 + ${n} = `),
    task(`Pirmoje grupėje yra 20 žmonių, antroje – ${4*n}. Iš kiekvienos grupės atsitiktinai parenkama po ketvirtadalį. Koks visos imties dydis?`,5+n,
      'Kiekvienos grupės dydį atskirai padalyk iš 4.',`Iš pirmos grupės 20 : 4 = 5, iš antros ${4*n} : 4 = ${n}. Iš viso 5 + ${n} = `),
  ];
}

const attributes = [
  ['akių spalva','ūgis centimetrais','žalia','ruda'],
  ['kelionės būdas','kelionės trukmė minutėmis','dviračiu','autobusu'],
  ['mėgstamiausia sporto šaka','treniruočių skaičius','futbolas','plaukimas'],
  ['mėgstamiausias vaisius','obuolio masė gramais','obuolys','bananas'],
  ['mėgstamiausia savaitės diena','pamokų skaičius','šeštadienis','penktadienis'],
];

function round4(n: number): Round {
  const [quality,quantity,a,b] = attributes[n-2];
  const frequency = 2+n%3;
  const data = [n,1,n,0,n,1,n].slice(0,2*frequency-1);
  const positions = data.flatMap((x,i) => x===n ? [i+1] : []);
  const kind = 'Kokybinis kintamasis nusako kategoriją, o kiekybinis – kiekį arba matavimo rezultatą.';
  return [
    choose(n,`Tiriama savybė – ${quality}. Koks tai kintamasis?`,'Kokybinis','Kiekybinis',kind,
      `„${a}“ ir „${b}“ yra pavadinimai, todėl kintamasis kokybinis.`),
    choose(n+1,`Tiriama savybė – ${quantity}. Koks tai kintamasis?`,'Kiekybinis','Kokybinis',kind,
      `Savybė „${quantity}“ nusako kiekį, todėl kintamasis kiekybinis.`),
    choose(n,`Nagrinėjami atsakymai „${a}“ ir „${b}“. Kuris kintamasis tiriamas?`,quality,quantity,
      'Ar šie atsakymai yra matavimai, ar kategorijos?',`Abu atsakymai yra kategorijos. Kintamasis – ${quality}.`),
    task(`Atsakymą „${a}“ pasirinko ${n} mokiniai, o „${b}“ – 4. Koks atsakymo „${a}“ dažnis?`,n,
      'Dažnis rodo, kiek kartų pasirinktas konkretus atsakymas.',`Skaičiuojame tik atsakymus „${a}“. Jų yra `),
    task(`Užrašyta, kiek kartų per savaitę mokiniai sportavo. Duomenys – ${data.join(', ')}. Koks reikšmės ${n} dažnis?`,frequency,
      'Suskaičiuok, kiek kartų pasikartoja nurodyta reikšmė.',`Skaičių ${n} rasi šiose vietose – ${positions.join(', ')}. Dažnis yra `),
    task(`Kelionių trukmės minutėmis – ${n+4}, ${n}, 10, ${n}, ${n+4}. Kiek skirtingų reikšmių užrašyta?`,n===6?2:3,
      'Pasikartojančias trukmes skaičiuok po vieną kartą.',`Skirtingos trukmės yra ${n}, ${n+4}${n===6?'':', 10'}. Jų skaičius – `),
    task(`Dvidešimt mokinių pasirinko po vieną atsakymą. „${a}“ pasirinko ${n}, visi kiti – „${b}“. Koks atsakymo „${b}“ dažnis?`,20-n,
      'Visų atsakymų dažnių suma lygi mokinių skaičiui.',`Atimame pirmos kategorijos dažnį. 20 − ${n} = `),
    task(`Užrašyta trijų kelionių trukmė minutėmis – 10, ${10+n}, 8. Kiek minučių ilgiausia kelionė ilgesnė už trumpiausią?`,n+2,
      'Rask didžiausią ir mažiausią kintamojo reikšmes.',`Trukmės skirtumas yra ${10+n} − 8 = `),
    task(`Iš 10 atsakymų ${n} buvo „${a}“. Koks šios reikšmės santykinis dažnis procentais?`,10*n,
      'Vienas atsakymas iš dešimties sudaro dešimtadalį.',`Dalijame iš visų atsakymų skaičiaus. ${n} : 10 · 100 = `),
    task(`Iš 20 mokinių ${n+1} pasirinko „${b}“, likusieji – „${a}“. Koks „${a}“ santykinis dažnis procentais?`,5*(19-n),
      'Pirmiausia rask dažnį. Vienas atsakymas iš 20 sudaro 5 %.',`Dažnis yra 20 − ${n+1} = ${19-n}. Procentais ${19-n} · 5 = `),
  ];
}

function round5(n: number, [,angle]: Examples): Round {
  const sector = (a:number,b:number) => task(`Skritulinėje diagramoje viena išpjova vaizduoja ${a} iš ${b} atsakymų. Koks jos kampas laipsniais?`,360*a/b,
    'Visą 360° kampą padalyk iš atsakymų skaičiaus.',`Vienam atsakymui tenka 360° : ${b} = ${360/b}°. Išpjovos kampas laipsniais ${360/b} · ${a} = `);
  return [
    task(`Skritulinėje diagramoje vaizduojami ${10*n} mokinių atsakymai. Pusė skritulio skirta plaukimui. Kiek mokinių pasirinko plaukimą?`,5*n,
      'Pusė – viena iš dviejų lygių dalių.',`Mokinių skaičių dalijame iš 2. ${10*n} : 2 = `),
    task(`Skritulinė diagrama rodo ${4*n} mokinių pasirinkimus. Ketvirtadalis skritulio skirtas kinui. Kiek mokinių pasirinko kiną?`,n,
      'Ketvirtadalis reiškia vieną iš keturių lygių dalių.',`Mokinių skaičių dalijame iš 4. ${4*n} : 4 = `),
    task(`Skritulinės diagramos viena išpjova apima ${10*n} %. Kiek procentų lieka kitoms išpjovoms?`,100-10*n,
      'Visas skritulys yra 100 %.',`Iš visumos atimame žinomą dalį. 100 − ${10*n} = `),
    task(`Skritulinė diagrama padalyta į ${n} lygias išpjovas. Koks vienos išpjovos kampas laipsniais?`,360/n,
      'Visų išpjovų kampų suma yra 360°.',`Dalijame po lygiai. 360 : ${n} = `),
    task(`Skritulinėje diagramoje viena išpjova yra ${30*n}°. Kiek laipsnių lieka visoms kitoms išpjovoms kartu?`,360-30*n,
      'Visas kampas yra 360°.',`Iš viso kampo atimame žinomą kampą. 360 − ${30*n} = `),
    sector(n,10),
    sector(n+1,12),
    angle(n+1),
    task(`Skritulinėje diagramoje pavaizduotas balsų skaičius – ${4*n}. Kiek balsų vaizduoja 90° išpjova?`,n,
      'Kiek kartų 90° telpa į 360°?',`360 : 90 = 4, todėl ieškome ketvirtadalio. ${4*n} : 4 = `),
    task(`Skritulinė diagrama rodo ${6*n} mokinių pasirinkimus. Kiek mokinių atitinka 120° išpjova?`,2*n,
      'Palygink 120° su visu kampu.',`360 : 120 = 3. Reikia rasti trečdalį. ${6*n} : 3 = `),
  ];
}

export default {
  "statistika-1": practice(round1, "Populiacija ir tyrimo klausimas", "Kieno atsakymų reikia, kad sužinotum, kaip septintokai keliauja į mokyklą?", "Pirma įvardyk grupę, apie kurią nori ką nors sužinoti. Ji vadinama populiacija. Jos dydis yra grupės narių skaičius. Klausimas turi aiškiai nusakyti, ką apie kiekvieną narį sužinosi.", [
    (n) => task(`Tiriama visa klasė, kurioje ${lt(n+10)} mokinių. Koks populiacijos dydis?`, n+10, "Įtrauk visus klasės mokinius.", `Tiriama visa klasė. Jos narių skaičius – `),
    (n) => task(`Tiriamos dvi septintos klasės. Vienoje ${lt(n+8)}, kitoje ${lt(n+10)} mokinių. Koks populiacijos dydis?`, 2*n+18, "Įtrauk abi nesikertančias grupes.", `${lt(n+8)} + ${lt(n+10)} = `),
    (n) => task(`Tyrimo tikslas – sužinoti visų mokyklos septintokų miego trukmę. Mokykloje ${lt(5*n+60)} mokinių, iš jų ${lt(4*n+40)} kitų klasių. Atsakė tik 10 septintokų. Koks populiacijos dydis?`, n+20, "Skaičiuok visus septintokus, net jei atsakė tik dalis.", `Iš visų mokinių atimk kitų klasių mokinius: ${lt(5*n+60)} − ${lt(4*n+40)} = `),
  ]),
  "statistika-2": practice(round2, "Imtis ir paprastoji atsitiktinė atranka", "Kaip apklausti dalį mokinių suteikiant kiekvienam vienodą galimybę?", "Sunumeruok mokinius ir atsitiktinai ištrauk skirtingus numerius. Atrinktoji grupė yra imtis. Paprastojoje atsitiktinėje atrankoje kiekviena tokio pat dydžio grupė turi vienodą galimybę patekti į tyrimą.", [
    (n) => task(`Iš 100 mokinių burtų keliu atrinkta ${lt(n)} mokinių. Koks imties dydis?`, n, "Skaičiuok atrinktus mokinius.", `Imtį sudaro tik ištrauktų numerių savininkai. Atsakymas – `),
    (n) => task(`Iš ${lt(5*n)} mokinių apklaustas kas penktas pagal sąrašą. Koks gautos imties dydis?`, n, "Imama penktadalis grupės.", `${lt(5*n)} : 5 = `),
    (n) => task(`Iš ${lt(10*n)} mokinių paprastąja atsitiktine atranka parenkama ${lt(2*n)} skirtingų mokinių. Kiek procentų populiacijos sudaro imtis?`, 20, "Imties dydį dalyk iš populiacijos dydžio.", `${lt(2*n)} : ${lt(10*n)} · 100 = `),
  ]),
  "statistika-3": practice(round3, "Sisteminė ir sluoksninė atranka", "Kaip iš ilgo sąrašo atrinkti žmones nepraleidžiant mažos grupės?", "Sisteminei atrankai pasirink atsitiktinę pradžią ir toliau imk kas kelintą narį tuo pačiu žingsniu. Sluoksninei atrankai padalyk žmones į grupes ir iš kiekvienos atskirai atsitiktinai atrink dalį žmonių.", [
    (n) => task(`Atrenkamas kas ketvirtas mokinys. Pasirinktas numeris ${lt(n)}. Koks bus kitas numeris?`, n+4, "Atrankos žingsnis yra 4.", `${lt(n)} + 4 = `),
    (n) => task(`Iš ${lt(6*n)} sąrašo narių norima atrinkti ${lt(n)} vienodais tarpais. Koks atrankos žingsnis?`, 6, "Visą sąrašo ilgį dalyk iš imties dydžio.", `${lt(6*n)} : ${lt(n)} = `),
    (n) => task(`Dviejuose sluoksniuose yra ${lt(4*n)} ir ${lt(6*n)} žmonių. Iš kiekvieno atsitiktinai atrenkama pusė. Kiek žmonių bus visoje imtyje?`, 5*n, "Suskaičiuok atrinktus kiekviename sluoksnyje.", `Iš pirmo atrenkama ${lt(2*n)}, iš antro ${lt(3*n)}. Suma: ${lt(2*n)} + ${lt(3*n)} = `),
  ]),
  "statistika-4": practice(round4, "Statistinis kintamasis", "Kuo skiriasi atsakymai „mėlyna“ ir „12 minučių“?", "Kintamasis yra savybė, kurią stebi. Spalva ar transporto rūšis nusako kategoriją – tai kokybinis kintamasis. Trukmė ar daiktų skaičius išreiškia kiekį – tai kiekybinis kintamasis. Dažnis parodo, kiek kartų užfiksuota reikšmė.", [
    (n) => task(`Apklausoje ${lt(n)} mokinių atsakė „pėsčiomis“, 3 atsakė „autobusu“. Koks kategorijos „pėsčiomis“ dažnis?`, n, "Dažnis – vienos kategorijos atsakymų skaičius.", `Atsakymą „pėsčiomis“ pasirinko tiek mokinių. Dažnis – `),
    (n) => task(`Užrašyta kelionės trukmė: ${lt(n)}, ${lt(n+4)} ir ${lt(n+8)} min. Kiek minučių skiriasi didžiausia ir mažiausia reikšmės?`, 8, "Trukmė yra kiekybinis kintamasis. Palygink kraštines reikšmes.", `${lt(n+8)} − ${lt(n)} = `),
    (n) => task(`Tyrime dalyvavo ${lt(4*n)} mokinių. Dviračiu atvažiavo ${lt(n)}, likusieji atėjo pėsčiomis. Koks santykinis kategorijos „pėsčiomis“ dažnis procentais?`, 75, "Šios kategorijos dažnį dalyk iš visų atsakymų skaičiaus.", `Pėsčiomis atėjo ${lt(3*n)}. Santykinis dažnis procentais: ${lt(3*n)} : ${lt(4*n)} · 100 = `),
  ]),
  "statistika-5": practice(round5, "Skritulinė diagrama", "Kaip picos skiltelė gali parodyti apklausos atsakymus?", "Visas skritulys vaizduoja visus atsakymus, t. y. 100 % ir 360°. Pusė atsakymų užima pusę skritulio – 180°. Bet kurios grupės dalį padaugink iš 360° ir gausi jos išpjovos kampą.", [
    (n) => task(`Diagramoje pusė iš ${lt(2*n)} atsakymų skirta plaukimui. Kiek mokinių pasirinko plaukimą?`, n, "Pusė reiškia dvi vienodas dalis.", `${lt(2*n)} : 2 = `),
    (n) => task(`Iš 100 mokinių muziką pasirinko ${lt(5*n)}. Kokio dydžio jų išpjovos kampas laipsniais?`, 18*n, "Visą 360° kampą daugink iš mokinių dalies.", `360 · ${lt(5*n)} : 100 = `),
    (n) => task(`Iš ${lt(8*n)} apklaustųjų vienos grupės išpjova sudaro 135°. Kiek žmonių toje grupėje?`, 3*n, "Palygink 135° su 360°.", `135 : 360 = 3/8. Grupės dydis: ${lt(8*n)} · 3 : 8 = `),
  ]),
};
