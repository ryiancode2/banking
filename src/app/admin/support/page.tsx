export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminSupport from '@/views/admin/AdminSupport';

export default async function AdminSupportPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <AdminLayout user={user}>
            <AdminSupport />
        </AdminLayout>
    );
}

