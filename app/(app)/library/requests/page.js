import { Suspense } from 'react';
import Link from 'next/link';
import LibraryTabs from '@/components/LibraryTabs';
import RequestsView from '@/components/RequestsView';

export const metadata = { title: 'Requests' };

export default function RequestsPage() {
  return (
    <div className="view library requests-page">
      <section className="pg-head">
        <p className="kicker lbl"><Link href="/library">Your library</Link> · Course requests</p>
        <h1>Requests</h1>
        <p className="dek">Ask for a new course or module, or a video explainer for one you have. Then say <b>check my requests</b> in your Shelfmark chat with Claude. Drafts appear here for you to preview and publish.</p>
      </section>
      <LibraryTabs current="requests" />
      <Suspense><RequestsView /></Suspense>
    </div>
  );
}
