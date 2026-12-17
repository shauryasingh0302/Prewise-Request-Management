import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { resolveSession, SESSION_COOKIE } from '@/lib/auth';
export default async function Home() { const user = resolveSession((await cookies()).get(SESSION_COOKIE)?.value); redirect(user ? '/dashboard' : '/login'); }
