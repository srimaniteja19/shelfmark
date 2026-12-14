import { Suspense } from 'react';
import Notes from '@/components/Notes';

export const metadata = { title: 'My notes' };

export default function NotesPage() {
  return <div className="view notes-page"><Suspense><Notes /></Suspense></div>;
}
