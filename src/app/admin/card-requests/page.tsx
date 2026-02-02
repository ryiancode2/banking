export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminCardRequests from '@/views/admin/AdminCardRequests';

export default async function AdminCardRequestsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'admin') {
    redirect('/dashboard');
  }

  return (
    <AdminLayout user={user}>
      <AdminCardRequests />
    </AdminLayout>
  );
}

