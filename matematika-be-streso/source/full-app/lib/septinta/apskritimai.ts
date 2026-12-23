import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "apskritimai-1": geometryLesson("Apskritimas, spindulys, styga ir skersmuo", "Kur baigiasi kelias nuo rato centro iki padangos?", "Apskritimas yra krašto linija. Nuo centro iki jos eina spindulys. Du krašto taškus jungianti atkarpa yra styga. Jei ji eina per centrą, tai skersmuo, kurį sudaro du spinduliai.", [
    (n) => task(`Rato spindulys ${lt(n)} cm. Koks skersmuo centimetrais?`, 2*n, "Skersmuo eina per centrą iki priešingo krašto.", `d = 2 · ${lt(n)} = `),
    (n) => task(`Apvalaus lango skersmuo ${lt(2*n+4)} cm. Koks spindulys centimetrais?`, n+2, "Nuo centro iki krašto – pusė skersmens.", `r = ${lt(2*n+4)} : 2 = `),
    (n) => task(`Vieno centro apskritimų skersmenys ${lt(4*n)} ir ${lt(2*n)} cm. Kiek centimetrų tarp jų kraštų einant tuo pačiu spinduliu?`, n, "Palygink spindulius.", `Spinduliai ${lt(2*n)} ir ${lt(n)} cm. Skirtumas: ${lt(2*n)} − ${lt(n)} = `),
  ], {
    warmup: n => task(`Per apskritimo centrą einančios stygos ilgis yra ${n} cm. Koks apskritimo skersmuo centimetrais?`, n, "Skersmuo yra styga, kuri eina per centrą.", `Duotoji styga yra skersmuo. Jo ilgis centimetrais – `),
    recall: n => task(`Taškas O yra apskritimo centras. A ir B yra ant apskritimo. OA = ${n} cm. Koks OB ilgis centimetrais?`, n, "Atkarpos OA ir OB yra spinduliai.", `Visi spinduliai lygūs. OB = OA = `),
    variation: n => task(`Apskritimo spindulys yra ${n} cm. Koks ilgiausios stygos ilgis centimetrais?`, 2*n, "Ilgiausia styga eina per apskritimo centrą.", `Ilgiausia styga yra skersmuo: 2 · ${n} = `),
    apply: n => task(`Ilgiausia apskritimo styga yra ${2*n+2} cm. Koks spindulys centimetrais?`, n+1, "Ilgiausia styga yra skersmuo.", `Padalyk skersmenį pusiau: ${2*n+2} : 2 = `),
    bridge: n => task(`Vieno apskritimo spindulys ${n+4} cm, kito – 3 cm. Keliais centimetrais skiriasi jų skersmenys?`, 2*n+2, "Palygink dvigubus spindulius.", `Skersmenys yra ${2*n+8} ir 6 cm. Skirtumas: ${2*n+8} − 6 = `),
  }),
  "apskritimai-2": geometryLesson("Apskritimo ilgis", "Kiek nurieda ratas per vieną apsisukimą?", "Pažymėk tašką ant padangos. Jam vėl palietus žemę ratas nuriedėjo visą krašto ilgį. Apskritimo ilgis C = πd = 2πr. Apytiksliam skaičiavimui imk užduotyje nurodytą π vertę.", [
    (n) => task(`Skersmuo ${lt(n)} cm. Įrašyk daugiklį formulėje C = □π cm.`, n, "Naudok C = πd.", `Daugiklis prie π lygus skersmeniui. Atsakymas – `),
    (n) => task(`Spindulys ${lt(n)} cm. Koks apskritimo ilgis centimetrais, jei π ≈ 3,14?`, 6.28*n, "Iš pradžių rask skersmenį.", `d = ${lt(2*n)} cm. Apskaičiuojame apytikslį ilgį: ${lt(2*n)} · 3,14 = `),
    (n) => task(`Rato spindulys ${lt(n)} cm. Kiek centimetrų jis nurieda per tris apsisukimus? Imk π ≈ 3,14.`, 18.84*n, "Vieno apsisukimo kelią patrigubink.", `Per apsisukimą apie ${lt(6.28*n)} cm. Per tris: ${lt(6.28*n)} · 3 = `),
  ], {
    warmup: n => task(`Apskritimo spindulys ${n} cm. Koks skaičius turi būti langelyje? C = □π cm.`, 2*n, "Skersmuo yra dvigubas spindulys.", `C = 2πr. Skaičius prie π yra 2 · ${n} = `),
    recall: n => task(`Per vieną apsisukimą ratas nurieda ${10*n} cm. Koks rato apskritimo ilgis centimetrais?`, 10*n, "Vienas apsisukimas atitinka vieną apskritimo ilgį.", `Apskritimo ilgis sutampa su duotu keliu. Ilgis centimetrais – `),
    core: n => task(`Apskritimo ilgis yra ${n}π cm. Koks jo skersmuo centimetrais?`, n, "Visą ilgį padalyk iš π.", `C = πd. Vadinasi, d = ${n}π : π = `),
    variation: n => task(`Apskritimo ilgis ${2*n}π cm. Koks spindulys centimetrais?`, n, "Skaičius prie π rodo skersmenį centimetrais.", `Skersmuo ${2*n} cm. Spindulys: ${2*n} : 2 = `),
    apply: n => task(`Per du apsisukimus ratas nurieda ${20*n} cm. Koks jo apskritimo ilgis centimetrais?`, 10*n, "Vieno apsisukimo kelią rask dalydamas iš dviejų.", `C = ${20*n} : 2 = `),
    bridge: n => task(`Skersmuo yra ${n-2} cm. Apskaičiuok apskritimo ilgį centimetrais. Imk π ≈ 3,14.`, 3.14*(n-2), "Skersmenį padaugink iš 3,14.", `C ≈ 3,14 · ${n-2} = `),
    finish: n => task(`Rato spindulys yra ${n} cm. Kiek centimetrų jis nurieda per du apsisukimus? Kelias yra □π cm. Įrašyk tik skaičių vietoj □.`, 4*n, "Vienas apsisukimas – vienas apskritimo ilgis.", `C = 2 · ${n} · π = ${2*n}π cm. Dviejų apsisukimų kelio daugiklis: 2 · ${2*n} = `),
  }),
  "apskritimai-3": geometryLesson("Apskritimo lankas ir jo ilgis", "Kiek rato krašto nueisi apsukęs ketvirtį rato?", "Lankas yra apskritimo dalis tarp dviejų taškų. Centro kampas pasako, kurią 360° posūkio dalį įveikei. Tokia pati dalis tenka ir apskritimo ilgiui.", [
    (n) => task(`Apskritimo ilgis ${lt(2*n)} cm. Koks puslankio ilgis centimetrais?`, n, "Pusei rato tenka pusė ilgio.", `${lt(2*n)} : 2 = `),
    (n) => task(`Apskritimo ilgis ${lt(8*n)} cm. Koks 90° lanko ilgis centimetrais?`, 2*n, "90° yra ketvirtadalis viso posūkio.", `${lt(8*n)} : 4 = `),
    (n) => task(`Iš ${lt(12*n)} cm ilgio apskritimo išskirtas ${lt(n)} cm lankas. Koks jo centro kampas laipsniais?`, 30, "Rask, kurią ilgio dalį sudaro lankas.", `Lankas sudaro 1/12 viso ilgio. Kampas: 360 : 12 = `),
  ], {
    warmup: n => task(`Puslankio ilgis ${n} cm. Koks viso apskritimo ilgis centimetrais?`, 2*n, "Du puslankiai sudaro visą apskritimą.", `Visas ilgis: 2 · ${n} = `),
    recall: n => task(`Apskritimo ilgis ${n+10} cm. Vieno lanko ilgis 10 cm. Koks likusio lanko ilgis centimetrais?`, n, "Abu lankai kartu sudaro visą apskritimą.", `Likutis: ${n+10} − 10 = `),
    variation: n => task(`Ketvirtadalis apskritimo yra ${n} cm ilgio lankas. Koks viso apskritimo ilgis centimetrais?`, 4*n, "Keturios tokios dalys sudaro visą apskritimą.", `Apskritimo ilgis: 4 · ${n} = `),
    apply: n => task(`Viso apskritimo ilgis ${3*n} cm. Koks trečdalio apskritimo lanko ilgis centimetrais?`, n, "Visą ilgį padalyk į tris lygias dalis.", `Vienos dalies ilgis: ${3*n} : 3 = `),
    bridge: n => task(`Apskritimo ilgis ${6*n} cm. Koks lanko, atitinkančio 60° centro kampą, ilgis centimetrais?`, n, "Kiek kartų 60° telpa į 360°?", `360 : 60 = 6. Lankas sudaro šeštadalį apskritimo: ${6*n} : 6 = `),
    finish: n => task(`Apskritimo ilgis ${4*n} cm. Kiek centimetrų sudaro didysis lankas, jei mažasis atitinka 90° kampą?`, 3*n, "Visą ratą sudaro 360°. Iki jo trūksta ketvirčio.", `90° lanko ilgis ${4*n} : 4 = ${n} cm. 270° lanko ilgis: ${4*n} − ${n} = `),
  }),
  "apskritimai-4": geometryLesson("Skritulys ir jo dalių plotas", "Kuo skiriasi picos kraštas ir visa pica?", "Kraštas yra apskritimas, užpildyta sritis – skritulys. Jo plotas S = πr². Išpjova su 90° centro kampu užima ketvirtį ploto, nes keturios tokios dalys užpildo visą picą.", [
    (n) => task(`Spindulys ${lt(n)} cm. Įrašyk skritulio ploto daugiklį: S = □π cm².`, n*n, "Spindulį pakelk kvadratu.", `Daugiklis: ${lt(n)} · ${lt(n)} = `),
    (n) => task(`Skersmuo ${lt(2*n)} cm. Koks skritulio plotas cm², jei π ≈ 3,14?`, 3.14*n*n, "Pirmiausia rask spindulį.", `Spindulys ${lt(n)} cm. Plotas apytiksliai: 3,14 · ${lt(n*n)} = `),
    (n) => task(`Ketvirčio skritulio spindulys ${lt(2*n)} cm. Koks daugiklis prie π jo plote, išreikštame cm²?`, n*n, "Visą skritulio plotą dalyk iš keturių.", `Visas plotas ${lt(4*n*n)}π cm². Ketvirčio ploto daugiklis: ${lt(4*n*n)} : 4 = `),
  ], {
    warmup: n => task(`Skritulio plotas ${2*n} cm². Koks pusės skritulio plotas cm²?`, n, "Sudėję du vienodus pusės skritulio plotus gautume visą plotą.", `Pusė ploto: ${2*n} : 2 = `),
    recall: n => task(`Pusės skritulio plotas ${n} cm². Koks viso skritulio plotas cm²?`, 2*n, "Sudėk dviejų pusių plotus.", `Viso skritulio plotas: ${n} + ${n} = `),
    core: n => task(`Skritulio skersmuo ${2*n} cm. Koks jo plotas? Įrašyk skaičių vietoj □ formulėje S = □π cm².`, n*n, "Pirma rask spindulį, tada pakelk jį kvadratu.", `Spindulys: ${2*n} : 2 = ${n} cm. Ploto daugiklis: ${n} · ${n} = `),
    variation: n => task(`Skritulio plotas ${4*n} cm². Koks 90° išpjovos plotas cm²?`, n, "90° sudaro ketvirtį viso posūkio.", `Ketvirtis ploto: ${4*n} : 4 = `),
    apply: n => task(`Skritulio ketvirčio plotas yra ${n} cm². Koks viso skritulio plotas cm²?`, 4*n, "Kiek ketvirčių sudaro visumą?", `Skritulį sudaro keturi ketvirčiai: 4 · ${n} = `),
    bridge: n => task(`Skritulio spindulys ${n} cm. Koks dviejų tokių skritulių bendras plotas? Įrašyk skaičių vietoj □ formulėje S = □π cm².`, 2*n*n, "Rask vieno skritulio plotą ir jį padvigubink.", `Vieno plotas: ${n} · ${n} · π = ${n*n}π cm². Dviejų plotų sumos daugiklis: 2 · ${n*n} = `),
    finish: n => task(`Skritulio spindulys ${2*n} cm. Koks ketvirčio skritulio plotas? Įrašyk skaičių vietoj □ formulėje S = □π cm².`, n*n, "Visą skritulio plotą dalyk iš keturių.", `Ketvirčiui r² dalijame iš 4. Galima iš pradžių spindulį padalyti iš 2: ${2*n} : 2 = ${n}. Daugiklis: ${n} · ${n} = `),
  }),
};
