import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import DashboardLayout from '@/components/layouts/DashboardLayout';

export default async function DashboardRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    if (user.role === 'admin') {
        redirect('/admin');
    }

    return (
        <DashboardLayout user={user}>
            {children}
        </DashboardLayout>
    );
}
