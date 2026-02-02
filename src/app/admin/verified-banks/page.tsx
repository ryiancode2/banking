export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminLayout from '@/components/layouts/AdminLayout';
import AdminVerifiedBanks from '@/views/admin/AdminVerifiedBanks';

export default async function AdminVerifiedBanksPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <AdminLayout user={user}>
            <AdminVerifiedBanks />
        </AdminLayout>
    );
}

