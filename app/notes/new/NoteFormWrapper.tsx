'use client';

import dynamic from 'next/dynamic';

const NoteForm = dynamic(() => import('./NoteForm'), { ssr: false });

export default function NoteFormWrapper() {
  return <NoteForm />;
}
