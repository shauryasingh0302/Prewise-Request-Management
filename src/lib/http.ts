import { NextRequest, NextResponse } from 'next/server';
import { ZodError, type ZodType } from 'zod';
import { AppError } from './errors';
import { emptyActionSchema } from './validation';

export function success(data: unknown, status = 200) { return NextResponse.json({ data }, { status }); }
export function failure(error: unknown) {
  if (error instanceof ZodError) return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid input.', details: error.flatten() } }, { status: 400 });
  if (error instanceof AppError) return NextResponse.json({ error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } }, { status: error.status });
  console.error(error);
  return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } }, { status: 500 });
}
export async function parseBody<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Expected application/json.');
  const raw = await request.text();
  if (raw.length > 12000) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new AppError(400, 'INVALID_JSON', 'Malformed JSON body.'); }
  return schema.parse(data);
}
export async function validateNoPayload(request: NextRequest) {
  const raw = await request.text();
  if (!raw) return;
  if (raw.length > 12000) throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Expected application/json.');
  let data: unknown;
  try { data = JSON.parse(raw); } catch { throw new AppError(400, 'INVALID_JSON', 'Malformed JSON body.'); }
  emptyActionSchema.parse(data);
}
export function checkOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return;
  const host = request.headers.get('host') ?? request.nextUrl.host;
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() ?? request.nextUrl.protocol.slice(0, -1);
  const allowed = [`${protocol}://${host}`, request.nextUrl.origin, process.env.RENDER_EXTERNAL_URL, process.env.APP_ORIGIN];
  if (!allowed.includes(origin)) throw new AppError(403, 'FORBIDDEN_ORIGIN', 'Cross-origin mutation denied.');
}
export function isSecureRequest(request: NextRequest) {
  const protocol = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  return protocol ? protocol === 'https' : request.nextUrl.protocol === 'https:' || !!process.env.RENDER_EXTERNAL_URL;
}
export function handle<T extends unknown[]>(fn: (...args: T) => Promise<NextResponse>) {
  return async (...args: T) => { try { return await fn(...args); } catch (error) { return failure(error); } };
}
