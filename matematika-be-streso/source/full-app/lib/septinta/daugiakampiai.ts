import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "daugiakampiai-1": geometryLesson("Trikampių rūšys", "Ar trikampis gali būti ir statusis, ir lygiašonis?", "Taip. Vienas pavadinimas nusako kampus, kitas – kraštines. Lygiašonis turi dvi lygias kraštines, lygiakraštis – visas tris. Statusis turi 90° kampą, bukasis – didesnį už 90°, smailiojo visi kampai mažesni už 90°.", [
    (n) => task(`Lygiakraščio trikampio kraštinė ${lt(n)} cm. Koks perimetras centimetrais?`, 3*n, "Visos trys kraštinės lygios.", `${lt(n)} + ${lt(n)} + ${lt(n)} = `),
    (n) => task(`Stačiojo trikampio vienas smailusis kampas ${lt(30+n)}°. Koks kitas laipsniais?`, 60-n, "Abiem smailiesiems lieka 90°.", `90 − ${lt(30+n)} = `),
    (n) => task(`Lygiašonio trikampio kampas tarp lygių kraštinių yra ${lt(2*n)}°. Kiek laipsnių turi kampas prie pagrindo?`, 90-n, "Likusią sumą dalyk pusiau.", `Lieka ${lt(180-2*n)}°. Vienas iš lygių kampų: ${lt(180-2*n)} : 2 = `),
  ], {
    warmup: n => task(`Lygiašonio trikampio viena iš dviejų lygių kraštinių yra ${n} cm, pagrindas ${n+1} cm. Kiek centimetrų yra kita lygi kraštinė?`, n, "Rask porą tokio pat ilgio kraštinių.", `Abi šoninės kraštinės lygios. Antrosios ilgis centimetrais – `),
    recall: n => task(`Trikampio kraštinės yra ${n+2}, ${n} ir ${n+2} cm. Koks lygiašonio trikampio pagrindo ilgis centimetrais?`, n, "Rask vienintelę kraštinę, kurios ilgis kitoks.", `Lygiosios kraštinės yra po ${n+2} cm. Likusios ilgis centimetrais – `),
    variation: n => task(`Lygiakraščio trikampio perimetras ${3*n} cm. Koks kraštinės ilgis centimetrais?`, n, "Perimetrą dalyk iš kraštinių skaičiaus.", `Trys kraštinės lygios: ${3*n} : 3 = `),
    apply: n => task(`Trikampio kampai yra 30°, ${100+5*n}° ir ${50-5*n}°. Kiek laipsnių bukasis kampas didesnis už statųjį?`, 10+5*n, "Rask kampą, didesnį už 90°.", `Bukasis kampas yra ${100+5*n}°. Skirtumas: ${100+5*n} − 90 = `),
    bridge: n => task(`Lygiašonio trikampio kampai prie pagrindo yra po ${40+5*n}°. Kiek laipsnių turi trečiasis kampas?`, 180-2*(40+5*n), "Visų kampų suma yra 180°.", `Abu lygūs kampai kartu sudaro ${2*(40+5*n)}°. Lieka 180 − ${2*(40+5*n)} = `),
  }),
  "daugiakampiai-2": geometryLesson("Trikampio aukštinės", "Kaip pamatuoti palapinės aukštį, jei jos šonas pasviręs?", "Nuo viršūnės leisk statmenį į priešingos kraštinės tiesę. Tai trikampio aukštinė. Bukajame trikampyje statmens pėda gali atsidurti už kraštinės galo.", [
    (n) => task(`Pagrindas gulsčias, viršūnė ${lt(n)} cm tiesiai virš jo. Koks aukštinės ilgis centimetrais?`, n, "Ieškok statmeno atstumo.", `Vertikali atkarpa statmena gulsčiam pagrindui. Jos ilgis – `),
    (n) => task(`Stačiojo trikampio statiniai ${lt(n)} ir ${lt(n+4)} cm. Trumpesnis yra pagrindas. Kokia aukštinė centimetrais?`, n+4, "Statiniai sudaro statų kampą.", `Ilgesnysis statinis statmenas pagrindui. Aukštinės ilgis – `),
    (n) => task(`Pagrindas guli tiesėje y = −${lt(n)}, o viršūnės y = ${lt(n+3)}. Koks aukštinės ilgis vienetais?`, 2*n+3, "Vertikalus atstumas yra y koordinačių skirtumas.", `Nuo pagrindo iki nulio yra ${lt(n)}, toliau ${lt(n+3)}. Ilgis: ${lt(n)} + ${lt(n+3)} = `),
  ], {
    warmup: n => task(`Nuo trikampio viršūnės iki pagrindo nubrėžta ${n} cm statmena ir ${n+2} cm pasvirusi atkarpa. Kiek centimetrų yra aukštinė?`, n, "Aukštinė su pagrindu sudaro statų kampą.", `Tinka statmena atkarpa. Jos ilgis centimetrais – `),
    recall: n => task(`Trikampio aukštinė nubrėžta per langelių kraštines. Jų skaičius – ${n}. Vieno langelio kraštinė yra 2 mm. Kiek milimetrų yra aukštinė?`, 2*n, "Kiekvienas langelis prideda 2 mm.", `Aukštinės ilgis: ${n} · 2 = `),
    variation: n => task(`Stačiojo trikampio statiniai yra ${n} ir ${n+5} cm. Ilgesnis statinis yra pagrindas. Kiek centimetrų yra aukštinė į jį?`, n, "Statiniai yra statmeni vienas kitam.", `Aukštinė yra trumpesnis statinis. Ilgis centimetrais – `),
    apply: n => task(`Pagrindas eina vertikalia tiese x = 1. Priešingos viršūnės x koordinatė yra ${n+1}. Koks aukštinės ilgis vienetais?`, n, "Statmuo į vertikalią tiesę eina horizontaliai.", `Atimk x koordinates: ${n+1} − 1 = `),
    bridge: n => task(`Trikampio pagrindas yra tiesėje y = 2, viršūnės y koordinatė yra ${n+2}. Koks aukštinės ilgis vienetais?`, n, "Nuo viršūnės leisk statmenį žemyn.", `Vertikalus atstumas: ${n+2} − 2 = `),
  }),
  "daugiakampiai-3": geometryLesson("Trikampio pusiaukraštinės", "Kur sujungti viršūnę su kraštine, kad pagrindas pasidalytų po lygiai?", "Sujunk viršūnę su priešingos kraštinės viduriu. Ši atkarpa – pusiaukraštinė. Visos trys susikerta taške, kuris kiekvieną padalija santykiu 2 su 1 nuo viršūnės.", [
    (n) => task(`Pusiaukraštinė dalija ${lt(2*n)} cm pagrindą. Kokio ilgio viena dalis centimetrais?`, n, "Abi pagrindo dalys lygios.", `${lt(2*n)} : 2 = `),
    (n) => task(`Pusiaukraštinė ${lt(3*n)} cm. Kiek centimetrų nuo viršūnės iki pusiaukraštinių susikirtimo?`, 2*n, "Nuo viršūnės tenka dvi iš trijų dalių.", `Viena dalis ${lt(n)} cm. Dvi dalys: 2 · ${lt(n)} = `),
    (n) => task(`Nuo viršūnės iki pusiaukraštinių susikirtimo yra ${lt(2*n)} cm. Kokia visa pusiaukraštinė centimetrais?`, 3*n, "Duotas dviejų vienodų dalių ilgis.", `Viena dalis ${lt(n)} cm. Visa atkarpa: 3 · ${lt(n)} = `),
  ], {
    warmup: n => task(`Trikampio ABC pusiaukraštinė AM kerta BC taške M. BM = ${n} cm. Kiek centimetrų yra MC?`, n, "M yra kraštinės BC vidurys.", `Abi dalys lygios, todėl MC = BM = `),
    recall: n => task(`Trikampio ABC kraštinė BC yra ${2*n+2} cm. Į ją nubrėžta pusiaukraštinė AM. Kiek centimetrų yra BM?`, n+1, "M yra kraštinės vidurio taškas.", `BM = ${2*n+2} : 2 = `),
    core: n => task(`Nuo kraštinės vidurio iki pusiaukraštinių susikirtimo taško yra ${n} cm. Kiek centimetrų nuo šio taško iki priešingos viršūnės?`, 2*n, "Viršūnės pusėje esanti dalis dvigubai ilgesnė.", `Ilgių santykis yra 2 ir 1. Ilgesnė dalis: 2 · ${n} = `),
    variation: n => task(`Pusiaukraštinė padalijo pagrindą į dvi dalis. Viena dalis yra ${n} cm. Kiek centimetrų yra visas pagrindas?`, 2*n, "Abi dalys vienodo ilgio.", `Pagrindas: ${n} + ${n} = `),
    apply: n => task(`Nuo viršūnės iki pusiaukraštinių susikirtimo taško yra ${2*n} cm. Kiek centimetrų nuo jo iki priešingos kraštinės vidurio?`, n, "Ilgesnė dalis dvigubai ilgesnė už trumpesnę.", `Trumpesnė dalis: ${2*n} : 2 = `),
    bridge: n => task(`Visa pusiaukraštinė yra ${3*n} cm. Kiek centimetrų yra nuo pusiaukraštinių susikirtimo taško iki kraštinės vidurio?`, n, "Trumpesnė dalis sudaro trečdalį viso ilgio.", `Ilgių santykis yra 2 ir 1. Iš viso 3 dalys. Viena dalis: ${3*n} : 3 = `),
  }),
  "daugiakampiai-4": geometryLesson("Trikampio pusiaukampinės", "Kaip sulenkti popierinį kampą lygiai pusiau?", "Suglausk abu kampo kraštus. Lenkimo linija dalija kampą į dvi lygias dalis. Nuo viršūnės iki priešingos kraštinės einanti šios linijos dalis vadinama trikampio pusiaukampine.", [
    (n) => task(`Pusiaukampinė dalija ${lt(2*n)}° kampą. Kiek laipsnių yra viena dalis?`, n, "Abi dalys lygios.", `${lt(2*n)} : 2 = `),
    (n) => task(`Po dalijimo pusiaukampine viena dalis yra ${lt(n+9)}°. Koks visas kampas laipsniais?`, 2*(n+9), "Sudėk dvi tokias dalis.", `${lt(n+9)} + ${lt(n+9)} = `),
    (n) => task(`Trikampio kampai A = ${lt(2*n)}°, B = 60°. Kiek laipsnių sudaro pusė kampo C?`, 60-n, "Pirma rask visą kampą C.", `C = 180° − 60° − ${lt(2*n)}° = ${lt(120-2*n)}°. Pusė: ${lt(120-2*n)} : 2 = `),
  ], {
    warmup: n => task(`Pusiaukampinė padalijo trikampio kampą į dvi dalis. Viena iš jų yra ${20+n}°. Kiek laipsnių turi kita?`, 20+n, "Abi dalys vienodo dydžio.", `Antrosios dalies dydis laipsniais – `),
    recall: n => task(`Trikampio ABC kampas A yra ${60+2*n}°. AD yra jo pusiaukampinė. Kiek laipsnių turi kampas BAD?`, 30+n, "Rask pusę kampo A.", `Kampo BAD dydis: ${60+2*n} : 2 = `),
    variation: n => task(`Trikampio ABC pusiaukampinė AD dalija kampą A. Kampas BAD yra ${30+n}°. Kiek laipsnių turi visas kampas BAC?`, 2*(30+n), "Kampo BAD dydį padvigubink.", `Kampas BAC susideda iš dviejų lygių dalių: 2 · ${30+n} = `),
    apply: n => task(`Trikampio kampą pusiaukampinė padalijo į ${20+n}° ir (x + 5)° dalis. Koks x?`, 15+n, "Abi dalys turi būti lygios.", `x + 5 = ${20+n}. Atimk 5: x = ${20+n} − 5 = `),
    bridge: n => task(`Stačiojo trikampio smailusis kampas yra ${10*n}°. Kiek laipsnių turės pusė kito smailiojo kampo?`, 45-5*n, "Abu smailieji kampai kartu sudaro 90°.", `Kitas smailusis kampas yra 90° − ${10*n}° = ${90-10*n}°. Pusė: ${90-10*n} : 2 = `),
  }),
  "daugiakampiai-5": geometryLesson("Lygiagretainis", "Ką turi bendro stačiakampis ir į šoną pasviręs jo rėmas?", "Kai abi priešingų kraštinių poros lygiagrečios, figūra yra lygiagretainis. Priešingos kraštinės ir kampai lygūs, o gretimų kampų suma 180°. Įstrižainės dalija viena kitą pusiau.", [
    (n) => task(`Lygiagretainio kraštinė AB yra ${lt(n)} cm. Kiek centimetrų yra priešinga kraštinė CD?`, n, "Priešingos kraštinės lygios.", `CD ilgis sutampa su AB. Atsakymas – `),
    (n) => task(`Gretimos kraštinės ${lt(n)} ir ${lt(n+3)} cm. Koks lygiagretainio perimetras centimetrais?`, 4*n+6, "Abi kraštines apeidamas sutinki po du kartus.", `2 · (${lt(n)} + ${lt(n+3)}) = `),
    (n) => task(`Vienas lygiagretainio kampas ${lt(50+n)}°. Kokia abiejų jam gretimų kampų suma laipsniais?`, 2*(130-n), "Kiekvienas papildo duotą kampą iki 180°.", `Vienas gretimas kampas ${lt(130-n)}°. Abu: 2 · ${lt(130-n)} = `),
  ], {
    warmup: n => task(`Lygiagretainio kampas A yra ${60+n}°. Kiek laipsnių turi jam priešingas kampas C?`, 60+n, "Priešingi kampai yra lygūs.", `Kampo C dydis sutampa su A. Dydis laipsniais – `),
    recall: n => task(`Lygiagretainio įstrižainės susikerta taške O. AO = ${n} cm. Kiek centimetrų yra visa įstrižainė AC?`, 2*n, "Taškas O dalija AC pusiau.", `AC = AO + OC = ${n} + ${n} = `),
    variation: n => task(`Lygiagretainio įstrižainė yra ${2*n} cm. Kiek centimetrų yra nuo jos galo iki įstrižainių susikirtimo taško?`, n, "Įstrižainės dalija viena kitą pusiau.", `Pusė ilgio: ${2*n} : 2 = `),
    apply: n => task(`Lygiagretainio kampas yra ${60+5*n}°. Kiek laipsnių turi jam gretimas kampas?`, 120-5*n, "Gretimų kampų suma yra 180°.", `Gretimas kampas: 180 − ${60+5*n} = `),
    bridge: n => task(`Lygiagretainio perimetras ${2*n+12} cm, viena kraštinė 6 cm. Koks gretimos kraštinės ilgis centimetrais?`, n, "Pusė perimetro lygi dviejų gretimų kraštinių ilgių sumai.", `Pusė perimetro: ${2*n+12} : 2 = ${n+6}. Gretima kraštinė: ${n+6} − 6 = `),
  }),
  "daugiakampiai-6": geometryLesson("Stačiakampis", "Kodėl meistras matuoja lango rėmo įstrižaines?", "Stačiakampio visi kampai statūs, priešingos kraštinės lygios, o įstrižainės vienodo ilgio ir dalija viena kitą pusiau. Taip gali rasti atstumus iki rėmo centro.", [
    (n) => task(`Viena stačiakampio įstrižainė ${lt(n+5)} cm. Kiek centimetrų yra kita?`, n+5, "Stačiakampio įstrižainės lygios.", `Kita tokio pat ilgio. Atsakymas – `),
    (n) => task(`Perimetras ${lt(4*n+6)} cm, ilgis ${lt(n+3)} cm. Koks stačiakampio plotis centimetrais?`, n, "Pusė perimetro yra ilgio ir pločio suma.", `Pusė perimetro ${lt(2*n+3)}. Plotis: ${lt(2*n+3)} − ${lt(n+3)} = `),
    (n) => task(`Nuo stačiakampio centro iki vienos viršūnės ${lt(n)} cm. Kokia abiejų įstrižainių ilgių suma centimetrais?`, 4*n, "Kiekvienoje įstrižainėje yra dvi tokios dalys.", `Viena įstrižainė ${lt(2*n)} cm. Abi kartu: 2 · ${lt(2*n)} = `),
  ], {
    warmup: n => task(`Stačiakampio kraštinė AB yra ${n} cm, BC yra 2 cm. Koks kraštinės CD ilgis centimetrais?`, n, "Rask priešingų kraštinių porą.", `Priešingos kraštinės lygios. CD = AB = `),
    recall: n => task(`Stačiakampio ilgis ${n+3} cm, plotis ${n} cm. Kokia dviejų trumpųjų kraštinių ilgių suma centimetrais?`, 2*n, "Trumposios kraštinės vienodo ilgio.", `Sudėk abu pločius: ${n} + ${n} = `),
    core: n => task(`Stačiakampio ilgis ${n+2} cm, plotis 3 cm. Koks jo perimetras centimetrais?`, 2*(n+5), "Kiekvieną kraštinę įskaičiuok po du kartus.", `P = 2 · (${n+2} + 3) = `),
    variation: n => task(`Stačiakampio įstrižainė yra ${2*n} cm. Kiek centimetrų yra nuo jos galo iki centro?`, n, "Centras yra įstrižainės vidurys.", `Pusė įstrižainės: ${2*n} : 2 = `),
    apply: n => task(`Stačiakampio perimetras ${4*n+6} cm, ilgis ${n+3} cm. Koks plotis centimetrais?`, n, "Iš pusės perimetro atimk ilgį.", `Pusė perimetro: ${4*n+6} : 2 = ${2*n+3} cm. Plotis: ${2*n+3} − ${n+3} = `),
    bridge: n => task(`Stačiakampio kortelė yra ${n+2} cm ilgio ir ${n} cm pločio. Kiek centimetrų juostelės reikia jos kraštui apklijuoti be persidengimų?`, 4*n+4, "Apeik visas keturias kraštines.", `Du ilgiai ir du pločiai: 2 · (${n+2} + ${n}) = `),
  }),
  "daugiakampiai-7": geometryLesson("Rombas", "Ką gali sudėti iš keturių vienodo ilgio pagaliukų?", "Sudėjęs uždarą iškilą keturkampį gausi rombą. Jo įstrižainės kertasi statmenai, dalija viena kitą pusiau ir pusiau dalija viršūnių kampus.", [
    (n) => task(`Rombo kraštinė ${lt(n)} cm. Koks perimetras centimetrais?`, 4*n, "Keturios kraštinės lygios.", `4 · ${lt(n)} = `),
    (n) => task(`Rombo kampas ${lt(2*n+40)}°. Kiek laipsnių su kraštine sudaro iš tos viršūnės einanti įstrižainė?`, n+20, "Įstrižainė dalija kampą pusiau.", `${lt(2*n+40)} : 2 = `),
    (n) => task(`Nuo rombo centro iki dviejų gretimų viršūnių yra ${lt(n)} ir ${lt(n+3)} cm. Kokia įstrižainių ilgių suma centimetrais?`, 4*n+6, "Duoti dviejų skirtingų įstrižainių pusilgiai.", `Įstrižainės ${lt(2*n)} ir ${lt(2*n+6)} cm. Suma: ${lt(2*n)} + ${lt(2*n+6)} = `),
  ], {
    warmup: n => task(`Rombo kraštinė AB yra ${n} cm. Koks gretimos kraštinės BC ilgis centimetrais?`, n, "Visos rombo kraštinės lygios.", `Gretimos kraštinės ilgis toks pat. BC = AB = `),
    recall: n => task(`Rombo perimetras ${4*n} cm. Koks vienos kraštinės ilgis centimetrais?`, n, "Rombo kraštinės lygios.", `Perimetrą dalyk iš keturių: ${4*n} : 4 = `),
    variation: n => task(`Rombo įstrižainė yra ${2*n} cm. Kiek centimetrų yra nuo jos galo iki rombo centro?`, n, "Įstrižainės dalija viena kitą pusiau.", `Pusė įstrižainės: ${2*n} : 2 = `),
    apply: n => task(`Rombo kampas yra ${40+5*n}°. Kiek laipsnių turi gretimas kampas?`, 140-5*n, "Rombas yra lygiagretainis, todėl gretimų kampų suma lygi 180°.", `Gretimas kampas: 180 − ${40+5*n} = `),
    bridge: n => task(`Rombo įstrižainė su kraštine sudaro ${20+5*n}° kampą. Kiek laipsnių turi visas kampas toje viršūnėje?`, 40+10*n, "Duotas kampas yra pusė viršūnės kampo.", `Sudėk dvi lygias dalis: ${20+5*n} + ${20+5*n} = `),
  }),
  "daugiakampiai-8": geometryLesson("Kvadratas", "Kas svarbu pjaunant kvadratinę plytelę?", "Jos keturios kraštinės lygios ir visi kampai statūs. Kvadratas turi ir rombo, ir stačiakampio savybių. Jo lygios įstrižainės kertasi statmenai savo vidurio taške.", [
    (n) => task(`Kvadrato perimetras ${lt(4*n)} cm. Kokia kraštinė centimetrais?`, n, "Keturios lygios kraštinės sudaro perimetrą.", `${lt(4*n)} : 4 = `),
    (n) => task(`Nuo kvadrato centro iki viršūnės ${lt(n)} cm. Kiek centimetrų yra įstrižainė?`, 2*n, "Centras dalija įstrižainę pusiau.", `${lt(n)} + ${lt(n)} = `),
    (n) => task(`Iš dviejų kvadratų, kurių kraštinės po ${lt(n)} cm, sudėtas stačiakampis. Koks jo perimetras centimetrais?`, 6*n, "Bendra kvadratų kraštinė yra viduje.", `Stačiakampio matmenys ${lt(2*n)} ir ${lt(n)} cm. Perimetras: 2 · (${lt(2*n)} + ${lt(n)}) = `),
  ], {
    warmup: n => task(`Kvadrato kraštinė ${n} cm. Koks perimetras centimetrais?`, 4*n, "Suskaičiuok keturias vienodas kraštines.", `P = 4 · ${n} = `),
    recall: n => task(`Kvadrato įstrižainė yra ${n+3} cm. Kiek centimetrų yra kita įstrižainė?`, n+3, "Kvadrato įstrižainės lygios.", `Abiejų įstrižainių ilgis vienodas. Ilgis centimetrais – `),
    variation: n => task(`Kvadrato įstrižainė yra ${2*n} cm. Kiek centimetrų yra nuo centro iki viršūnės?`, n, "Centras dalija įstrižainę pusiau.", `Pusė įstrižainės: ${2*n} : 2 = `),
    apply: n => task(`Kvadrato kraštinę pailginome ${n} cm ir gavome didesnį kvadratą. Kiek centimetrų padidėjo perimetras?`, 4*n, "Pailgėjo visos keturios kraštinės.", `Perimetras padidėjo 4 · ${n} = `),
    bridge: n => task(`Kvadrato perimetras yra ${4*n} cm. Kiek centimetrų sudaro dviejų jo kraštinių ilgių suma?`, 2*n, "Dvi kraštinės sudaro pusę perimetro.", `Viena kraštinė yra ${4*n} : 4 = ${n} cm. Dvi: 2 · ${n} = `),
  }),
  "daugiakampiai-9": geometryLesson("Trapecija", "Kaip vadinti keturkampį, kurio tik dvi priešingos kraštinės lygiagrečios?", "Tai trapecija. Lygiagrečios kraštinės – jos pagrindai, likusios dvi – šoninės kraštinės. Kampai prie tos pačios šoninės kraštinės kartu sudaro 180°.", [
    (n) => task(`Trapecijos pagrindai ${lt(n)} ir ${lt(n+4)} cm. Kokia jų suma centimetrais?`, 2*n+4, "Sudėk lygiagrečias kraštines.", `${lt(n)} + ${lt(n+4)} = `),
    (n) => task(`Pagrindai ${lt(n)} ir ${lt(n+3)} cm, šoninės kraštinės po 5 cm. Koks trapecijos perimetras centimetrais?`, 2*n+13, "Pereik visas keturias kraštines.", `${lt(n)} + ${lt(n+3)} + 5 + 5 = `),
    (n) => task(`Trapecijos kampas ${lt(55+n)}°. Koks kampas prie kito tos pačios šoninės kraštinės galo laipsniais?`, 125-n, "Šoninė kraštinė kerta lygiagrečius pagrindus.", `Vidaus vienašalių kampų suma 180°. Skaičiuojame: 180 − ${lt(55+n)} = `),
  ], {
    warmup: n => task(`Trapecijos lygiagrečios kraštinės yra 4 ir ${n+4} cm. Kiek centimetrų ilgesnis vienas pagrindas už kitą?`, n, "Pagrindai yra lygiagrečios kraštinės.", `Ilgių skirtumas: ${n+4} − 4 = `),
    recall: n => task(`Trapecijos pagrindai yra ${n} ir ${n+3} cm, šoninės kraštinės po 4 cm. Koks trumpesniojo pagrindo ilgis centimetrais?`, n, "Lygink tik pagrindus.", `Mažesnis skaičius rodo trumpesnį pagrindą. Jo ilgis centimetrais – `),
    variation: n => task(`Trapecijos pagrindų ilgių suma ${2*n+2} cm. Trumpesnis pagrindas ${n} cm. Koks ilgesnio pagrindo ilgis centimetrais?`, n+2, "Iš sumos atimk trumpesnį pagrindą.", `Ilgesnis pagrindas: ${2*n+2} − ${n} = `),
    apply: n => task(`Vienas trapecijos kampas yra ${60+5*n}°. Kiek laipsnių turi kampas prie tos pačios šoninės kraštinės kito galo?`, 120-5*n, "Šiuos du kampus sudėję gausime 180°.", `Kitas kampas: 180 − ${60+5*n} = `),
    bridge: n => task(`Trapecijos kampas yra ${100+5*n}°. Kiek laipsnių turi kampas prie kito tos pačios šoninės kraštinės galo?`, 80-5*n, "Šie du kampai sudaro 180°.", `Kitas kampas: 180 − ${100+5*n} = `),
    finish: n => task(`Trapecijos perimetras yra ${3*n+9} cm. Pagrindai yra ${n} ir ${n+4} cm, viena šoninė kraštinė 5 cm. Kiek centimetrų yra kita šoninė kraštinė?`, n, "Iš perimetro atimk trijų žinomų kraštinių ilgius.", `Trijų kraštinių suma: ${n} + ${n+4} + 5 = ${2*n+9} cm. Lieka ${3*n+9} − ${2*n+9} = `),
  }),
  "daugiakampiai-10": geometryLesson("Lygiašonė ir stačioji trapecijos", "Kaip atskirti dvi ypatingas trapecijas?", "Lygiašonės trapecijos šoninės kraštinės lygios, kaip ir kampai prie to paties pagrindo. Stačiojoje trapecijoje viena šoninė kraštinė statmena abiem pagrindams ir rodo aukštį.", [
    (n) => task(`Lygiašonės trapecijos viena šoninė kraštinė ${lt(n+2)} cm. Kiek centimetrų yra kita?`, n+2, "Žiūrėk į lygias šonines kraštines.", `Abi vienodo ilgio. Atsakymas – `),
    (n) => task(`Stačiosios trapecijos vienas nestatus kampas ${lt(40+n)}°. Koks kitas nestatus kampas laipsniais?`, 140-n, "Du statūs kampai kartu užima 180° iš 360°.", `Likusiems tenka 180°. Skaičiuojame: 180 − ${lt(40+n)} = `),
    (n) => task(`Lygiašonės trapecijos perimetras ${lt(4*n+6)} cm, pagrindai ${lt(n)} ir ${lt(n+6)} cm. Kiek centimetrų yra viena šoninė kraštinė?`, n, "Atimk abu pagrindus ir dalyk likutį pusiau.", `Abiem šoninėms lieka ${lt(2*n)} cm. Viena: ${lt(2*n)} : 2 = `),
  ], {
    warmup: n => task(`Stačiosios trapecijos šoninė kraštinė, statmena pagrindams, yra ${n} cm. Koks trapecijos aukštis centimetrais?`, n, "Aukštis matuojamas statmenai pagrindams.", `Ši kraštinė kartu yra aukštinė. Ilgis centimetrais – `),
    recall: n => task(`Lygiašonės trapecijos šoninės kraštinės ilgis ${n} cm. Kokia abiejų šoninių kraštinių ilgių suma centimetrais?`, 2*n, "Abi šoninės kraštinės vienodo ilgio.", `Sudėk: ${n} + ${n} = `),
    variation: n => task(`Lygiašonės trapecijos kampas prie ilgesniojo pagrindo yra ${50+n}°. Kiek laipsnių turi kitas kampas prie to paties pagrindo?`, 50+n, "Lygiašonės trapecijos kampai prie to paties pagrindo yra lygūs.", `Antrojo kampo dydis laipsniais – `),
    apply: n => task(`Lygiašonės trapecijos abu kampai prie trumpesniojo pagrindo kartu sudaro ${200+10*n}°. Kiek laipsnių turi vienas iš jų?`, 100+5*n, "Abu kampai lygūs.", `Padalyk sumą pusiau: ${200+10*n} : 2 = `),
    bridge: n => task(`Lygiašonės trapecijos pagrindai ${n} ir ${n+4} cm. Viena šoninė kraštinė 4 cm. Koks perimetras centimetrais?`, 2*n+12, "Abi šoninės kraštinės lygios.", `Sudėk visas keturias kraštines: ${n} + ${n+4} + 4 + 4 = `),
  }),
  "daugiakampiai-11": geometryLesson("Daugiakampių postūmis koordinačių plokštumoje", "Kaip perkelti piešinį langeliais jo neiškreipiant?", "Visas viršūnes pastumk vienodai. Judant į dešinę didėja x, į viršų – y. Forma, kraštinių ilgiai ir kampai išlieka.", [
    (n) => task(`A(${lt(n)}; 2) pastumtas 3 vienetus į dešinę. Kokia nauja x koordinatė?`, n+3, "Horizontalus judesys keičia x.", `${lt(n)} + 3 = `),
    (n) => task(`B(4; −${lt(n)}) pastumtas 5 vienetus žemyn. Kokia nauja y koordinatė?`, -n-5, "Judant žemyn y mažėja.", `−${lt(n)} − 5 = `),
    (n) => task(`Po postūmio A(2; 1) tapo A′(${lt(n+2)}; 4). Taip pat perkelta B(−3; 2). Kokia nauja B taško x koordinatė?`, n-3, "Iš A koordinačių rask horizontalų poslinkį.", `Į dešinę paslinkta ${lt(n)} vienetų. Nauja x koordinatė: −3 + ${lt(n)} = `),
  ], {
    warmup: n => task(`Trikampio viršūnė A(1; ${n}) pastumta 2 vienetus aukštyn. Kokia nauja y koordinatė?`, n+2, "Judant aukštyn y didėja.", `Nauja koordinatė: ${n} + 2 = `),
    recall: n => task(`Kvadrato viršūnė B(${n}; 2) pastumta tik aukštyn. Kokia nauja x koordinatė?`, n, "Judant tik vertikaliai x nesikeičia.", `x koordinatė liko ta pati: x = `),
    variation: n => task(`Kvadrato viršūnė C(${n}; 1) pastumta 4 vienetus kairėn ir 2 aukštyn. Kokia nauja x koordinatė?`, n-4, "Judėjimas aukštyn x reikšmės nekeičia.", `Atimk horizontalaus poslinkio ilgį: ${n} − 4 = `),
    apply: n => task(`Taškas A(1; ${n}) pastumtas 2 vienetus į dešinę ir 4 žemyn. Kokia nauja y koordinatė?`, n-4, "Poslinkis į dešinę y nekeičia.", `Žemyn judame 4 vienetus: ${n} − 4 = `),
    bridge: n => task(`Trikampio viršūnė A(2; 3) po postūmio tapo A′(2; ${n+3}). Kiek vienetų aukštyn pastumta viršūnė B?`, n, "Visos viršūnės pastumiamos vienodai.", `Palygink taško A senąją ir naująją y koordinates: ${n+3} − 3 = `),
  }),
};
