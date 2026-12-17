import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { resolveSession, SESSION_COOKIE } from '@/lib/auth';
import { Shell } from '@/components/shell';
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = resolveSession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!user) redirect('/login');
  return <Shell user={user}>{children}</Shell>;
}
