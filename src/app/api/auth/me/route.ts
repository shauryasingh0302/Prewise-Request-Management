import { requireUser } from '@/lib/auth';
import { handle, success } from '@/lib/http';
export const GET = handle(async () => success(await requireUser()));
