export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import TransferPage from '@/views/dashboard/TransferPage';

export default async function TransferPageRoute() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }
  
  return <TransferPage user={user} />;
}

