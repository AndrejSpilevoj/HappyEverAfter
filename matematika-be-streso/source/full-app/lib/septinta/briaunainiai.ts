import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "briaunainiai-1": geometryLesson("Tiesės ir plokštumos erdvėje", "Koks trumpiausias kelias nuo lempos iki grindų?", "Grindis įsivaizduok kaip plokštumą. Atstumą iki jos matuojame statmenai. Dvi tiesės erdvėje gali susikirsti, būti lygiagrečios arba būti prasilenkiančios – nesikirsti ir negulėti vienoje plokštumoje.", [
    (n) => task(`Lempa yra ${lt(n)} dm statmenai virš grindų. Koks atstumas iki grindų decimetrais?`, n, "Imk statmens ilgį.", `Trumpiausias kelias eina statmenai. Atsakymas – `),
    (n) => task(`Grindų ir lubų plokštumas skiria ${lt(n+4)} dm. Lentyna yra ${lt(n)} dm virš grindų. Koks atstumas iki lubų decimetrais?`, 4, "Atimk lentynos aukštį.", `${lt(n+4)} − ${lt(n)} = `),
    (n) => task(`Dėžės aukštis ${lt(n)} cm. Skruzdėlė kyla statmena briauna, nueina 5 cm viršutine siena ir nusileidžia kita statmena briauna. Kiek centimetrų įveikia?`, 2*n+5, "Abi vertikalios briaunos jungia tas pačias lygiagrečias plokštumas.", `Kelias: ${lt(n)} + 5 + ${lt(n)} = `),
  ], {
    warmup: n => task(`Nuo taško iki plokštumos nubrėžtas ${n} cm statmuo ir ${n+2} cm pasviroji atkarpa. Koks atstumas nuo taško iki plokštumos centimetrais?`, n, "Atstumas matuojamas statmenai.", `Trumpiausia atkarpa yra statmuo. Atstumas centimetrais – `),
    recall: n => task(`Dėžutės ilgis ${n+2} cm, plotis ${n} cm, aukštis 2 cm. Koks briaunos, lygiagrečios trumpajai dugno kraštinei, ilgis centimetrais?`, n, "Palygink dvi dugno kraštines.", `Trumpesnė kraštinė yra ${n} cm. Jai lygiagrečios stačiakampės dėžutės briaunos ilgis centimetrais – `),
    core: n => task(`Aukštis nuo grindų iki lubų yra 26 dm. Šviestuvas kabo ${n} dm žemiau lubų. Kiek decimetrų nuo jo iki grindų?`, 26-n, "Iš kambario aukščio atimk atstumą iki lubų.", `Aukštis virš grindų: 26 − ${n} = `),
    variation: n => task(`Dvi horizontalios lentynos yra 3 dm ir ${n+3} dm aukštyje virš grindų. Koks atstumas tarp jų decimetrais?`, n, "Lentynos yra lygiagrečios. Palygink aukščius.", `Atstumas: ${n+3} − 3 = `),
    apply: n => task(`Trys lentynos yra lygiagrečios. Nuo apatinės iki vidurinės ${n} dm, nuo vidurinės iki viršutinės 3 dm. Koks atstumas tarp kraštinių lentynų decimetrais?`, n+3, "Visus atstumus matuok ta pačia statmena kryptimi.", `Sudėk abu tarpus: ${n} + 3 = `),
    bridge: n => task(`Dviem lygiagrečioms plokštumoms statmena atkarpa tarp jų yra ${2*n} cm. Koks atstumas nuo jos vidurio iki vienos plokštumos centimetrais?`, n, "Vidurio taškas yra vienodai nutolęs nuo abiejų plokštumų.", `Pusė statmens ilgio: ${2*n} : 2 = `),
  }),
  "briaunainiai-2": geometryLesson("Stačioji prizmė ir jos paviršius", "Ką iškirptum norėdamas sulankstyti dėžutę?", "Stačioji prizmė turi du vienodus daugiakampius pagrindus. Prie kiekvienos pagrindo kraštinės jungiasi stačiakampė šoninė siena. Išskleistų šonų bendras plotis lygus pagrindo perimetrui.", [
    (n) => task(`Prizmės pagrindas turi ${lt(n+2)} kraštines. Kiek ji turi šoninių sienų?`, n+2, "Kiekvienai pagrindo kraštinei tenka viena siena.", `Šoninių sienų tiek pat, kiek kraštinių. Atsakymas – `),
    (n) => task(`Stačiosios prizmės pagrindo perimetras ${lt(3*n)} cm, aukštis 4 cm. Koks šoninio paviršiaus plotas cm²?`, 12*n, "Išklotinės bendras plotis yra pagrindo perimetras.", `${lt(3*n)} · 4 = `),
    (n) => task(`Stačiosios prizmės pagrindas yra ${lt(n)} cm ir 3 cm kraštinių stačiakampis. Aukštis 5 cm. Koks viso paviršiaus plotas cm²?`, 16*n+30, "Prie šoninio ploto pridėk du pagrindus.", `Du pagrindai užima ${lt(6*n)} cm². Šonai 2 · (${lt(n)} + 3) · 5 = ${lt(10*n+30)} cm². Suma: ${lt(6*n)} + ${lt(10*n+30)} = `),
  ], {
    intro: n => task(`Prizmės pagrindo kraštinių skaičius yra ${n}. Kiek šoninių sienų turi prizmė?`, n, "Kiekvieną pagrindo kraštinę atitinka viena šoninė siena.", `Šoninių sienų skaičius lygus pagrindo kraštinių skaičiui. Atsakymas – `),
    warmup: n => task(`Prizmės šoninių sienų skaičius yra ${n}. Kiek iš viso sienų turi prizmė kartu su pagrindais?`, n+2, "Nepamiršk abiejų pagrindų.", `Pridėk du pagrindus: ${n} + 2 = `),
    recall: n => task(`Stačiosios prizmės vieno pagrindo plotas yra ${n} cm². Koks abiejų pagrindų plotas cm²?`, 2*n, "Prizmė turi du vienodus pagrindus.", `Abiejų plotas: 2 · ${n} = `),
    variation: n => task(`Stačiosios prizmės vienos stačiakampės šoninės sienos plotis ${n} cm, aukštis 3 cm. Koks tos sienos plotas cm²?`, 3*n, "Šoninė siena yra stačiakampis.", `Sienos plotas: ${n} · 3 = `),
    apply: n => task(`Stačiosios prizmės šoninio paviršiaus plotas ${8*n} cm². Pagrindo perimetras 8 cm. Koks prizmės aukštis centimetrais?`, n, "Šoninį plotą dalyk iš pagrindo perimetro.", `Aukštis: ${8*n} : 8 = `),
    bridge: n => task(`Stačiosios prizmės šoninio paviršiaus plotas ${4*n} cm², vieno pagrindo plotas ${n} cm². Koks viso paviršiaus plotas cm²?`, 6*n, "Pridėk abu pagrindus.", `Pagrindų plotas: 2 · ${n} = ${2*n} cm². Viso paviršiaus plotas: ${4*n} + ${2*n} = `),
  }),
  "briaunainiai-3": geometryLesson("Stačiosios prizmės tūris", "Kiek sluoksnių telpa dėžėje?", "Pagrindo plotas pasako, kiek vienetinių kubelių telpa pirmame sluoksnyje. Aukštis parodo tokių sluoksnių skaičių. Tūris V = pagrindo plotas · aukštis.", [
    (n) => task(`Pagrindo plotas ${lt(n)} cm², prizmės aukštis 4 cm. Koks tūris cm³?`, 4*n, "Daugink sluoksnio plotą iš aukščio.", `${lt(n)} · 4 = `),
    (n) => task(`Prizmės tūris ${lt(6*n)} cm³, pagrindo plotas 6 cm². Koks aukštis centimetrais?`, n, "Tūrį dalyk iš pagrindo ploto.", `${lt(6*n)} : 6 = `),
    (n) => task(`Prizmės pagrindas – statusis trikampis, kurio statiniai 4 ir ${lt(n)} cm. Prizmės aukštis 3 cm. Koks tūris cm³?`, 6*n, "Pirma rask trikampio plotą.", `Pagrindo plotas 4 · ${lt(n)} : 2 = ${lt(2*n)} cm². Tūris: ${lt(2*n)} · 3 = `),
  ], {
    warmup: n => task(`Stačiosios prizmės formos dėžutėje yra 2 kubelių sluoksniai. Kiekviename sluoksnyje kubelių skaičius yra ${n}. Kiekvieno kubelio tūris 1 cm³. Koks visų kubelių tūris cm³?`, 2*n, "Suskaičiuok abiejų sluoksnių kubelius.", `Vieno sluoksnio tūris ${n} cm³. Dviejų: 2 · ${n} = `),
    recall: n => task(`Stačiosios prizmės aukštis ${n} cm, pagrindo plotas 3 cm². Koks prizmės tūris cm³?`, 3*n, "Daugink pagrindo plotą iš aukščio.", `V = 3 · ${n} = `),
    variation: n => task(`Stačiosios prizmės tūris ${3*n} cm³, aukštis 3 cm. Koks pagrindo plotas cm²?`, n, "Tūrį dalyk iš prizmės aukščio.", `Pagrindo plotas: ${3*n} : 3 = `),
    apply: n => task(`Dviejų vienodų stačiųjų prizmių bendras tūris ${6*n} cm³. Koks vienos prizmės tūris cm³?`, 3*n, "Abiejų prizmių tūriai lygūs.", `Vienos prizmės tūris: ${6*n} : 2 = `),
    bridge: n => task(`Stačiosios prizmės pagrindas yra stačiakampis, kurio kraštinės 2 ir ${n} cm. Prizmės aukštis 4 cm. Koks tūris cm³?`, 8*n, "Pirmiausia apskaičiuok stačiakampio plotą.", `Pagrindas: 2 · ${n} = ${2*n} cm². Tūris: ${2*n} · 4 = `),
  }),
  "briaunainiai-4": geometryLesson("Piramidė ir jos sandara", "Kuo palapinė su viena viršūne skiriasi nuo dėžės?", "Piramidė turi vieną daugiakampį pagrindą. Kiekviena pagrindo kraštinė su viršūne sudaro trikampę šoninę sieną. Aukštinė leidžiasi nuo viršūnės statmenai į pagrindo plokštumą.", [
    (n) => task(`Piramidės pagrindas turi ${lt(n+2)} kraštines. Kiek yra šoninių trikampių?`, n+2, "Kiekviena pagrindo kraštinė priklauso vienai šoninei sienai.", `Šoninių trikampių tiek pat, kiek pagrindo kraštinių. Atsakymas – `),
    (n) => task(`Piramidės pagrindas turi ${lt(n+2)} viršūnes. Kiek briaunų turi visa piramidė?`, 2*(n+2), "Įskaičiuok pagrindo briaunas ir briaunas iki viršūnės.", `Pagrinde yra ${lt(n+2)} briaunos, į viršūnę eina dar tiek pat. Suma: 2 · ${lt(n+2)} = `),
    (n) => task(`Piramidė turi ${lt(n+4)} sienas, įskaitant pagrindą. Kiek iš viso jos briaunų?`, 2*(n+3), "Atimk vieną pagrindą.", `Lieka ${lt(n+3)} šoninės sienos. Tiek briaunų yra pagrinde ir tiek šonuose. Iš viso: 2 · ${lt(n+3)} = `),
  ], {
    intro: n => task(`Piramidės pagrindo kraštinių skaičius yra ${n}. Kiek piramidė turi šoninių trikampių?`, n, "Prie kiekvienos kraštinės yra vienas trikampis.", `Šoninių trikampių skaičius lygus pagrindo kraštinių skaičiui. Atsakymas – `),
    warmup: n => task(`Piramidės pagrindo viršūnių skaičius yra ${n}. Kiek viršūnių turi visa piramidė?`, n+1, "Prie pagrindo viršūnių pridėk viršūnę virš pagrindo.", `Iš viso: ${n} + 1 = `),
    recall: n => task(`Piramidės šoninių sienų skaičius yra ${n}. Kiek ji iš viso turi sienų?`, n+1, "Pridėk pagrindą.", `Sienų skaičius: ${n} + 1 = `),
    core: n => task(`Piramidės pagrindo viršūnių skaičius yra ${n}. Kiek briaunų iš viso turi piramidė?`, 2*n, "Įskaičiuok pagrindo briaunas ir briaunas iki viršūnės.", `Pagrinde ir šonuose briaunų yra po lygiai: ${n} + ${n} = `),
    variation: n => task(`Piramidės sienų skaičius kartu su pagrindu yra ${n+1}. Kiek kraštinių turi pagrindas?`, n, "Viena siena yra pagrindas. Kitos sienos – šoniniai trikampiai.", `Šoninių sienų ir pagrindo kraštinių yra po lygiai: ${n+1} − 1 = `),
    apply: n => task(`Piramidės viršūnių skaičius yra ${n+1}. Kiek šoninių briaunų eina į viršūnę virš pagrindo?`, n, "Iš visų viršūnių skaičiaus atimk vieną.", `Iš kiekvienos pagrindo viršūnės eina viena šoninė briauna: ${n+1} − 1 = `),
    bridge: n => task(`Piramidės briaunų skaičius yra ${2*n}. Kiek briaunų yra jos pagrinde?`, n, "Pusė briaunų yra pagrinde, kita pusė jungia jį su viršūne.", `Pagrindo briaunų skaičius: ${2*n} : 2 = `),
    finish: n => task(`Piramidės sienų skaičius kartu su pagrindu yra ${n+2}. Kiek iš viso briaunų turi ši piramidė?`, 2*(n+1), "Atimk pagrindą, tada padvigubink šoninių sienų skaičių.", `Šoninių sienų yra ${n+2} − 1 = ${n+1}. Briaunų: 2 · ${n+1} = `),
  }),
  "briaunainiai-5": geometryLesson("Taisyklingoji piramidė", "Kaip simetriškai uždengti kvadratinį pagrindą keturiais trikampiais?", "Taisyklingosios piramidės pagrindas yra taisyklingasis daugiakampis, šoninės sienos – lygūs lygiašoniai trikampiai. Šoninės sienos aukštinė vadinama apotema. Ji eina siena iki pagrindo kraštinės vidurio. Piramidės aukštinė eina viduje iki pagrindo centro. Tos pačios pagrindo formos, ploto ir aukščio prizmėje telpa trijų tokių piramidžių tūris. Todėl piramidės tūriui pagrindo plotą daugink iš aukščio ir dalyk iš trijų.", [
    (n) => task(`Piramidės pagrindo plotas ${lt(3*n)} cm², statmenas aukštis 4 cm. Koks piramidės tūris cm³?`, 4*n, "Pagrindo plotą daugink iš aukščio ir dalyk iš trijų.", `Tokio pat pagrindo ir aukščio prizmės tūris ${lt(12*n)} cm³. Piramidės tūris: ${lt(12*n)} : 3 = `),
    (n) => task(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${lt(2*n)} cm, apotema ${lt(2*n+1)} cm. Koks vienos šoninės sienos plotas cm²?`, n*(2*n+1), "Apotema yra šoninio trikampio aukštinė.", `${lt(2*n)} · ${lt(2*n+1)} : 2 = `),
    (n) => task(`Kvadratinės taisyklingosios piramidės pagrindo kraštinė ir apotema po ${lt(2*n)} cm. Koks viso paviršiaus plotas cm²?`, 12*n*n, "Prie keturių trikampių pridėk kvadratą.", `Pagrindas užima ${lt(4*n*n)} cm². Keturi trikampiai užima ${lt(8*n*n)} cm². Suma: ${lt(4*n*n)} + ${lt(8*n*n)} = `),
  ], {
    intro: n => task(`Taisyklingoji piramidė ir prizmė turi vienodus pagrindus bei vienodą aukštį. Prizmės tūris ${3*n} cm³. Koks piramidės tūris cm³?`, n, "Piramidės tūris yra trečdalis tokios prizmės tūrio.", `Dalijame iš trijų: ${3*n} : 3 = `),
    warmup: n => task(`Taisyklingosios keturkampės piramidės viena pagrindo kraštinė yra ${n} cm. Koks pagrindo perimetras centimetrais?`, 4*n, "Pagrindas yra kvadratas.", `Yra keturios vienodos kraštinės: 4 · ${n} = `),
    recall: n => task(`Taisyklingosios keturkampės piramidės pagrindo perimetras yra ${4*n} cm. Koks pagrindo kraštinės ilgis centimetrais?`, n, "Kvadrato kraštinės lygios.", `Viena kraštinė: ${4*n} : 4 = `),
    core: n => task(`Taisyklingosios keturkampės piramidės pagrindo kraštinė 4 cm, apotema ${n} cm. Koks vienos šoninės sienos plotas cm²?`, 2*n, "Apotema yra šoninio trikampio aukštinė.", `Trikampio plotas: 4 · ${n} : 2 = `),
    variation: n => task(`Taisyklingosios keturkampės piramidės vienos šoninės sienos plotas ${n} cm². Koks šoninio paviršiaus plotas cm²?`, 4*n, "Keturios šoninės sienos yra vienodi trikampiai.", `Šonų plotas: 4 · ${n} = `),
    apply: n => task(`Taisyklingosios keturkampės piramidės šoninio paviršiaus plotas ${8*n} cm². Koks vienos šoninės sienos plotas cm²?`, 2*n, "Keturios šoninės sienos vienodos.", `Vienos sienos plotas: ${8*n} : 4 = `),
    bridge: n => task(`Taisyklingosios piramidės pagrindas – kvadratas, kurio kraštinė ${n} cm. Piramidės aukštis 6 cm. Koks tūris cm³?`, 2*n*n, "Rask pagrindo plotą, daugink iš aukščio ir dalyk iš 3.", `Pagrindas: ${n} · ${n} = ${n*n} cm². Tūris: ${n*n} · 6 : 3 = `),
    finish: n => task(`Taisyklingosios keturkampės piramidės pagrindo kraštinė ${n} cm, vienos šoninės sienos plotas ${3*n} cm². Koks viso paviršiaus plotas cm²?`, n*n+12*n, "Prie kvadrato ploto pridėk keturių vienodų trikampių plotus.", `Pagrindas: ${n} · ${n} = ${n*n} cm². Šonai: 4 · ${3*n} = ${12*n} cm². Visas plotas: ${n*n} + ${12*n} = `),
  }),
};
