import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';
import EditNoteFormWrapper from './EditNoteFormWrapper';

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect('/authenticate');

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  const note = db
    .prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(id, session.user.id) as
    | {
        id: string;
        title: string;
        content_json: string;
        is_public: number;
        public_slug: string | null;
      }
    | undefined;

  if (!note) redirect('/dashboard');

  const content = note.content_json ? JSON.parse(note.content_json) : {};

  return (
    <main className='max-w-3xl mx-auto px-6 py-10'>
      <h1 className='text-3xl font-bold mb-8'>Edit Note</h1>
      <EditNoteFormWrapper
        noteId={note.id}
        initialTitle={note.title}
        initialContent={content}
        initialIsPublic={note.is_public === 1}
        initialPublicSlug={note.public_slug}
      />
    </main>
  );
}
