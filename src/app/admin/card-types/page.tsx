export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminCardTypes from '@/views/admin/AdminCardTypes';

export default async function AdminCardTypesPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <AdminLayout user={user}>
            <AdminCardTypes user={user} />
        </AdminLayout>
    );
}

