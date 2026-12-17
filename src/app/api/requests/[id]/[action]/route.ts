import { NextRequest } from 'next/server';
import { AppError } from '@/lib/errors';
import { requireUser } from '@/lib/auth';
import { checkOrigin, handle, success, validateNoPayload } from '@/lib/http';
import { requestService } from '@/lib/service';
import type { Action } from '@/lib/types';
const actions: Action[] = ['submit', 'approve', 'reject', 'cancel'];
export const POST = handle(async (request: NextRequest, { params }: { params: Promise<{ id: string; action: string }> }) => {
  checkOrigin(request);
  const user = await requireUser();
  await validateNoPayload(request);
  const { id, action } = await params;
  if (!actions.includes(action as Action)) throw new AppError(404, 'NOT_FOUND', 'Action not found.');
  return success(requestService.transition(id, action as Action, user));
});
