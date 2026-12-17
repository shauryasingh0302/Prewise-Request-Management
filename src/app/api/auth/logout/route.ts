import { NextRequest } from 'next/server';
import { SESSION_COOKIE, sessionOptions } from '@/lib/auth';
import { checkOrigin, handle, isSecureRequest, success, validateNoPayload } from '@/lib/http';
export const POST = handle(async (request: NextRequest) => {
  checkOrigin(request);
  await validateNoPayload(request);
  const response = success({ signedOut: true });
  response.cookies.set(SESSION_COOKIE, '', { ...sessionOptions, secure: isSecureRequest(request), maxAge: 0 });
  return response;
});
