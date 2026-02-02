export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminTransactions from '@/views/admin/AdminTransactions';
import AdminLayout from '@/components/layouts/AdminLayout';

export default async function AdminTransactionsPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <AdminLayout user={user}>
            <AdminTransactions user={user} />
        </AdminLayout>
    );
}

