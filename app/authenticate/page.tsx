'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

type AuthMode = 'login' | 'register';

function AuthFormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className='space-y-2'>
      <label htmlFor={id} className='block text-sm font-medium text-gray-900'>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className='block w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 transition-colors focus-visible:border-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200'
      />
    </div>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <div
      role='alert'
      className='rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800'
    >
      {message}
    </div>
  );
}

function AuthForm({
  mode,
  loading,
  error,
  onSubmit,
}: {
  mode: AuthMode;
  loading: boolean;
  error: string;
  onSubmit: (data: { name: string; email: string; password: string }) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({ name, email, password });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = loading || isSubmitting;
  const isLogin = mode === 'login';

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      {error && <AuthError message={error} />}

      {!isLogin && <AuthFormField id='name' label='Full Name' value={name} onChange={setName} />}

      <AuthFormField
        id='email'
        label='Email Address'
        type='email'
        value={email}
        onChange={setEmail}
      />

      <AuthFormField
        id='password'
        label='Password'
        type='password'
        value={password}
        onChange={setPassword}
      />

      <button
        type='submit'
        disabled={isLoading}
        className='w-full rounded-md bg-blue-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
      >
        {isLoading ? 'Loading...' : isLogin ? 'Sign In' : 'Create Account'}
      </button>
    </form>
  );
}

function AuthToggle({ mode }: { mode: AuthMode }) {
  const isLogin = mode === 'login';
  const href = isLogin ? '/authenticate?mode=register' : '/authenticate?mode=login';
  const linkText = isLogin ? 'Sign Up' : 'Sign In';
  const promptText = isLogin ? "Don't have an account?" : 'Already have an account?';

  return (
    <p className='text-center text-sm text-gray-600'>
      {promptText}{' '}
      <Link
        href={href}
        className='font-medium text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded'
      >
        {linkText}
      </Link>
    </p>
  );
}

export default function Authenticate() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = (searchParams.get('mode') ?? 'login') as AuthMode;

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: { name: string; email: string; password: string }) => {
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await authClient.signIn.email({
          email: data.email,
          password: data.password,
        });
      } else {
        await authClient.signUp.email({
          email: data.email,
          password: data.password,
          name: data.name,
        });
      }
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  return (
    <main className='flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8'>
      <div className='w-full max-w-md space-y-8'>
        <div className='space-y-2 text-center'>
          <h1 className='text-3xl font-bold text-gray-900'>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className='text-sm text-gray-600'>
            {isLogin ? 'Sign in to access your account' : 'Join us to get started'}
          </p>
        </div>

        <section
          className='rounded-lg border border-gray-200 bg-white p-6 shadow-sm'
          aria-label={isLogin ? 'Sign in form' : 'Sign up form'}
        >
          <AuthForm mode={mode} loading={loading} error={error} onSubmit={handleSubmit} />

          <div className='mt-6 border-t border-gray-200 pt-6'>
            <AuthToggle mode={mode} />
          </div>
        </section>
      </div>
    </main>
  );
}
