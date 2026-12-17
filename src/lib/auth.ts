import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cookies } from 'next/headers';
import { AppError } from './errors';
import { users } from './store';
import type { User } from './types';

export const SESSION_COOKIE = 'prewise_session';
function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  // Separate Next.js route bundles must read the same local key.
  const path = join(process.cwd(), '.prewise-session-secret');
  try { return readFileSync(path, 'utf8').trim(); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    const generated = randomBytes(32).toString('hex');
    try { writeFileSync(path, generated, { flag: 'wx', mode: 0o600 }); return generated; }
    catch (writeError) {
      if ((writeError as NodeJS.ErrnoException).code === 'EEXIST') return readFileSync(path, 'utf8').trim();
      throw writeError;
    }
  }
}
const secret = getSessionSecret();
const lifetime = 60 * 60 * 8;
const sign = (body: string) => createHmac('sha256', secret).update(body).digest('base64url');
export function issueSession(user: User) {
  const body = Buffer.from(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + lifetime })).toString('base64url');
  return `${body}.${sign(body)}`;
}
export function resolveSession(value?: string): User | null {
  if (!value) return null;
  const [body, signature, extra] = value.split('.');
  if (!body || !signature || extra) return null;
  const actual = Buffer.from(signature); const expected = Buffer.from(sign(body));
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const data: unknown = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (!data || typeof data !== 'object' || !('sub' in data) || !('exp' in data) ||
        typeof data.sub !== 'string' || typeof data.exp !== 'number' || data.exp <= Date.now() / 1000) return null;
    return users.find(u => u.id === data.sub) ?? null;
  } catch { return null; }
}
export function requireSession(value?: string): User {
  const user = resolveSession(value);
  if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.');
  return user;
}
export async function requireUser() {
  return requireSession((await cookies()).get(SESSION_COOKIE)?.value);
}
export function authenticate(email: string, password: string) {
  const user = users.find(u => u.email === email.toLowerCase());
  const correct = user?.role === 'CREATOR' ? process.env.DEMO_CREATOR_PASSWORD || 'Creator123!' : process.env.DEMO_REVIEWER_PASSWORD || 'Reviewer123!';
  if (!user || password !== correct) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  return user;
}
export const sessionOptions = { httpOnly: true, sameSite: 'strict' as const, path: '/', maxAge: lifetime };
