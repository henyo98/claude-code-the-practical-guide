import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';

export default async function Dashboard() {
  const session = await getSession();
  if (!session) redirect('/authenticate');

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  const notes = db
    .prepare('SELECT id, title, created_at FROM notes WHERE user_id = ? ORDER BY created_at DESC')
    .all(session.user.id) as { id: string; title: string; created_at: number }[];

  return (
    <main className='max-w-3xl mx-auto px-6 py-10'>
      <div className='flex items-center justify-between mb-8'>
        <h1 className='text-3xl font-bold'>Your Notes</h1>
        <Link
          href='/notes/new'
          className='rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-4 py-2 text-sm font-medium hover:opacity-80 transition-opacity'
        >
          New Note
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className='text-neutral-500'>No notes yet.</p>
      ) : (
        <div className='space-y-3'>
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/notes/${note.id}`}
              className='block p-4 border border-neutral-200 dark:border-neutral-800 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors'
            >
              <h2 className='font-semibold mb-1'>{note.title}</h2>
              <p className='text-sm text-neutral-500'>
                {new Date(note.created_at * 1000).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
