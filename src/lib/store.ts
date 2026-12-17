import type { RequestRecord, User } from './types';

export const users: User[] = [
  { id: 'creator-demo', email: 'creator@example.com', name: 'Alex Morgan', role: 'CREATOR' },
  { id: 'reviewer-demo', email: 'reviewer@example.com', name: 'Jordan Lee', role: 'REVIEWER' },
];

// Node process memory only. Do not use this deployment model with multiple instances.
const globalStore = globalThis as typeof globalThis & { __prewiseRequests?: Map<string, RequestRecord> };
const requests = globalStore.__prewiseRequests ??= new Map<string, RequestRecord>();
export const requestStore = {
  all: () => Array.from(requests.values()),
  get: (id: string) => requests.get(id),
  save: (request: RequestRecord) => { requests.set(request.id, request); return request; },
  clear: () => requests.clear(),
};
