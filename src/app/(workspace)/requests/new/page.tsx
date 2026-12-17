import { requireUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { NewRequestForm } from '@/components/new-request-form';
export default async function NewRequest() { const user = await requireUser(); if (user.role !== 'CREATOR') redirect('/dashboard'); return <NewRequestForm/>; }
