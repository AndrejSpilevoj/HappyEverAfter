'use client';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

import type { AnswerTools } from '../lib/answer-tools';

type Result = { correct: boolean; answer: string; solution?: string };

type Question = { lesson: string; id: string; expression: string; revision: string; pad?: AnswerTools };

export default function HomePage() {
  const [previous, setPrevious] = useState('');
  const [level, setLevel] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [entry, setEntry] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const recent = useRef<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const query = new URLSearchParams({previous,level:String(level)});
        for (const id of recent.current) query.append('seen',id);
        const response = await fetch('/api/home-quiz?' + query, {signal: controller.signal, cache: 'no-store'});
        if (!response.ok) throw new Error();
        const data = await response.json() as Question | {empty:true};
        if (controller.signal.aborted) return;
        if ('empty' in data) {
          setQuestion(null);
          setFeedback('Šiuo metu daugiau užduočių nėra.');
        } else {
          recent.current = [data.lesson+'/'+data.id, ...recent.current].slice(0,12);
          setQuestion(data);
          if (previous) requestAnimationFrame(() => input.current?.focus());
        }
      } catch {
        if (!controller.signal.aborted) {
          setQuestion(null);
          setFeedback('Nepavyko įkelti užduoties.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [previous, attempt, level]);

  function insertKey(key: string) {
    const field = input.current;
    const pad = question?.pad;
    if (!field || !pad || field.readOnly) return;
    if (pad.mode === 'prefix') {
      const bound = entry.replace(/^\s*x?\s*[<>≤≥]?=?\s*/i, '').trim();
      setEntry(key + ' ' + bound);
    } else if (pad.mode === 'insert') {
      const start = field.selectionStart ?? entry.length;
      field.setRangeText(key, start, field.selectionEnd ?? start, 'end');
      setEntry(field.value);
    } else setEntry(key);
    setFeedback('');
    field.focus({preventScroll:true});
  }

  function next() {
    setLevel(result?.correct ? Math.min(3,level+1) : 1);
    setPrevious(question ? question.lesson + '/' + question.id : '');
    setLoading(true);
    setFinished(false);
    setResult(null);
    setFeedback('');
    setEntry('');
    setAttempt(value => value + 1);
  }

  async function check(event: React.FormEvent) {
    event.preventDefault();
    if (!question || loading || busy || finished || !entry.trim()) return;
    setBusy(true);
    try {
      const response = await fetch('/api/home-quiz', {method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({lesson:question.lesson,id:question.id,revision:question.revision,answer:entry})});
      if (response.status === 409) {
        setFinished(true);
        setFeedback('Užduotis pasikeitė.');
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json() as Result | {message:string};
      if ('message' in result) {
        setFeedback(question.pad?.note === result.message ? 'Patikrink, ar įrašei ir ženklą, ir skaičių.' : result.message);
        input.current?.focus();
        return;
      }
      setFinished(true);
      setFeedback('');
      setResult(result);
    } catch {
      setFeedback('Patikrink dar kartą.');
    } finally { setBusy(false); }
  }

  return <main className="home-main">
    <section className="home-hero">
      <img className="home-leonardo" src="/leonardo.webp" alt="" />
      <div className="home-copy">
        <h1>Matematikos<br/><em>pamokos</em></h1>
        <p className="home-grades">7 ir 8 klasėms</p>
        <p>Labas! Čia matematiką aiškinu žingsnis po žingsnio. Pasirink temą, kurią nori geriau suprasti. Kartu panagrinėkime pavyzdžius, o tada pabandyk užduotis išspręsti savarankiškai.</p>
        <a className="home-action" href="/pamokos">Pamokos <ArrowRight size={20}/></a>
      </div>
    </section>
    <section className="home-practice" aria-labelledby="practice-title">
      <h2 id="practice-title">Pasitikrink savo žinias</h2>
      <div className="home-problem">
        {question && <form onSubmit={check}>
          <p id="practice-question">{question.expression}</p>
          <label htmlFor="practice-answer">Tavo atsakymas</label>
          {question.pad && !finished && <div className="home-keys" role="group" aria-label="Atsakymo ženklai">
            {question.pad.keys.map(key=><button type="button" className="home-action" key={key}
              disabled={loading || busy} onClick={()=>insertKey(key)}>{key}</button>)}
            {question.pad.note && <span>{question.pad.note}</span>}
          </div>}
          <div className="home-answer">
            <input id="practice-answer" ref={input} aria-describedby="practice-question" maxLength={160} required autoComplete="off" value={entry} readOnly={finished || loading || busy} onChange={event=>{setEntry(event.target.value); setFeedback('');}} />
            <p role="status">
              {result ? <span className="home-result">
                <svg className={result.correct ? 'home-result-correct' : 'home-result-incorrect'} viewBox="0 0 32 32" width="25" height="25" fill="currentColor" aria-hidden="true">
                  {result.correct
                    ? <path d="M1 17c0-2 2-4 5-4 2-1 4 2 6 6C17 12 23 5 31 2c-6 5-11 13-16 23-2 4-6 5-7 1-2-4-4-6-6-8z"/>
                    : <path d="M4 7c2-3 5-4 8-2 2 1 4 4 6 7 3-4 5-8 7-9 2-1 4 3 4 6 0 3-4 7-7 10 3 4 5 9 5 12-3-3-7-7-10-10C11 25 6 28 2 28c4-3 8-7 11-11C9 14 5 11 3 10c-1-1 0-2 1-3z"/>}
                </svg>
                <span className="sr-only">{result.correct ? 'Teisingai!' : 'Neteisingai. Teisingas atsakymas: '}</span>
                {!result.correct && <span>{result.answer}</span>}
              </span> : loading ? 'Įkeliama…' : ''}
            </p>
            {finished
              ? <button className="home-action" type="button" onClick={next}>Kita užduotis <ArrowRight size={18}/></button>
              : <button className="home-action" type="submit" disabled={loading || busy}>Patikrinti</button>}
          </div>
          {(result?.solution || feedback) && <p className="home-steps" role="status">{result?.solution || feedback}</p>}
        </form>}
        {!question && <div className="home-feedback">
          <p role="status">{feedback || 'Įkeliama…'}</p>
          {feedback && <button className="home-action" type="button" onClick={next}>Bandyti dar kartą <ArrowRight size={18}/></button>}
        </div>}
      </div>
    </section>
  </main>;
}
