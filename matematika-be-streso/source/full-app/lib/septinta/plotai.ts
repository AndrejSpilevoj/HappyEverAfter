import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "plotai-1": geometryLesson("Stačiakampio, kvadrato ir stačiojo trikampio plotas", "Kiek kvadratinių plytelių reikia grindims?", "Vienos eilės plytelių skaičių padaugink iš eilių skaičiaus. Todėl stačiakampio plotas yra ilgis kart plotis. Įstrižainė padalija jį į du vienodo ploto stačiuosius trikampius.", [
    (n) => task(`Stačiakampyje yra 3 eilės po ${lt(n)} vienetinių kvadratų. Koks plotas kvadratiniais vienetais?`, 3*n, "Kiekvienos eilės plotas vienodas.", `3 · ${lt(n)} = `),
    (n) => task(`Kvadrato kraštinė ${lt(n)} cm. Koks plotas cm²?`, n*n, "Kvadrato ilgis ir plotis lygūs.", `${lt(n)} · ${lt(n)} = `),
    (n) => task(`Stačiojo trikampio statiniai ${lt(2*n)} ir 5 cm. Koks plotas cm²?`, 5*n, "Papildyk trikampį iki stačiakampio.", `Stačiakampio plotas ${lt(10*n)} cm². Trikampio: ${lt(10*n)} : 2 = `),
  ], {
    intro: n => task(`Stačiakampyje yra 3 eilės langelių, kiekvienoje eilėje jų yra po ${n}. Vieno langelio plotas 1 cm². Koks stačiakampio plotas cm²?`, 3*n, "Suskaičiuok langelius visose eilėse.", `Kiekvienas langelis užima 1 cm², todėl S = 3 · ${n} = `),
    warmup: n => task(`Stačiakampio kraštinės yra ${n} ir 2 cm. Koks jo plotas cm²?`, 2*n, "Sudėk dviejų vienodų eilių plotus.", `S = ${n} · 2 = `),
    recall: n => task(`Kvadratinės plytelės kraštinė yra ${n} cm. Koks plytelės plotas cm²?`, n*n, "Abi gretimos kraštinės yra lygios.", `Plotas: ${n} · ${n} = `),
    variation: n => task(`Stačiakampio plotas yra ${4*n} cm², viena kraštinė 4 cm. Kiek centimetrų yra kita kraštinė?`, n, "Plotą padalyk iš žinomos kraštinės ilgio.", `Kita kraštinė: ${4*n} : 4 = `),
    apply: n => task(`Stačiojo trikampio statiniai 2 ir ${n} cm. Koks trikampio plotas cm²?`, n, "Statinių ilgių sandaugą dalyk iš dviejų.", `Plotas: 2 · ${n} : 2 = `),
    bridge: n => task(`Stačiakampį, kurio kraštinės yra ${n} ir 4 cm, perkirpai pagal įstrižainę. Koks vieno gauto trikampio plotas cm²?`, 2*n, "Įstrižainė padalija plotą pusiau.", `Stačiakampio plotas ${n} · 4 = ${4*n} cm². Vieno trikampio plotas: ${4*n} : 2 = `),
  }),
  "plotai-2": geometryLesson("Trikampio ploto formulė", "Kodėl skirtingos formos trikampiai gali užimti tiek pat vietos?", "Prie trikampio pridėjus jo apverstą kopiją susidaro lygiagretainis. Vienam trikampiui tenka pusė jo ploto: S = a · h / 2. Aukštinė turi būti statmena pasirinktam pagrindui.", [
    (n) => task(`Pagrindas ${lt(2*n)} cm, aukštinė į jį 3 cm. Koks trikampio plotas cm²?`, 3*n, "Pagrindo ir aukštinės sandaugą dalyk pusiau.", `${lt(2*n)} · 3 : 2 = `),
    (n) => task(`Trikampio plotas ${lt(4*n)} cm², pagrindas 8 cm. Kokia aukštinė centimetrais?`, n, "Padvigubink plotą ir dalyk iš pagrindo.", `h = 2 · ${lt(4*n)} : 8 = `),
    (n) => task(`Du trikampiai turi po 6 cm aukštinę. Jų pagrindai ${lt(2*n)} ir ${lt(n)} cm. Kiek cm² didesnis pirmojo plotas?`, 3*n, "Rask abiejų plotus su ta pačia aukštine.", `Pirmojo plotas ${lt(6*n)}, antrojo ${lt(3*n)} cm². Skirtumas: ${lt(6*n)} − ${lt(3*n)} = `),
  ], {
    warmup: n => task(`Trikampio pagrindo ir aukštinės ilgių sandauga yra ${2*n} cm². Koks jo plotas cm²?`, n, "Sandaugą dalyk iš dviejų.", `S = ${2*n} : 2 = `),
    recall: n => task(`Trikampis yra pusė stačiakampio, kurio plotas ${4*n} cm². Koks trikampio plotas cm²?`, 2*n, "Pusė reiškia vieną iš dviejų lygių dalių.", `Trikampio plotas: ${4*n} : 2 = `),
    variation: n => task(`Trikampio aukštinė yra 6 cm, jo plotas ${3*n} cm². Į kokio ilgio pagrindą nubrėžta ši aukštinė? Atsakyk centimetrais.`, n, "Padvigubink plotą ir dalyk iš aukštinės ilgio.", `Pagrindas: 2 · ${3*n} : 6 = `),
    apply: n => task(`Trikampio pagrindas ${n+2} cm, aukštinė į jį 4 cm. Koks jo plotas cm²?`, 2*n+4, "Pirma gali padalyti aukštinės ilgį iš dviejų.", `S = ${n+2} · (4 : 2) = ${n+2} · 2 = `),
    bridge: n => task(`Du vienodi trikampiai turi po 5 cm pagrindą ir po ${2*n} cm aukštinę į jį. Koks bendras jų plotas cm²?`, 10*n, "Rask vieno trikampio plotą ir jį padvigubink.", `Vieno trikampio plotas: 5 · ${2*n} : 2 = ${5*n} cm². Abiejų: 2 · ${5*n} = `),
  }),
  "plotai-3": geometryLesson("Lygiagretainio plotas", "Kaip pasvirusią figūrą paversti stačiakampiu?", "Nukirpk trikampį nuo vieno lygiagretainio krašto ir perkelk prie kito. Plotas išliks. Stačiakampis turi tą patį pagrindą ir statmeną aukštinę, todėl S = a · h.", [
    (n) => task(`Pagrindas ${lt(n)} cm, aukštinė 4 cm. Koks lygiagretainio plotas cm²?`, 4*n, "Daugink iš statmenos aukštinės.", `${lt(n)} · 4 = `),
    (n) => task(`Lygiagretainio plotas ${lt(6*n)} cm², pagrindas 6 cm. Kokia aukštinė centimetrais?`, n, "Iš sandaugos rask antrą daugiklį.", `h = ${lt(6*n)} : 6 = `),
    (n) => task(`Lygiagretainio pagrindas ${lt(3*n)} cm, aukštinė 4 cm. Kitas pagrindas ${lt(2*n)} cm. Kokia aukštinė į jį centimetrais?`, 6, "Abiem būdais plotas tas pats.", `S = ${lt(12*n)} cm². Kita aukštinė: ${lt(12*n)} : ${lt(2*n)} = `),
  ], {
    warmup: n => task(`Lygiagretainio aukštinė ${n} cm, jai statmenas pagrindas 3 cm. Koks plotas cm²?`, 3*n, "Pagrindas ir aukštinė yra statmeni.", `S = 3 · ${n} = `),
    recall: n => task(`Lygiagretainį perkirpę ir perdėję dalis gavome ${n} cm ilgio ir 2 cm pločio stačiakampį. Koks lygiagretainio plotas cm²?`, 2*n, "Perdėjus dalis plotas nepasikeitė.", `Stačiakampio plotas lygus lygiagretainio plotui: ${n} · 2 = `),
    variation: n => task(`Lygiagretainio plotas yra ${5*n} cm², aukštinė 5 cm. Kiek centimetrų yra pagrindas, į kurį ji nubrėžta?`, n, "Iš ploto ir aukštinės rask pagrindą.", `Pagrindas: ${5*n} : 5 = `),
    apply: n => task(`Lygiagretainio pagrindas ${n} cm, pasvirusi kraštinė 7 cm, aukštinė į pagrindą 5 cm. Koks plotas cm²?`, 5*n, "Daugink pagrindą iš aukštinės, o pasvirusios kraštinės ilgio nereikės.", `S = ${n} · 5 = `),
    bridge: n => task(`Lygiagretainio pagrindas yra ${n} cm. Aukštinė padidėjo nuo 3 iki 5 cm, pagrindas nepakito. Kiek cm² padidėjo plotas?`, 2*n, "Palygink naują ir buvusį plotus.", `Plotai: ${n} · 5 = ${5*n} ir ${n} · 3 = ${3*n} cm². Skirtumas: ${5*n} − ${3*n} = `),
    finish: n => task(`Lygiagretainio pagrindas yra ${2*n} cm, aukštinė 3 cm. Kitos kraštinės ilgis 6 cm. Kokio ilgio aukštinė į kitą kraštinę? Atsakyk centimetrais.`, n, "Plotas nesikeičia, kad ir kurią kraštinę laikytum pagrindu.", `S = ${2*n} · 3 = ${6*n} cm². Kita aukštinė: ${6*n} : 6 = `),
  }),
  "plotai-4": geometryLesson("Rombo plotas", "Kaip rasti rombo plotą pagal dvi įstrižaines?", "Viena įstrižainė padalija rombą į du trikampius. Jų aukštinės kartu sudaro kitą įstrižainę, nes įstrižainės statmenos. Todėl plotas lygus pusei įstrižainių sandaugos.", [
    (n) => task(`Rombo kraštinė ${lt(n)} cm, į ją nubrėžta 2 cm aukštinė. Koks plotas cm²?`, 2*n, "Tinka lygiagretainio formulė.", `${lt(n)} · 2 = `),
    (n) => task(`Rombo įstrižainės ${lt(2*n)} ir 7 cm. Koks plotas cm²?`, 7*n, "Sandaugą dalyk pusiau.", `${lt(2*n)} · 7 : 2 = `),
    (n) => task(`Rombo plotas ${lt(5*n)} cm², viena įstrižainė 10 cm. Kokia kita centimetrais?`, n, "Pirmiausia padvigubink plotą.", `Įstrižainių sandauga ${lt(10*n)}. Antroji įstrižainė: ${lt(10*n)} : 10 = `),
  ], {
    warmup: n => task(`Rombo įstrižainių ilgių sandauga ${2*n} cm². Koks rombo plotas cm²?`, n, "Imk pusę sandaugos.", `S = ${2*n} : 2 = `),
    recall: n => task(`Rombo įstrižainė padalija jį į du vienodo ploto trikampius. Vieno trikampio plotas ${n} cm². Koks rombo plotas cm²?`, 2*n, "Abu trikampiai užpildo visą rombą.", `Rombo plotas: ${n} + ${n} = `),
    variation: n => task(`Rombo plotas ${3*n} cm², aukštinė 3 cm. Koks kraštinės ilgis centimetrais?`, n, "Rombas yra lygiagretainis. Jo plotas lygus kraštinės ir aukštinės sandaugai.", `Kraštinė: ${3*n} : 3 = `),
    apply: n => task(`Rombo kraštinė 8 cm. Jo plotas ${8*n} cm². Kokia aukštinė centimetrais?`, n, "Kaip ir lygiagretainio, rombo plotas lygus pagrindo ir aukštinės sandaugai.", `Aukštinė: ${8*n} : 8 = `),
    bridge: n => task(`Rombo įstrižainės yra ${2*n} ir 4 cm. Koks dviejų tokių rombų bendras plotas cm²?`, 8*n, "Vieno rombo plotas lygus pusei įstrižainių ilgių sandaugos.", `Vienas rombas: ${2*n} · 4 : 2 = ${4*n} cm². Abu: 2 · ${4*n} = `),
  }),
  "plotai-5": geometryLesson("Trapecijos plotas", "Kodėl matuojant trapeciją reikia abiejų pagrindų?", "Sudėjus dvi vienodas trapecijas, vieną apvertus, gaunamas lygiagretainis. Jo pagrindas yra abiejų senųjų pagrindų suma. Vienos trapecijos plotas yra pagrindų vidurkis kart aukštinė.", [
    (n) => task(`Trapecijos pagrindai ${lt(n)} ir ${lt(n+4)} cm. Koks jų vidurkis centimetrais?`, n+2, "Sudėk ilgius ir dalyk iš dviejų.", `(${lt(n)} + ${lt(n+4)}) : 2 = `),
    (n) => task(`Pagrindai ${lt(n)} ir ${lt(n+6)} cm, aukštinė 4 cm. Koks trapecijos plotas cm²?`, 4*(n+3), "Rask vidutinį pagrindo ilgį.", `Vidurkis ${lt(n+3)} cm. Plotas: ${lt(n+3)} · 4 = `),
    (n) => task(`Trapecijos plotas ${lt(6*n+12)} cm², aukštinė 6 cm, trumpesnis pagrindas ${lt(n)} cm. Koks ilgesnis pagrindas centimetrais?`, n+4, "Iš ploto ir aukštinės rask pagrindų vidurkį.", `Vidurkis ${lt(n+2)} cm, suma ${lt(2*n+4)} cm. Ilgesnis pagrindas: ${lt(2*n+4)} − ${lt(n)} = `),
  ], {
    warmup: n => task(`Trapecijos pagrindų ilgių vidurkis ${n} cm, aukštinė 2 cm. Koks trapecijos plotas cm²?`, 2*n, "Vidurkį daugink iš aukštinės ilgio.", `S = ${n} · 2 = `),
    recall: n => task(`Dviejų vienodų trapecijų bendras plotas ${6*n} cm². Koks vienos plotas cm²?`, 3*n, "Abi trapecijos užima po tiek pat vietos.", `Vienos plotas: ${6*n} : 2 = `),
    variation: n => task(`Trapecijos pagrindai yra 4 ir 8 cm. Jos plotas ${6*n} cm². Kokia aukštinė centimetrais?`, n, "Plotą dalyk iš pagrindų ilgių vidurkio.", `Vidurkis: (4 + 8) : 2 = 6 cm. Aukštinė: ${6*n} : 6 = `),
    apply: n => task(`Trapecijos plotas ${4*n} cm², aukštinė 4 cm. Koks pagrindų ilgių vidurkis centimetrais?`, n, "Plotas yra vidurkio ir aukštinės ilgio sandauga.", `Vidurkis: ${4*n} : 4 = `),
    bridge: n => task(`Trapecijos pagrindai yra ${n} ir ${n+2} cm, aukštinė 3 cm. Koks dviejų tokių trapecijų bendras plotas cm²?`, 6*(n+1), "Dvi vienodos trapecijos sudaro lygiagretainį.", `Lygiagretainio pagrindas: ${n} + ${n+2} = ${2*n+2} cm. Plotas: ${2*n+2} · 3 = `),
  }),
};
