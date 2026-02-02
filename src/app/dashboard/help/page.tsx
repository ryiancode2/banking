export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import HelpPage from '@/views/dashboard/HelpPage';

export default async function HelpPageRoute() {
    const user = await getCurrentUser();

    if (!user) {
        redirect('/login');
    }

    return <HelpPage user={user} />;
}

