import { requireUser } from '@/lib/auth';
import { handle, success } from '@/lib/http';
import { requestService } from '@/lib/service';
export const GET = handle(async (_request: Request, { params }: { params: Promise<{ id: string }> }) =>
  success(requestService.get((await params).id, await requireUser())));
