import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { resolveSession, SESSION_COOKIE } from '@/lib/auth';
import { LoginForm } from '@/components/login-form';
export default async function Login() { if (resolveSession((await cookies()).get(SESSION_COOKIE)?.value)) redirect('/dashboard'); return <LoginForm />; }
