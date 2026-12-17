'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Layers3, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { api } from '@/lib/client';
export function LoginForm() {
  const router = useRouter(); const [email, setEmail] = useState('creator@example.com'); const [password, setPassword] = useState('Creator123!'); const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); setLoading(true); try { await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); toast.success('Welcome to Prewise'); router.push('/dashboard'); router.refresh(); } catch (error) { toast.error((error as Error).message); } finally { setLoading(false); } }
  function select(role: 'creator' | 'reviewer') { setEmail(`${role}@example.com`); setPassword(role === 'creator' ? 'Creator123!' : 'Reviewer123!'); }
  return <main className="flex min-h-screen items-center justify-center bg-[#f3f5fa] px-4 py-12"><div className="w-full max-w-md">
    <div className="mb-9 flex items-center justify-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white"><Layers3 size={23}/></span><span className="text-2xl font-bold tracking-tight">prewise<span className="text-indigo-600">.</span></span></div>
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10"><div className="mb-7"><div className="mb-4 inline-flex rounded-lg bg-indigo-50 p-2 text-indigo-600"><LockKeyhole size={20}/></div><h1 className="text-2xl font-bold tracking-tight">Welcome back</h1><p className="mt-2 text-sm text-slate-500">Sign in to manage requests and decisions.</p></div>
      <form onSubmit={submit} className="space-y-5"><div><label htmlFor="email" className="mb-2 block text-sm font-medium">Email address</label><input id="email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div><div><label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label><input id="password" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" /></div><Button className="w-full" disabled={loading}>{loading ? 'Signing in...' : <>Sign in <ArrowRight size={16}/></>}</Button></form>
      <div className="mt-8 border-t border-slate-100 pt-6"><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Demo access</p><div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => select('creator')} className="rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50"><b className="block">Creator</b><span className="text-xs text-slate-500">Create and submit</span></button><button type="button" onClick={() => select('reviewer')} className="rounded-lg border border-slate-200 p-3 text-left text-sm hover:border-indigo-300 hover:bg-indigo-50"><b className="block">Reviewer</b><span className="text-xs text-slate-500">Review and decide</span></button></div><p className="mt-3 text-xs text-slate-500">Select an account to fill its demo credentials.</p></div>
    </div><p className="mt-6 text-center text-xs text-slate-400">A simpler way to move work forward.</p></div></main>;
}
