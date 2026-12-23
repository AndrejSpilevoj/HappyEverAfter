import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "sukiniai-1": geometryLesson("Ritinys", "Ką nubrėžtų durys, jei apsisuktų aplink vyrį visą ratą?", "Stačiakampiui sukantis apie jo kraštinę susidaro ritinys. Kraštinė prie sukimosi ašies tampa aukščiu. Atstumas nuo ašies iki priešingo krašto tampa pagrindo spinduliu.", [
    (n) => task(`Stačiakampis yra ${lt(n)} cm pločio ir 4 cm aukščio. Sukame apie vertikalią kraštinę. Koks ritinio spindulys centimetrais?`, n, "Matuok nuo ašies skersai stačiakampio.", `Nuo ašies iki tolimo krašto yra visas plotis. Atsakymas – `),
    (n) => task(`Stačiakampis sukamas apie ${lt(n+2)} cm kraštinę. Kita kraštinė ${lt(n)} cm. Koks ritinio skersmuo centimetrais?`, 2*n, "Kita kraštinė tampa spinduliu.", `r = ${lt(n)} cm. Skersmuo: 2 · ${lt(n)} = `),
    (n) => task(`Stačiakampio kraštinės ${lt(n)} ir ${lt(2*n)} cm. Sukimosi ašį pakeitus iš ilgosios kraštinės į trumpąją, kiek centimetrų padidėja skersmuo?`, 2*n, "Abiem atvejais rask atstumą iki ašies.", `Pirmas skersmuo ${lt(2*n)}, antras ${lt(4*n)} cm. Skirtumas: ${lt(4*n)} − ${lt(2*n)} = `),
  ], {
    warmup: n => task(`Stačiakampis sukamas apie ${n} cm kraštinę. Kita kraštinė yra 2 cm. Koks ritinio aukštis centimetrais?`, n, "Sukimosi ašis eina išilgai vienos kraštinės.", `Aukštį rodo kraštinė, apie kurią sukame. Aukštis centimetrais – `),
    recall: n => task(`Ritinio spindulys ${n} cm. Koks pagrindo skersmuo centimetrais?`, 2*n, "Skersmuo yra dvigubas spindulys.", `d = 2 · ${n} = `),
    variation: n => task(`Ritinio pagrindo skersmuo yra ${2*n} cm. Koks atstumas nuo sukimosi ašies iki pagrindo krašto centimetrais?`, n, "Rask pagrindo spindulį.", `Spindulys yra pusė skersmens: ${2*n} : 2 = `),
    apply: n => task(`Stačiakampio kraštinės yra ${n} cm ir ${n+4} cm. Sukame apie trumpesnę kraštinę. Koks ritinio spindulys centimetrais?`, n+4, "Spindulys matuojamas statmenai sukimosi ašiai.", `Ilgesnė kraštinė tampa spinduliu. Ilgis centimetrais – `),
    bridge: n => task(`Ritinys gautas sukant stačiakampį apie kraštinę. Jo aukštis yra ${n+2} cm, spindulys ${n} cm. Kokia abiejų skirtingų stačiakampio kraštinių ilgių suma centimetrais?`, 2*n+2, "Stačiakampio matmenys yra ritinio aukštis ir spindulys.", `Suma: ${n+2} + ${n} = `),
  }),
  "sukiniai-2": geometryLesson("Ritinio paviršiaus plotas ir tūris", "Kiek popieriaus reikia skardinės etiketei?", "Nuimta etiketė išsitiesia į stačiakampį. Jo ilgis yra pagrindo apskritimo ilgis, plotis – ritinio aukštis. Visam paviršiui dar pridėk abu skritulius. Tūriui pagrindo plotą daugink iš aukščio.", [
    (n) => task(`Ritinio pagrindo plotas ${lt(n)} cm², aukštis 5 cm. Koks tūris cm³?`, 5*n, "Daugink pagrindo plotą iš aukščio.", `${lt(n)} · 5 = `),
    (n) => task(`Spindulys ${lt(n)} cm, aukštis 3 cm. Koks daugiklis prie π ritinio šoninio paviršiaus plote cm²?`, 6*n, "Etiketės ilgis yra 2πr.", `Šoninis plotas 2π · ${lt(n)} · 3. Daugiklis: 2 · ${lt(n)} · 3 = `),
    (n) => task(`Ritinio spindulys ${lt(n)} cm, aukštis 4 cm. Koks daugiklis prie π viso paviršiaus plote cm²?`, 2*n*n+8*n, "Sudėk dviejų pagrindų ir etiketės plotus.", `Pagrindai sudaro ${lt(2*n*n)}π, šonas ${lt(8*n)}π cm². Daugiklių suma: ${lt(2*n*n)} + ${lt(8*n)} = `),
  ], {
    warmup: n => task(`Ritinio pagrindo plotas yra ${n} cm². Koks abiejų pagrindų bendras plotas cm²?`, 2*n, "Ritinio pagrindai – du vienodi skrituliai.", `Sudėk jų plotus: ${n} + ${n} = `),
    recall: n => task(`Ritinio šoną išskleidus gautas stačiakampis, kurio ilgis ${2*n} cm, plotis 3 cm. Koks ritinio šoninio paviršiaus plotas cm²?`, 6*n, "Rask stačiakampio plotą.", `Plotas: ${2*n} · 3 = `),
    variation: n => task(`Ritinio tūris ${4*n} cm³, aukštis 4 cm. Koks pagrindo plotas cm²?`, n, "Tūrį dalyk iš ritinio aukščio.", `Pagrindo plotas: ${4*n} : 4 = `),
    apply: n => task(`Ritinio tūris ${6*n} cm³, pagrindo plotas 6 cm². Koks ritinio aukštis centimetrais?`, n, "Padalyk tūrį iš pagrindo ploto.", `Aukštis: ${6*n} : 6 = `),
    bridge: n => task(`Ritinio spindulys ${n} cm, aukštis 2 cm. Įrašyk trūkstamą skaičių tūrio formulėje V = □π cm³.`, 2*n*n, "Pagrindo plotą padaugink iš aukščio.", `Pagrindo plotas: ${n} · ${n} · π = ${n*n}π cm². Tūrio daugiklis: ${n*n} · 2 = `),
    finish: n => task(`Ritinio spindulys 2 cm, aukštis ${n} cm. Koks viso paviršiaus plotas? Įrašyk skaičių vietoj □ formulėje S = □π cm².`, 8+4*n, "Prie šoninio paviršiaus pridėk dviejų pagrindų plotus.", `Pagrindų plotas: 2 · 2 · 2 · π = 8π cm². Šono plotas: 4π · ${n} = ${4*n}π cm². Daugiklis: 8 + ${4*n} = `),
  }),
  "sukiniai-3": geometryLesson("Kūgis", "Ką nubrėžtų besisukantis statusis trikampis?", "Sukant apie vieną statinį susidaro kūgis. Tas statinis tampa aukštine, kitas – pagrindo spinduliu. Įžambinė brėžia šoninį paviršių ir vadinama kūgio sudaromąja.", [
    (n) => task(`Trikampis sukamas apie 5 cm statinį. Kitas statinis ${lt(n)} cm. Koks kūgio spindulys centimetrais?`, n, "Spindulys eina nuo ašies iki pagrindo krašto.", `Kitas statinis yra atstumas nuo ašies iki krašto. Atsakymas – `),
    (n) => task(`Kūgio ašinio pjūvio trikampio pagrindas ${lt(2*n)} cm. Koks kūgio spindulys centimetrais?`, n, "Pjūvis per ašį apima visą skersmenį.", `r = ${lt(2*n)} : 2 = `),
    (n) => task(`Kūgio ašinio pjūvio lygiašonio trikampio perimetras ${lt(8*n)} cm, pagrindo skersmuo ${lt(2*n)} cm. Kokia sudaromoji centimetrais?`, 3*n, "Pjūvio šoninės kraštinės – dvi vienodos sudaromosios.", `Joms lieka ${lt(8*n)} − ${lt(2*n)} = ${lt(6*n)} cm. Viena: ${lt(6*n)} : 2 = `),
  ], {
    warmup: n => task(`Statusis trikampis sukamas apie ${n} cm statinį. Kitas statinis yra 2 cm. Koks kūgio aukštis centimetrais?`, n, "Kūgio aukštinė sutampa su sukimosi ašimi.", `Aukštį rodo statinys, apie kurį sukame. Aukštis centimetrais – `),
    recall: n => task(`Kūgio pagrindo spindulys yra ${n} cm. Koks pagrindo skersmuo centimetrais?`, 2*n, "Skersmuo yra du kartus ilgesnis už spindulį.", `d = 2 · ${n} = `),
    variation: n => task(`Trikampis sukamas apie vieną iš statinių. Jo įžambinė yra ${n+4} cm. Koks kūgio sudaromosios ilgis centimetrais?`, n+4, "Prisimink, kuri kraštinė brėžia kūgio šoną.", `Įžambinė tampa sudaromąja. Jos ilgis centimetrais – `),
    apply: n => task(`Kūgio ašinio pjūvio trikampio abi šoninės kraštinės kartu yra ${2*n+4} cm ilgio. Koks vienos sudaromosios ilgis centimetrais?`, n+2, "Šoninės kraštinės yra vienodos sudaromosios.", `Vienos ilgis: ${2*n+4} : 2 = `),
    bridge: n => task(`Statusis trikampis sukamas apie 2 cm statinį. Kitas statinis ${n} cm. Koks kūgio pagrindo skersmuo centimetrais?`, 2*n, "Antrasis statinis tampa spinduliu.", `Spindulys yra ${n} cm. Skersmuo: 2 · ${n} = `),
  }),
  "sukiniai-4": geometryLesson("Kūgio paviršiaus plotas ir tūris", "Kiek telpa į kūgį, palyginti su tokio pat aukščio ir pagrindo ritiniu?", "Trimis tokiais kūgiais vandens pripildytum ritinį. Todėl V = πr²h / 3. Šono išklotinė yra skritulio išpjova, kurios plotas πrl. Čia l – sudaromoji. Uždaram kūgiui dar reikia pagrindo.", [
    (n) => task(`Kūgio pagrindo plotas ${lt(3*n)} cm², aukštis 3 cm. Koks tūris cm³?`, 3*n, "Sandaugą padalyk iš trijų.", `${lt(3*n)} · 3 : 3 = `),
    (n) => task(`Kūgio spindulys ${lt(n)} cm, sudaromoji ${lt(n+4)} cm. Koks daugiklis prie π šoninio paviršiaus plote cm²?`, n*(n+4), "Šonui naudok πrl.", `Daugiklis: ${lt(n)} · ${lt(n+4)} = `),
    (n) => task(`Kūgio spindulys ${lt(n)} cm, sudaromoji ${lt(2*n)} cm. Koks daugiklis prie π viso paviršiaus plote cm²?`, 3*n*n, "Pridėk pagrindą prie šoninio ploto.", `Pagrindas ${lt(n*n)}π, šonas ${lt(2*n*n)}π cm². Daugiklių suma: ${lt(n*n)} + ${lt(2*n*n)} = `),
  ], {
    intro: n => task(`Kūgis ir ritinys turi vienodus pagrindus ir vienodą aukštį. Ritinio tūris yra ${3*n} cm³. Koks kūgio tūris cm³?`, n, "Kūgio tūris lygus trečdaliui ritinio tūrio.", `Kūgio tūris: ${3*n} : 3 = `),
    warmup: n => task(`Kūgio pagrindo plotas ${3*n} cm², aukštis 2 cm. Koks tūris cm³?`, 2*n, "Pagrindo plotą daugink iš aukščio ir dalyk iš 3.", `V = ${3*n} · 2 : 3 = `),
    recall: n => task(`Kūgio šoninio paviršiaus plotas ${n+3} cm², pagrindo plotas 3 cm². Koks viso paviršiaus plotas cm²?`, n+6, "Kūgis turi tik vieną pagrindą.", `Visas plotas: ${n+3} + 3 = `),
    core: n => task(`Kūgio spindulys 2 cm, sudaromoji ${n} cm. Koks šoninio paviršiaus plotas? Įrašyk skaičių vietoj □ formulėje S = □π cm².`, 2*n, "Skaičius prie π yra spindulio ir sudaromosios ilgių sandauga.", `Šoninio paviršiaus plotas yra πrl. Daugiklis: 2 · ${n} = `),
    variation: n => task(`Kūgio tūris yra ${2*n} cm³. Koks tokio pat pagrindo ir aukščio ritinio tūris cm³?`, 6*n, "Ritinio tūris tris kartus didesnis.", `Ritinio tūris: 3 · ${2*n} = `),
    apply: n => task(`Kūgio spindulys yra ${n} cm. Įrašyk trūkstamą skaičių pagrindo ploto formulėje S = □π cm².`, n*n, "Kūgio pagrindas yra skritulys.", `Skritulio plotas πr², todėl daugiklis: ${n} · ${n} = `),
    bridge: n => task(`Kūgio spindulys yra ${n} cm, aukštis 6 cm. Įrašyk trūkstamą skaičių tūrio formulėje V = □π cm³.`, 2*n*n, "Pagrindo plotą daugink iš aukščio ir dalyk iš trijų.", `Pagrindo plotas: ${n} · ${n} · π = ${n*n}π cm². Daugiklis: ${n*n} · 6 : 3 = `),
  }),
};
