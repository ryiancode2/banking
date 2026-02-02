export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminUsers from '@/views/admin/AdminUsers';
import AdminLayout from '@/components/layouts/AdminLayout';

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <AdminLayout user={user}>
      <AdminUsers />
    </AdminLayout>
  );
}

