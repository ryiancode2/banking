export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminUtilityPayees from '@/views/admin/AdminUtilityPayees';

export default async function AdminUtilityPayeesPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <AdminLayout user={user}>
            <AdminUtilityPayees />
        </AdminLayout>
    );
}

