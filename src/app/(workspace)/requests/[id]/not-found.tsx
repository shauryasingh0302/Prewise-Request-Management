import Link from 'next/link';
import { Button } from '@/components/ui/button';
export default function NotFound() { return <div className="py-24 text-center"><h1 className="text-3xl font-bold">Request not found</h1><p className="mt-3 text-slate-500">This request may not exist or may not be available to you.</p><Button asChild className="mt-6"><Link href="/requests">Back to requests</Link></Button></div>; }
