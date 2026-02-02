'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import type { TransferVerificationMethod } from '@prisma/client';

export async function getSecurityPreferences() {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
        select: {
            twoFactorEnabled: true,
            require2FAForCardUnlock: true,
            transferVerificationMethod: true,
            require2FAForCardRequest: true,
        },
    });

    if (!user) {
        throw new Error('User not found');
    }

    return {
        twoFactorEnabled: user.twoFactorEnabled,
        require2FAForCardUnlock: user.require2FAForCardUnlock,
        transferVerificationMethod: user.transferVerificationMethod,
        require2FAForCardRequest: user.require2FAForCardRequest,
    };
}

export async function updateSecurityPreferences(preferences: {
    require2FAForCardUnlock?: boolean;
    transferVerificationMethod?: TransferVerificationMethod;
    require2FAForCardRequest?: boolean;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    await prisma.user.update({
        where: { id: currentUser.id },
        data: preferences,
    });

    revalidatePath('/dashboard/settings');
    return { success: true };
}

