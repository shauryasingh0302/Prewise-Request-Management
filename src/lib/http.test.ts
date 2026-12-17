import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { checkOrigin, isSecureRequest } from './http';
import { POST as login } from '@/app/api/auth/login/route';

describe('proxied request origin', () => {
  it('accepts the public Render origin and uses HTTPS for cookies', () => {
    const previous = process.env.RENDER_EXTERNAL_URL;
    process.env.RENDER_EXTERNAL_URL = 'https://prewise-request-management.onrender.com';
    try {
      const request = new NextRequest('http://internal:10000/api/auth/login', { headers: {
        host: 'internal:10000', origin: 'https://prewise-request-management.onrender.com', 'x-forwarded-proto': 'https',
      } });
      expect(() => checkOrigin(request)).not.toThrow();
      expect(isSecureRequest(request)).toBe(true);
      const hostile = new NextRequest('http://internal:10000/api/auth/login', { headers: {
        host: 'internal:10000', origin: 'https://attacker.example', 'x-forwarded-proto': 'https',
      } });
      expect(() => checkOrigin(hostile)).toThrowError(expect.objectContaining({ status: 403, code: 'FORBIDDEN_ORIGIN' }));
    } finally {
      if (previous === undefined) delete process.env.RENDER_EXTERNAL_URL;
      else process.env.RENDER_EXTERNAL_URL = previous;
    }
  });
  it('allows direct local requests without proxy headers', () => {
    const request = new NextRequest('http://localhost:3000/api/auth/login', { headers: { host: 'localhost:3000', origin: 'http://localhost:3000' } });
    expect(() => checkOrigin(request)).not.toThrow();
    expect(isSecureRequest(request)).toBe(false);
  });
  it('issues a secure cookie for a public HTTPS login through the proxy', async () => {
    const previous = process.env.RENDER_EXTERNAL_URL;
    process.env.RENDER_EXTERNAL_URL = 'https://prewise-request-management.onrender.com';
    try {
      const request = new NextRequest('http://internal:10000/api/auth/login', {
        method: 'POST', headers: { host: 'internal:10000', origin: process.env.RENDER_EXTERNAL_URL, 'x-forwarded-proto': 'https', 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'creator@example.com', password: 'Creator123!' }),
      });
      const response = await login(request);
      expect(response.status).toBe(200);
      expect(response.headers.get('set-cookie')).toContain('Secure');
    } finally {
      if (previous === undefined) delete process.env.RENDER_EXTERNAL_URL;
      else process.env.RENDER_EXTERNAL_URL = previous;
    }
  });
});
