import Link from 'next/link';
import { getPaths } from '@/lib/content';
import Heatmap from '@/components/Heatmap';
import { MyPath } from '@/components/Paths';
import LibraryTabs from '@/components/LibraryTabs';
import { DoneCount } from '@/components/Progress';

export const metadata = { title: 'Your progress' };
export const revalidate = 3600;

export default async function ProgressPage() {
  const paths = await getPaths();
  return (
    <div className="view library progress-page">
      <section className="pg-head">
        <p className="kicker lbl"><Link href="/library">Your library</Link> · <DoneCount /> modules finished</p>
        <h1>Your progress</h1>
        <p className="dek">Your learning path, your reading year and your notes, in one place.</p>
      </section>
      <LibraryTabs current="progress" />
      <div className="lib-row">
        <MyPath paths={paths} />
        <nav className="lib-links" aria-label="Your tools">
          <Link href="/paths" data-ink="lime"><svg aria-hidden="true"><use href="#i-path" /></svg><span><b>Learning paths</b><small>Goals with a weekly plan</small></span></Link>
          <Link href="/notes" data-ink="pink"><svg aria-hidden="true"><use href="#i-note" /></svg><span><b>My notes</b><small>Highlights and margin notes</small></span></Link>
        </nav>
      </div>
      <Heatmap />
      <div style={{ height: 'clamp(48px,7vw,96px)' }} />
    </div>
  );
}
