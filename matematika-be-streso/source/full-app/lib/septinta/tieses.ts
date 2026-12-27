import { geometryLesson } from './geo-lesson';
import { lt, task } from './lesson';

export default {
  "tieses-1": geometryLesson("6.1. Taškas ir tiesė", "Ką galima išmatuoti ant liniuotės?", "Atkarpa turi du galus, todėl turi ilgį. Tiesę įsivaizduok pratęstą į abi puses be galo. Jei taškas yra tarp abiejų galų, dviejų dalių ilgiai sudaro visą atkarpą.", [
    (n) => task(`B yra tarp A ir C. AB = ${lt(n)} cm, BC = 4 cm. Kiek centimetrų yra AC?`, n+4, "Sudėk gretimas dalis.", `AC = ${lt(n)} + 4 = `),
    (n) => task(`M yra atkarpos AB vidurys. AB = ${lt(2*n)} cm. Kiek centimetrų yra MB?`, n, "Vidurys dalija atkarpą pusiau.", `MB = ${lt(2*n)} : 2 = `),
    (n) => task(`Tiesėje A yra ties −${lt(n)}, B ties ${lt(n+6)}. Ties kokiu skaičiumi yra AB vidurys?`, 3, "Nuo kairiojo galo nueik pusę atstumo.", `Ilgis ${lt(2*n+6)}, pusė ${lt(n+3)}. Vidurys: −${lt(n)} + ${lt(n+3)} = `),
  ], {
    warmup: n => task(`Taškas K yra tarp L ir M. LM = ${n+6} cm, LK = 6 cm. Kiek centimetrų yra KM?`, n, "Iš viso ilgio atimk žinomą dalį.", `KM = ${n+6} − 6 = `),
    recall: n => task(`Liniuotėje taškas A yra ties 1 cm, taškas B ties ${n+1} cm. Kiek centimetrų yra AB?`, n, "Atimk mažesnį rodmenį iš didesnio.", `AB = ${n+1} − 1 = `),
    variation: n => task(`N yra atkarpos CD vidurys. ND = ${n} cm. Koks CD ilgis centimetrais?`, 2*n, "Abi atkarpos pusės lygios.", `CD = ${n} + ${n} = `),
    apply: n => task(`Taškai A, B, C ir D yra vienoje tiesėje tokia eilės tvarka. AB = 2 cm, BC = ${n} cm, CD = 3 cm. Kiek centimetrų yra AD?`, n+5, "Sudėk visas tris atkarpas.", `AD = 2 + ${n} + 3 = `),
    bridge: n => task(`Skaičių tiesėje A yra ties −${n}, B yra ties 2. Koks atstumas nuo A iki B vienetais?`, n+2, "Pirmiausia nueik nuo taško A iki nulio.", `Iki nulio nueik ${n}, tada dar 2. AB = ${n} + 2 = `),
    finish: n => task(`Skaičių tiesėje A yra ties 2, B yra ties ${2*n+2}. Ties kokiu skaičiumi yra atkarpos AB vidurys?`, n+2, "Pusę atkarpos ilgio pridėk prie kairiojo taško koordinatės.", `AB = ${2*n+2} − 2 = ${2*n}. Vidurys yra ties 2 + ${2*n} : 2 = `),
  }),
  "tieses-2": geometryLesson("6.2. Susikertančiosios tiesės", "Ką pastebi žiūrėdamas į prasivėrusias žirkles?", "Priešingi kampai tiesių sankirtoje vadinami kryžminiais ir yra lygūs. Gretutiniai kampai sudaro ištiestinį kampą, todėl jų suma 180°.", [
    (n) => task(`Dvi tiesės kertasi. Vienas kampas ${lt(40+n)}°. Kiek laipsnių turi jo kryžminis kampas?`, 40+n, "Žiūrėk į kampą priešais.", `Kryžminiai kampai lygūs. Atsakymas – `),
    (n) => task(`Vienas gretutinis kampas ${lt(50+n)}°. Kiek laipsnių turi kitas?`, 130-n, "Abu sudaro pusę apsisukimo.", `180 − ${lt(50+n)} = `),
    (n) => task(`Dviejų kryžminių kampų suma ${lt(4*n)}°. Kiek laipsnių turi vieno jų gretutinis kampas?`, 180-2*n, "Pirma padalyk sumą pusiau.", `Vienas kryžminis kampas ${lt(2*n)}°. Gretutinis: 180 − ${lt(2*n)} = `),
  ], {
    warmup: n => task(`Tiesėms susikirtus susidarė ${110+n}° kampas. Kiek laipsnių turi kampas tiesiai priešais jį?`, 110+n, "Priešingi kampai yra kryžminiai.", `Kryžminiai kampai lygūs. Ieškomo kampo dydis laipsniais – `),
    recall: n => task(`Du gretutiniai kampai kartu sudaro 180°. Vienas yra ${100+5*n}°. Kiek laipsnių trūksta iki 180°?`, 80-5*n, "Atimk duotą kampą iš 180°.", `Kitas kampas: 180 − ${100+5*n} = `),
    variation: n => task(`Tiesės kertasi. Vienas kampas yra ${30+n}°. Kokia jo ir jam kryžminio kampo suma laipsniais?`, 2*(30+n), "Abu kampai vienodo dydžio.", `Sudėk abu dydžius: ${30+n} + ${30+n} = `),
    apply: n => task(`Kertantis dviem tiesėms susidarė ${40+5*n}° kampas. Kiek laipsnių turi kiekvienas iš dviejų jam gretutinių kampų?`, 140-5*n, "Abu ieškomi kampai yra lygūs.", `Kartu su duotu kampu kiekvienas sudaro 180°: 180 − ${40+5*n} = `),
    bridge: n => task(`Dviejų kryžminių kampų suma yra ${100+10*n}°. Kiek laipsnių turi vienas iš jų?`, 50+5*n, "Sumą padalyk į dvi lygias dalis.", `Kampai lygūs, todėl ${100+10*n} : 2 = `),
  }),
  "tieses-3": geometryLesson("6.3. Lygiagrečiosios tiesės", "Kodėl sąsiuvinio eilutės nesusitinka?", "Vienoje plokštumoje lygiagrečios tiesės nesikerta. Statmenas atstumas tarp jų visur vienodas. Tiesė, statmena vienai iš dviejų lygiagrečių tiesių, statmena ir kitai.", [
    (n) => task(`Lygiagrečių linijų statmenas atstumas vienoje vietoje ${lt(n)} mm. Koks jis milimetrais kitoje vietoje?`, n, "Atstumą matuok statmenai.", `Statmens ilgis visur vienodas. Atsakymas – `),
    (n) => task(`Trys lygiagrečios linijos eina iš eilės. Gretimų linijų atstumai ${lt(n)} cm ir 4 cm. Kiek centimetrų skiria kraštines linijas?`, n+4, "Įsivaizduok vieną statmenį per visas linijas.", `Statmens dalys susideda: ${lt(n)} + 4 = `),
    (n) => task(`Lape nubrėžta ${lt(n+1)} lygiagrečių linijų. Tarp gretimų linijų po 3 mm. Kiek milimetrų skiria pirmą ir paskutinę?`, 3*n, "Tarpų vienu mažiau nei linijų.", `Yra ${lt(n)} tarpų. Atstumas: ${lt(n)} · 3 = `),
  ], {
    warmup: n => task(`Sąsiuvinyje tarp dviejų lygiagrečių linijų yra ${n} mm. Kiek milimetrų yra trumpiausias kelias nuo vienos iki kitos?`, n, "Trumpiausias kelias eina statmenai.", `Trumpiausio kelio ilgis sutampa su atstumu tarp lygiagrečių. Ilgis milimetrais – `),
    recall: n => task(`Sąsiuvinyje tarp gretimų lygiagrečių linijų yra ${n} mm. Kiek milimetrų skiria pirmąją liniją nuo trečiosios?`, 2*n, "Nuo pirmos iki trečios linijos yra du tarpai.", `Sudėk abu tarpus: ${n} + ${n} = `),
    variation: n => task(`Tiesė b eina tarp lygiagrečių tiesių a ir c ir yra joms lygiagreti. Tarp a ir c yra ${n+3} mm, tarp a ir b – 3 mm. Kiek milimetrų yra tarp b ir c?`, n, "Iš viso pločio atimk žinomą dalį.", `Atstumas tarp b ir c milimetrais: ${n+3} − 3 = `),
    apply: n => task(`Duotos dvi horizontalios tiesės y = 1 ir y = ${n+1}. Koks atstumas tarp jų vienetais?`, n, "Palygink tiesių aukščius.", `Atimk žemesnės tiesės y reikšmę: ${n+1} − 1 = `),
    bridge: n => task(`Tarp dviejų lygiagrečių tiesių yra ${2*n} cm. Trečia tiesė eina lygiagrečiai per patį vidurį. Kiek centimetrų ją skiria nuo pirmosios?`, n, "Susidarę du tarpai yra vienodi.", `Vieno tarpo plotis: ${2*n} : 2 = `),
    finish: n => task(`Lygiagrečių linijų skaičius lape – ${n+1}. Tarp gretimų linijų po 3 mm. Kiek milimetrų skiria pirmą ir paskutinę linijas?`, 3*n, "Tarpų vienu mažiau nei linijų.", `Tarpų skaičius – ${n}. Atstumas: ${n} · 3 = `),
  }),
  "tieses-4": geometryLesson("6.4. Dviejų tiesių lygiagretumo požymiai", "Kaip patikrinti lygiagretumą nepratęsiant linijų?", "Nubrėžk jas kertančią tiesę – kirstinę. Jei atitinkamieji kampai lygūs, tiesės lygiagrečios. Tą patį įrodo lygūs vidaus priešiniai kampai arba 180° sudarantys vidaus vienašaliai kampai.", [
    (n) => task(`Vienas atitinkamasis kampas ${lt(45+n)}°. Kokio dydžio turi būti kitas, kad tiesės būtų lygiagrečios? Rašyk laipsniais.`, 45+n, "Atitinkamieji kampai turi sutapti.", `Reikia tokio pat dydžio. Atsakymas – `),
    (n) => task(`Vienas vidaus vienašalis kampas ${lt(60+n)}°. Kiek laipsnių turėtų būti kitas, kad tiesės būtų lygiagrečios?`, 120-n, "Ieškok papildinio iki 180°.", `180 − ${lt(60+n)} = `),
    (n) => task(`Vidaus priešiniai kampai yra (2x + 4)° ir ${lt(2*n+4)}°. Koks x užtikrina lygiagretumą?`, n, "Sulygink kampų dydžius.", `2x + 4 = ${lt(2*n+4)}. Todėl x = ${lt(2*n)} : 2 = `),
  ], {
    warmup: n => task(`Vienas vidaus priešinis kampas yra ${100+n}°. Kiek laipsnių turi būti kitas, kad tiesės būtų lygiagrečios?`, 100+n, "Palygink vidaus priešinius kampus.", `Lygiagretumui reikia lygių kampų. Ieškomo kampo dydis laipsniais – `),
    recall: n => task(`Vienas atitinkamasis kampas yra ${80+n}°, kitas – x°. Koks turi būti x, kad tiesės būtų lygiagrečios?`, 80+n, "Kad tiesės būtų lygiagrečios, atitinkamieji kampai turi būti lygūs.", `Sulyginę gauname x = `),
    variation: n => task(`Vienas atitinkamasis kampas yra ${60+n}°, kitas – 60°. Kiek laipsnių reikia padidinti mažesnįjį, kad kampai būtų lygūs?`, n, "Rask kampų skirtumą.", `Kad atitinkamieji kampai būtų lygūs, trūksta ${60+n} − 60 = `),
    apply: n => task(`Vienas vidaus priešinis kampas yra ${60+2*n}°, o kitas (60 + x)°. Koks turi būti x, kad tiesės būtų lygiagrečios?`, 2*n, "Vidaus priešinius kampus sulygink.", `60 + x = ${60+2*n}. Atimk 60: x = ${60+2*n} − 60 = `),
    bridge: n => task(`Vidaus vienašalių kampų suma yra ${180-n}°. Kiek laipsnių trūksta iki sumos, rodančios, kad tiesės lygiagrečios?`, n, "Reikalinga suma yra 180°.", `Skirtumas laipsniais: 180 − ${180-n} = `),
  }),
  "tieses-5": geometryLesson("6.5. Kampų, susidariusių dvi lygiagrečiąsias tieses perkirtus kirstine, savybės", "Kur kitoje sankryžoje pasikartoja pirmasis kampas?", "Kirstinė yra tarsi kelias per dvi lygiagrečias gatves. Abiejose sankryžose tokią pat padėtį užimantys kampai lygūs. Gretimo kampo dydį gausi atėmęs iš 180°.", [
    (n) => task(`Kirstinė kerta lygiagretes. Vienas kampas ${lt(30+n)}°. Kiek laipsnių turi jo atitinkamasis kampas?`, 30+n, "Rask tą pačią padėtį antroje sankirtoje.", `Atitinkamieji kampai lygūs. Atsakymas – `),
    (n) => task(`Vienas vidaus vienašalis kampas ${lt(100+n)}°. Kiek laipsnių turi kitas?`, 80-n, "Abu kartu sudaro 180°.", `180 − ${lt(100+n)} = `),
    (n) => task(`Iš aštuonių kampų vienas smailusis yra ${lt(40+n)}°. Kokia dviejų bukųjų kampų suma laipsniais?`, 2*(140-n), "Pirma rask vieną bukąjį kampą.", `Vienas bukasis ${lt(140-n)}°. Du kartu: 2 · ${lt(140-n)} = `),
  ], {
    warmup: n => task(`Kirstinė kerta dvi lygiagretes. Vienas vidaus priešinis kampas yra ${110+n}°. Kiek laipsnių turi kitas?`, 110+n, "Tai kampai tarp tiesių skirtingose kirstinės pusėse.", `Vidaus priešiniai kampai lygūs. Ieškomo kampo dydis laipsniais – `),
    recall: n => task(`Kirstinė kerta dvi lygiagretes. Vienas smailusis kampas ${30+5*n}°. Kiek laipsnių turi kitas smailusis kampas?`, 30+5*n, "Visi keturi smailieji kampai lygūs.", `Kiekvieno smailiojo kampo dydis laipsniais – `),
    core: n => task(`Kirstinė kerta dvi lygiagretes. Vienas vidaus vienašalis kampas yra ${100+n}°. Kiek laipsnių turi kitas?`, 80-n, "Abu kartu sudaro 180°.", `Kito kampo dydis: 180 − ${100+n} = `),
    variation: n => task(`Kirstinė kerta dvi lygiagretes. Vienas smailusis kampas yra ${50+n}°. Kiek laipsnių turi kiekvienas bukasis kampas?`, 130-n, "Greta smailiojo kampo yra bukasis.", `Visi bukieji kampai lygūs. Vieno kampo dydis: 180 − ${50+n} = `),
    apply: n => task(`Kirstinė kerta dvi lygiagretes. Vienas bukasis kampas ${100+5*n}°. Kiek laipsnių turi smailusis kampas?`, 80-5*n, "Rask gretutinį kampą.", `Gretutiniai kampai kartu sudaro 180°: 180 − ${100+5*n} = `),
    bridge: n => task(`Kirstinė kerta dvi lygiagretes. Dviejų atitinkamųjų kampų suma yra ${100+10*n}°. Kiek laipsnių turi vienas iš jų?`, 50+5*n, "Atitinkamieji kampai vienodi.", `Vieno kampo dydis: ${100+10*n} : 2 = `),
    finish: n => task(`Kirstinė kerta dvi lygiagretes. Vienas smailusis kampas yra ${40+n}°. Kokia dviejų bukųjų kampų suma laipsniais?`, 2*(140-n), "Rask vieną bukąjį kampą ir padvigubink jo dydį.", `Vienas bukasis kampas yra 180° − ${40+n}° = ${140-n}°. Abu kartu: 2 · ${140-n} = `),
  }),
};
