import { randomUUID } from 'node:crypto';
import { AppError } from './errors';
import { requestStore, users } from './store';
import { validateTransition } from './workflow';
import type { Action, RequestRecord, RequestView, User } from './types';
import type { CreateRequestInput } from './validation';

function visible(record: RequestRecord, actor: User) {
  if (actor.role === 'CREATOR' && record.createdBy !== actor.id) throw new AppError(404, 'NOT_FOUND', 'Request not found.');
  if (actor.role === 'REVIEWER' && !record.submittedAt) throw new AppError(404, 'NOT_FOUND', 'Request not found.');
  return record;
}
function view(record: RequestRecord): RequestView {
  const creator = users.find(u => u.id === record.createdBy)!;
  const reviewer = users.find(u => u.id === record.reviewedBy);
  return { ...record, creator: { id: creator.id, name: creator.name, email: creator.email },
    ...(reviewer ? { reviewer: { id: reviewer.id, name: reviewer.name, email: reviewer.email } } : {}) };
}
export const requestService = {
  list(actor: User) { return requestStore.all().filter(r => actor.role === 'REVIEWER' ? !!r.submittedAt : r.createdBy === actor.id).sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(view); },
  get(id: string, actor: User) { const record = requestStore.get(id); if (!record) throw new AppError(404, 'NOT_FOUND', 'Request not found.'); return view(visible(record, actor)); },
  create(input: CreateRequestInput, actor: User) {
    if (actor.role !== 'CREATOR') throw new AppError(403, 'FORBIDDEN', 'Only creators can create requests.');
    const now = new Date().toISOString();
    return view(requestStore.save({ id: randomUUID(), ...input, status: 'DRAFT', createdBy: actor.id, createdAt: now, updatedAt: now }));
  },
  transition(id: string, action: Action, actor: User) {
    // Check role before lookup so forbidden actions remain forbidden regardless of identifier.
    if (action === 'submit' || action === 'cancel') {
      if (actor.role !== 'CREATOR') throw new AppError(403, 'FORBIDDEN', 'Only creators can perform this action.');
    } else if (actor.role !== 'REVIEWER') throw new AppError(403, 'FORBIDDEN', 'Only reviewers can perform this action.');
    const record = requestStore.get(id);
    if (!record) throw new AppError(404, 'NOT_FOUND', 'Request not found.');
    visible(record, actor);
    const status = validateTransition(record.status, action, actor.role);
    const now = new Date().toISOString();
    return view(requestStore.save({ ...record, status, updatedAt: now, ...(action === 'submit' ? { submittedAt: now } : {}),
      ...(action === 'approve' || action === 'reject' ? { reviewedBy: actor.id, reviewedAt: now } : {}) }));
  },
};
