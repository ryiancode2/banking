export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminProfileSettings from '@/views/admin/AdminProfileSettings';

export default async function AdminProfilePage() {
    const user = await getCurrentUser();

    if (!user || user.role !== 'admin') {
        redirect('/login');
    }

    return (
        <AdminLayout user={user}>
            <AdminProfileSettings user={user} />
        </AdminLayout>
    );
}
