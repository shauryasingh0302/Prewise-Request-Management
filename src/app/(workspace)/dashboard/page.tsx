import { requireUser } from '@/lib/auth';
import { requestService } from '@/lib/service';
import { RequestList } from '@/components/request-list';
export const dynamic = 'force-dynamic';
export default async function Dashboard() { const user = await requireUser(); return <RequestList initial={requestService.list(user)} user={user} overview />; }
