export type Role = 'CREATOR' | 'REVIEWER';
export type Status = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type Action = 'submit' | 'approve' | 'reject' | 'cancel';
export interface User { id: string; email: string; name: string; role: Role }
export interface RequestRecord {
  id: string; title: string; description: string; status: Status; createdBy: string;
  createdAt: string; updatedAt: string; submittedAt?: string; reviewedBy?: string; reviewedAt?: string;
}
export interface RequestView extends RequestRecord { creator: Pick<User, 'id' | 'name' | 'email'>; reviewer?: Pick<User, 'id' | 'name' | 'email'> }
