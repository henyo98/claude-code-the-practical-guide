'use client';

import dynamic from 'next/dynamic';

const EditNoteForm = dynamic(() => import('./EditNoteForm'), { ssr: false });

export default function EditNoteFormWrapper({
  noteId,
  initialTitle,
  initialContent,
  initialIsPublic,
  initialPublicSlug,
}: {
  noteId: string;
  initialTitle: string;
  initialContent: Record<string, unknown>;
  initialIsPublic: boolean;
  initialPublicSlug: string | null;
}) {
  return (
    <EditNoteForm
      noteId={noteId}
      initialTitle={initialTitle}
      initialContent={initialContent}
      initialIsPublic={initialIsPublic}
      initialPublicSlug={initialPublicSlug}
    />
  );
}
