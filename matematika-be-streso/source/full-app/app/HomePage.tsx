'use client';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';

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
                {result.correct
                  ? <Check className="home-result-correct" size={22} strokeWidth={3} aria-hidden="true"/>
                  : <X className="home-result-incorrect" size={22} strokeWidth={3} aria-hidden="true"/>}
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
