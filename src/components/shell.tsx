'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Layers3, LogOut, Plus, Inbox, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { User } from '@/lib/types';
import { api } from '@/lib/client';
export function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false);
  async function logout() { try { await api('/auth/logout', { method: 'POST' }); router.push('/login'); router.refresh(); } catch { toast.error('Unable to sign out.'); } }
  const links = [{ href: '/dashboard', label: 'Overview', icon: LayoutDashboard }, { href: '/requests', label: user.role === 'CREATOR' ? 'My requests' : 'Review queue', icon: Inbox }, ...(user.role === 'CREATOR' ? [{ href: '/requests/new', label: 'New request', icon: Plus }] : [])];
  return <div className="min-h-screen bg-[#f7f8fb]"><div className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:hidden"><Link href="/dashboard" className="flex items-center gap-2 font-bold"><Layers3 className="text-indigo-600"/> prewise.</Link><button aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button></div>
    {open && <button aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-slate-950/30 md:hidden"/>}
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white px-4 py-7 transition-transform md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
      <Link href="/dashboard" onClick={() => setOpen(false)} className="mb-11 flex items-center gap-3 px-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white"><Layers3 size={20}/></span><span className="text-xl font-bold tracking-tight">prewise<span className="text-indigo-600">.</span></span></Link>
      <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p><nav aria-label="Main navigation" className="space-y-1">{links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${path === href ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}><Icon size={18}/>{label}</Link>)}</nav>
      <div className="mt-auto border-t border-slate-100 pt-5"><div className="mb-3 flex items-center gap-3 px-2"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{user.name.split(' ').map(n => n[0]).join('')}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-slate-500">{user.role === 'CREATOR' ? 'Creator' : 'Reviewer'} · Demo</p></div></div><button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-900"><LogOut size={17}/> Sign out</button></div>
    </aside><main className="mx-auto max-w-7xl px-5 py-8 md:ml-64 md:px-10 md:py-10">{children}</main></div>;
}
