import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { AppError } from '@/lib/errors';
import { requestService } from '@/lib/service';
import { RequestDetails } from '@/components/request-details';
export const dynamic = 'force-dynamic';
export default async function Details({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  try { return <RequestDetails initial={requestService.get((await params).id, user)} user={user}/>; }
  catch (error) { if (error instanceof AppError && error.status === 404) notFound(); throw error; }
}
