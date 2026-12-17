'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowLeft, FilePlus2 } from 'lucide-react';
import { toast } from 'sonner';
import { createRequestSchema } from '@/lib/validation';
import type { RequestView } from '@/lib/types';
import { api } from '@/lib/client';
import { Button } from './ui/button';
export function NewRequestForm() {
  const router = useRouter(); const [title, setTitle] = useState(''); const [description, setDescription] = useState(''); const [errors, setErrors] = useState<{title?: string; description?: string}>({}); const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent) { event.preventDefault(); const parsed = createRequestSchema.safeParse({ title, description });
    if (!parsed.success) { const issues = parsed.error.flatten().fieldErrors; setErrors({ title: issues.title?.[0], description: issues.description?.[0] }); return; }
    setErrors({}); setLoading(true); try { const request = await api<RequestView>('/requests', { method: 'POST', body: JSON.stringify(parsed.data) }); toast.success('Draft request created'); router.push(`/requests/${request.id}`); router.refresh(); } catch (error) { toast.error((error as Error).message); } finally { setLoading(false); }
  }
  return <div className="max-w-3xl"><Link href="/requests" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"><ArrowLeft size={16}/> Back to requests</Link><div className="mb-8"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-indigo-600">Create request</p><h1 className="text-3xl font-bold tracking-tight">Start something new</h1><p className="mt-2 text-sm text-slate-500">Capture the details now. You can submit your draft when it is ready.</p></div>
    <form onSubmit={submit} noValidate className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"><div className="mb-8 flex items-center gap-3 border-b border-slate-100 pb-6"><div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600"><FilePlus2 size={21}/></div><div><h2 className="font-bold">Request details</h2><p className="text-xs text-slate-500">Both fields are required.</p></div></div>
      <div className="space-y-6"><div><label htmlFor="title" className="mb-2 block text-sm font-semibold">Title <span className="text-rose-500">*</span></label><input id="title" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-error' : undefined} placeholder="e.g. Access to analytics dashboard" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"/><div className="mt-1 flex justify-between text-xs"><span id="title-error" className="text-rose-600">{errors.title}</span><span className="text-slate-400">{title.length}/120</span></div></div>
      <div><label htmlFor="description" className="mb-2 block text-sm font-semibold">Description <span className="text-rose-500">*</span></label><textarea id="description" value={description} onChange={e => setDescription(e.target.value)} maxLength={5000} aria-invalid={!!errors.description} aria-describedby={errors.description ? 'description-error' : undefined} rows={7} placeholder="Explain what you need and why it matters..." className="w-full resize-y rounded-lg border border-slate-200 p-3 text-sm"/><div className="mt-1 flex justify-between text-xs"><span id="description-error" className="text-rose-600">{errors.description}</span><span className="text-slate-400">{description.length}/5000</span></div></div></div>
      <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6"><Button type="button" variant="secondary" asChild><Link href="/requests">Cancel</Link></Button><Button disabled={loading} type="submit">{loading ? 'Saving...' : 'Save as draft'}</Button></div>
    </form></div>;
}
