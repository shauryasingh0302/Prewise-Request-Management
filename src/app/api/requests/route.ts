import { NextRequest } from 'next/server';
import { requireUser } from '@/lib/auth';
import { checkOrigin, handle, parseBody, success } from '@/lib/http';
import { requestService } from '@/lib/service';
import { createRequestSchema } from '@/lib/validation';
export const GET = handle(async () => success(requestService.list(await requireUser())));
export const POST = handle(async (request: NextRequest) => {
  checkOrigin(request);
  const user = await requireUser();
  const input = await parseBody(request, createRequestSchema);
  return success(requestService.create(input, user), 201);
});
