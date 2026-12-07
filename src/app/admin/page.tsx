import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminConsole from '@/components/admin/AdminConsole';
import { AUTH_COOKIE, verifyAuthToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  if (!verifyAuthToken(cookieStore.get(AUTH_COOKIE)?.value)) {
    redirect('/admin/login');
  }
  return (
    <div className="container admin-shell">
      <AdminConsole />
    </div>
  );
}
