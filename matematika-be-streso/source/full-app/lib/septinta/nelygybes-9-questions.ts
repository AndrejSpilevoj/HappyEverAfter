function question(expression: string, answer: string | number, hint: string, solution: string) {
  return { expression, answer: String(answer), hint, solution };
}

function round(n: number) {
  return [
    question(`Kuris iš skaičių ${n-1}, ${n} ir ${n+2} tenkina abi nelygybes x ≥ ${n} ir x < ${n+2}?`, n,
      'Kiekvieną skaičių palygink su abiem ribomis.',
      `${n-1} yra per mažas, o ${n+2} netenkina griežtosios nelygybės. Abi nelygybes tenkina ${n}.`),
    question(`Ar skaičius 0 yra sistemos x > −${n} ir x < ${n%2 ? n : 0} sprendinys? Įrašyk „taip“ arba „ne“.`, n%2 ? 'taip' : 'ne',
      'Į abi nelygybes vietoj x įrašyk nulį.',
      n%2 ? `Taip. Abi nelygybės 0 > −${n} ir 0 < ${n} yra teisingos.` : `Ne. Nors 0 > −${n}, nelygybė 0 < 0 yra klaidinga.`),
    question(`Koks skaičius tenkina abi nelygybes x ≥ −${n} ir x ≤ −${n}?`, -n,
      'Pažymėk abu spindulius skaičių tiesėje.', `Spinduliai turi vieną bendrą tašką. Jo koordinatė yra −${n}.`),
    question(`Kiek bendrų sprendinių turi nelygybės x < ${n} ir x ≥ ${n}?`, 0,
      'Patikrink ir pačią ribą.', `Visi pirmosios nelygybės sprendiniai mažesni už ${n}, o antrosios prasideda nuo ${n}. Bendrų sprendinių yra 0.`),
    question(`Užrašyk viena nelygybe visus sistemos x > −${n} ir x ≥ ${n} sprendinius.`, `x ≥ ${n}`,
      'Kurį spindulį visą dengia kitas spindulys?', `Kiekvienas skaičius nuo ${n} imtinai yra ir didesnis už −${n}. Todėl x ≥ ${n}.`),
    question(`Užrašyk intervalu visus sistemos x > −${n} ir x ≤ ${n+1} sprendinius.`, `(-${n}; ${n+1}]`,
      'Prie įtrauktos ribos rašyk laužtinį skliaustą.', `Kairioji riba −${n} nepriklauso intervalui, o dešinioji priklauso. Gauname (−${n}; ${n+1}].`),
    question(`Užrašyk intervalu visus sistemos x < ${n+3} ir x ≥ ${n} sprendinius.`, `[${n}; ${n+3})`,
      'Pirmiausia užrašyk mažesniąją ribą.', `Tinka skaičiai nuo ${n} imtinai iki ${n+3}, šio skaičiaus neįtraukiant. Intervalas yra [${n}; ${n+3}).`),
    question(`Išspręsk sistemą x + 2 > ${n+2} ir x − 1 ≤ ${n+3}. Atsakymą užrašyk intervalu.`, `(${n}; ${n+4}]`,
      'Pirmoje nelygybėje atimk 2 iš abiejų pusių, antroje pridėk 1.', `Gauname x > ${n} ir x ≤ ${n+4}. Bendrieji sprendiniai sudaro intervalą (${n}; ${n+4}].`),
    question(`Kiek sveikųjų sprendinių turi sistema 2x ≥ ${2*n} ir x + 1 < ${2*n+2}?`, n+1,
      'Išspręsk abi nelygybes ir suskaičiuok bendrame intervale esančius sveikuosius skaičius.', `Gauname x ≥ ${n} ir x < ${2*n+1}. Sveikieji sprendiniai yra nuo ${n} iki ${2*n} imtinai. Jų yra ${n+1}.`),
    question(`Išspręsk sistemą −2x ≤ ${2*n} ir x + 1 < ${n+2}. Atsakymą užrašyk intervalu.`, `[-${n}; ${n+1})`,
      'Dalydamas iš neigiamo skaičiaus apversk nelygybės ženklą.', `Padaliję iš −2 gauname x ≥ −${n}. Iš antrosios nelygybės gauname x < ${n+1}. Atsakymas yra [−${n}; ${n+1}).`),
  ];
}

export const systemQuestions = [1, 2, 3, 4, 5].flatMap(round);
