import Link from 'next/link';
import { getCatalog } from '@/lib/content';

export const metadata = { title: { absolute: 'Shelfmark: a study library you read, play with and finish' } };

export const revalidate = 3600;

export default async function Home() {
  const { BOOKS, COURSES } = await getCatalog();
  const hours = Math.round(BOOKS.reduce((a, b) => a + b.minutes, 0) / 60);
  const plates = BOOKS.reduce((a, b) => a + b.plates, 0);
  return (
    <div className="view landing">
      <section className="ld-hero">
        <div className="ld-copy">
          <p className="lbl kicker">A private study library</p>
          <h1>Read it.<br /><span className="hl-a">Play</span> with it.<br /><span className="hl-b">Finish</span> it.</h1>
          <p className="dek">Long-form courses where every idea comes with something to try: sliders, simulations, live code and quizzes. Your place in every module follows you from laptop to phone.</p>
          <div className="ld-cta">
            <Link className="btn solid" href="/login?mode=signup">Create an account <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>
            <Link className="btn" href="/login">Sign in</Link>
          </div>
        </div>
        <div className="ld-art" aria-hidden="true">
          <svg viewBox="0 0 320 300">
            <rect x="40" y="40" width="120" height="170" fill="var(--lime)" stroke="var(--ink)" strokeWidth="4" transform="rotate(-6 100 125)" />
            <rect x="120" y="70" width="120" height="170" fill="var(--violet)" stroke="var(--ink)" strokeWidth="4" transform="rotate(5 180 155)" />
            <rect x="170" y="30" width="110" height="160" fill="var(--pink)" stroke="var(--ink)" strokeWidth="4" transform="rotate(-2 225 110)" />
            <circle cx="90" cy="250" r="26" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4" />
            <path d="M190 90h70M190 110h52M190 130h62" stroke="var(--ink)" strokeWidth="6" strokeLinecap="square" />
            <path d="M70 110l20 16 30-40" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="square" />
          </svg>
        </div>
      </section>

      <section className="ld-stats" aria-label="What is inside">
        <div><b>{COURSES.length}</b><span>courses</span></div>
        <div><b>{BOOKS.length}</b><span>modules</span></div>
        <div><b>{plates}</b><span>interactives</span></div>
        <div><b>{hours} h</b><span>of reading</span></div>
      </section>

      <section className="ld-feats">
        <article data-ink="lime"><span className="stk b">01</span><h2>Long-form, in order</h2><p>Each course runs module by module, from first principles to production, with exercises and worked solutions at the end of every part.</p></article>
        <article data-ink="pink"><span className="stk b">02</span><h2>Try the ideas</h2><p>Where trying helps, you can: train a small model, step through an algorithm, or put in your own numbers. Everything else is a clear diagram or example.</p></article>
        <article data-ink="violet"><span className="stk b">03</span><h2>Progress that follows you</h2><p>Parts you have read are ticked off as you scroll. Sign in anywhere and pick up exactly where you stopped.</p></article>
      </section>

      <section className="ld-topics" aria-label="Subjects">
        <p className="lbl">Subjects</p>
        <div>{['System design', 'AI engineering', 'AI fundamentals', 'Communication'].map((t, i) => <span key={t} className={'stk ' + (i % 2 ? 'r' : 'b')}>{t}</span>)}</div>
      </section>

      <section className="ld-end">
        <h2>Pull a book off the shelf.</h2>
        <Link className="btn solid" href="/login?mode=signup">Create an account <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>
      </section>
    </div>
  );
}
