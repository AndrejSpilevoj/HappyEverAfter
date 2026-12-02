'use client';
import { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

type Question = { lesson: string; id: string; expression: string; revision: string };

export default function HomePage() {
  const [previous, setPrevious] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [question, setQuestion] = useState<Question | null>(null);
  const [entry, setEntry] = useState('');
  const [feedback, setFeedback] = useState('');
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
          setFeedback('Šiuo metu daugiau užduočių nėra.');
        } else {
          setQuestion(data);
          if (previous) requestAnimationFrame(() => input.current?.focus());
        }
      } catch {
        if (!controller.signal.aborted) setFeedback('Nepavyko įkelti užduoties.');
      }
    }
    void load();
    return () => controller.abort();
  }, [previous, attempt]);

  function next() {
    setPrevious(question ? question.lesson + '/' + question.id : '');
    setQuestion(null);
    setFinished(false);
    setFeedback('');
    setEntry('');
    setAttempt(value => value + 1);
  }

  async function check(event: React.FormEvent) {
    event.preventDefault();
    if (!question || busy || !entry.trim()) return;
    setBusy(true);
    try {
      const response = await fetch('/api/home-quiz', {method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({...question, answer:entry})});
      if (response.status === 409) {
        setFinished(true);
        setFeedback('Užduotis pasikeitė. Pasirink kitą užduotį.');
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json() as {correct:boolean; answer:string};
      setFinished(true);
      setFeedback(result.correct ? 'Teisingai!' : 'Teisingas atsakymas: ' + result.answer);
    } catch {
      setFeedback('Nepavyko patikrinti atsakymo. Bandyk dar kartą.');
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
      <h2 id="practice-title">Išbandyk nemokamą užduotį</h2>
      <div className="home-problem">
        {question && <form onSubmit={check}>
          <p id="practice-question">{question.expression}</p>
          <label htmlFor="practice-answer">Tavo atsakymas</label>
          <div className="home-answer"><input id="practice-answer" ref={input} aria-describedby="practice-question" maxLength={160} required autoComplete="off" value={entry} readOnly={finished || busy} onChange={event=>setEntry(event.target.value)} />
          {!finished && <button className="home-action" disabled={busy}>Patikrinti</button>}</div>
        </form>}
        <div className="home-feedback">
          <p role="status">{feedback || (!question ? 'Įkeliama…' : '')}</p>
          {(finished || (!question && feedback)) && <button className="home-action" onClick={next}>{finished ? 'Kita užduotis' : 'Bandyti dar kartą'} <ArrowRight size={18}/></button>}
        </div>
      </div>
    </section>
  </main>;
}
