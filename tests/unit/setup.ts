import { vi } from 'vitest';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    const error = new Error('Redirect');
    (error as any).digest = `NEXT_REDIRECT;${url}`;
    throw error;
  }),
}));

// Mock next/headers
vi.mock('next/headers', () => ({
  headers: vi.fn(() => new Headers()),
}));

// Mock @/lib/auth-server
vi.mock('@/lib/auth-server', () => ({
  getSession: vi.fn(),
}));
