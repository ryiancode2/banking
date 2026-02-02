export const dynamic = "force-dynamic";

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import CardsPage from '@/views/dashboard/CardsPage';


export default async function CardsPageRoute() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const { prisma } = await import('@/lib/prisma');
  // Get user's accounts for card requests
  const accounts = await prisma.account.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
  });

  return <CardsPage user={user} accounts={accounts} />;
}

