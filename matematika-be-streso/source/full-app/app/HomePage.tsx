'use client';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

type Result = { correct: boolean; answer: string };

type Question = { lesson: string; id: string; expression: string; revision: string };

export default function HomePage() {
  const [previous, setPrevious] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [entry, setEntry] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/home-quiz?previous=' + encodeURIComponent(previous), {signal: controller.signal, cache: 'no-store'});
        if (!response.ok) throw new Error();
        const data = await response.json() as Question | {empty:true};
        if (controller.signal.aborted) return;
        if ('empty' in data) {
          setQuestion(null);
          setFeedback('Šiuo metu daugiau užduočių nėra.');
        } else {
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
  }, [previous, attempt]);

  function next() {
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
        body: JSON.stringify({...question, answer:entry})});
      if (response.status === 409) {
        setFinished(true);
        setFeedback('Užduotis pasikeitė.');
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json() as Result;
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
        <p className="home-grades">6, 7 ir 8 klasėms</p>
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
          <div className="home-answer">
            <input id="practice-answer" ref={input} aria-describedby="practice-question" maxLength={160} required autoComplete="off" value={entry} readOnly={finished || loading || busy} onChange={event=>setEntry(event.target.value)} />
            <p role="status">
              {result ? <span className="home-result">
                <svg className={result.correct ? 'home-result-correct' : 'home-result-incorrect'} viewBox="0 0 32 32" width="25" height="25" fill="currentColor" aria-hidden="true">
                  {result.correct
                    ? <path d="M1 17c0-2 2-4 5-4 2-1 4 2 6 6C17 12 23 5 31 2c-6 5-11 13-16 23-2 4-6 5-7 1-2-4-4-6-6-8z"/>
                    : <path d="M4 7c2-3 5-4 8-2 2 1 4 4 6 7 3-4 5-8 7-9 2-1 4 3 4 6 0 3-4 7-7 10 3 4 5 9 5 12-3-3-7-7-10-10C11 25 6 28 2 28c4-3 8-7 11-11C9 14 5 11 3 10c-1-1 0-2 1-3z"/>}
                </svg>
                <span className="sr-only">{result.correct ? 'Teisingai!' : 'Neteisingai. Teisingas atsakymas: '}</span>
                {!result.correct && <span>{result.answer}</span>}
              </span> : loading ? 'Įkeliama…' : feedback}
            </p>
            {finished
              ? <button className="home-action" type="button" onClick={next}>Kita užduotis <ArrowRight size={18}/></button>
              : <button className="home-action" type="submit" disabled={loading || busy}>Patikrinti</button>}
          </div>
        </form>}
        {!question && <div className="home-feedback">
          <p role="status">{feedback || 'Įkeliama…'}</p>
          {feedback && <button className="home-action" type="button" onClick={next}>Bandyti dar kartą <ArrowRight size={18}/></button>}
        </div>}
      </div>
    </section>
  </main>;
}
