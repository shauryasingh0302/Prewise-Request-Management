import { NextRequest } from 'next/server';
import { authenticate, issueSession, SESSION_COOKIE, sessionOptions } from '@/lib/auth';
import { checkOrigin, handle, isSecureRequest, parseBody, success } from '@/lib/http';
import { loginSchema } from '@/lib/validation';
export const POST = handle(async (request: NextRequest) => {
  checkOrigin(request);
  const { email, password } = await parseBody(request, loginSchema);
  const user = authenticate(email, password);
  const response = success(user);
  response.cookies.set(SESSION_COOKIE, issueSession(user), { ...sessionOptions, secure: isSecureRequest(request) });
  return response;
});
