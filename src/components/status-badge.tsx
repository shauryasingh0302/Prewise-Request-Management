import type { Status } from '@/lib/types';
const colors: Record<Status, string> = { DRAFT: 'bg-slate-100 text-slate-600', SUBMITTED: 'bg-amber-50 text-amber-700', APPROVED: 'bg-emerald-50 text-emerald-700', REJECTED: 'bg-rose-50 text-rose-700', CANCELLED: 'bg-slate-100 text-slate-500' };
export function StatusBadge({ status }: { status: Status }) { return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status]}`}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>; }
