'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getSavedPayees() {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    return await prisma.savedPayee.findMany({
        where: { userId: currentUser.id },
        orderBy: { createdAt: 'desc' },
    });
}

export async function addPayeeAction(formData: {
    name: string;
    bankName: string;
    iban: string;
    swiftCode: string;
    country: string;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    const payee = await prisma.savedPayee.create({
        data: {
            ...formData,
            userId: currentUser.id,
        },
    });

    revalidatePath('/dashboard/transfer');
    return payee;
}

