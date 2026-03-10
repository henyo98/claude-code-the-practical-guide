import { getAuth } from '@/lib/auth';
import { toNextJsHandler } from 'better-auth/next-js';

let cachedHandlers: {
  GET: (request: Request) => Promise<Response>;
  POST: (request: Request) => Promise<Response>;
} | null = null;

async function getHandlers() {
  if (!cachedHandlers) {
    const authInstance = await getAuth();
    cachedHandlers = toNextJsHandler(authInstance as any);
  }
  return cachedHandlers;
}

export async function GET(request: Request) {
  const handlers = await getHandlers();
  return handlers.GET(request);
}

export async function POST(request: Request) {
  const handlers = await getHandlers();
  return handlers.POST(request);
}
