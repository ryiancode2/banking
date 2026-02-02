export const dynamic = 'force-dynamic';

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import TwoFactorSettings from '@/views/dashboard/TwoFactorSettings';

export default async function SettingsPage() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    return <TwoFactorSettings user={user} />;
}

