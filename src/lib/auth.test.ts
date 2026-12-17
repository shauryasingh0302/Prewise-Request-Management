import { describe, expect, it, vi } from 'vitest';
import { authenticate, issueSession, requireSession, resolveSession } from './auth';
import { users } from './store';
describe('demo sessions', () => {
  it('authenticates known credentials and rejects bad ones', () => { expect(authenticate('creator@example.com', 'Creator123!').id).toBe(users[0].id); expect(() => authenticate('creator@example.com', 'wrong')).toThrow(); });
  it('resolves signed sessions and rejects tampering', () => { const token = issueSession(users[0]); expect(resolveSession(token)?.role).toBe('CREATOR'); expect(resolveSession(`${token}x`)).toBeNull(); expect(resolveSession(undefined)).toBeNull(); });
  it('denies unauthenticated request access', () => { expect(() => requireSession()).toThrowError(expect.objectContaining({ status: 401, code: 'UNAUTHORIZED' })); expect(() => requireSession('invalid')).toThrowError(expect.objectContaining({ status: 401 })); });
  it('validates a session after the auth module is loaded again', async () => {
    const token = issueSession(users[0]);
    vi.resetModules();
    const freshAuth = await import('./auth');
    expect(freshAuth.requireSession(token).id).toBe(users[0].id);
  });
});
