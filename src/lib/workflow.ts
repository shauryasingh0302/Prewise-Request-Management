import { AppError } from './errors';
import type { Action, Role, Status } from './types';

const transitions: Record<Action, { role: Role; from: readonly Status[]; to: Status }> = {
  submit: { role: 'CREATOR', from: ['DRAFT'], to: 'SUBMITTED' },
  approve: { role: 'REVIEWER', from: ['SUBMITTED'], to: 'APPROVED' },
  reject: { role: 'REVIEWER', from: ['SUBMITTED'], to: 'REJECTED' },
  cancel: { role: 'CREATOR', from: ['DRAFT', 'SUBMITTED', 'REJECTED'], to: 'CANCELLED' },
};
export function validateTransition(status: Status, action: Action, role: Role): Status {
  const rule = transitions[action];
  if (role !== rule.role) throw new AppError(403, 'FORBIDDEN', `Only ${rule.role.toLowerCase()}s can ${action} requests.`);
  if (!rule.from.includes(status)) throw new AppError(409, 'INVALID_TRANSITION', `Cannot ${action} a ${status.toLowerCase()} request.`);
  return rule.to;
}
