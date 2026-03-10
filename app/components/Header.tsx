import Link from 'next/link';
import { getSession } from '@/lib/auth-server';
import LogoutButton from '@/app/components/LogoutButton';

export default async function Header() {
  const session = await getSession();
  const user = session?.user ?? null;

  return (
    <header
      className='border-b border-neutral-200 dark:border-neutral-800 px-6 py-4 flex items-center justify-between'
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      <Link href='/dashboard' className='text-xl font-semibold tracking-tight'>
        NextNotes
      </Link>
      {user && (
        <div className='flex items-center gap-4'>
          <span className='text-sm text-neutral-500 dark:text-neutral-400'>{user.email}</span>
          <LogoutButton />
        </div>
      )}
    </header>
  );
}
