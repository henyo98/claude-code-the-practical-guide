import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-server';
import NoteFormWrapper from './NoteFormWrapper';

export default async function NewNotePage() {
  const session = await getSession();
  if (!session) redirect('/authenticate');

  return (
    <main className='max-w-3xl mx-auto px-6 py-10'>
      <h1 className='text-3xl font-bold mb-8'>New Note</h1>
      <NoteFormWrapper />
    </main>
  );
}
