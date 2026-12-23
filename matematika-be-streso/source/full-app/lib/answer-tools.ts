// Only the format goes to the student. Never preselect the correct relation or endpoint.
export function answerTools(answer: string) {
  const value = answer.toLowerCase().replace(/\s/g, '');
  if (/^x[<>≤≥]|[<>≤≥]=?x$/.test(value)) {
    return {keys:['x <', 'x ≤', 'x >', 'x ≥'], mode:'prefix',
      note:'Pasirink ženklą ir įrašyk skaičių. Vietoj ≤ ir ≥ gali rašyti <= ir >=.'};
  }
  if (/^[[(].+;.+[)\]]$/.test(value)) {
    return {keys:['(', '[', '−', ';', ']', ')'], mode:'insert',
      note:'Ribas atskirk kabliataškiu. Skliaustus gali pasirinkti čia.'};
  }
  if (/^(?:[<>]=?|=|≤|≥)$/.test(value)) {
    return {keys:['≤','≥','<=','>='].includes(value) ? ['<','≤','=','≥','>'] : ['<', '=', '>'], mode:'replace', note:'Pasirink ženklą.'};
  }
  if (/^[abc]$/.test(value)) {
    return {keys:['A','B','C'], mode:'replace', note:''};
  }
  if (/^[nzqir]$/.test(value)) {
    return {keys:['N','Z','Q','I','R'], mode:'replace', note:''};
  }
  if (value === 'taip' || value === 'ne') {
    return {keys:['Taip','Ne'], mode:'replace', note:''};
  }
  return undefined;
}

export type AnswerTools = NonNullable<ReturnType<typeof answerTools>>;
