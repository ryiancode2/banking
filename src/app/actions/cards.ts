'use server';


import { getCurrentUser } from '@/lib/auth';
import { sendSecurityEmail } from '@/lib/email';
import { verifyToken } from '@/lib/two-factor';
import type { CardStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export async function toggleCardLockAction(cardId: string, twoFactorToken?: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    // Verify card belongs to user
    const card = await prisma.debitCard.findUnique({
        where: { id: cardId },
        include: { user: true },
    });

    if (!card || card.userId !== currentUser.id) {
        throw new Error('Card not found or unauthorized');
    }

    // Check if unlocking and if 2FA is required
    const isUnlocking = card.status === 'locked';
    if (isUnlocking && card.user.require2FAForCardUnlock) {
        if (!card.user.twoFactorEnabled || !card.user.twoFactorSecret) {
            throw new Error('2FA is required for card unlock but not enabled');
        }
        if (!twoFactorToken) {
            return { success: false, requires2FA: true, error: '2FA verification required to unlock card' };
        }
        const isValid = await verifyToken(card.user.twoFactorSecret, twoFactorToken);
        if (!isValid) {
            throw new Error('Invalid 2FA code. Please try again.');
        }
    }

    const newStatus: CardStatus = card.status === 'locked' ? 'active' : 'locked';

    await prisma.debitCard.update({
        where: { id: cardId },
        data: { status: newStatus },
    });

    // Get user info for email
    const updatedCard = await prisma.debitCard.findUnique({
        where: { id: cardId },
        include: { user: true },
    });

    // Send email notification (non-blocking)
    if (updatedCard && updatedCard.user) {
        sendSecurityEmail({
            userEmail: updatedCard.user.email,
            userName: `${updatedCard.user.firstName} ${updatedCard.user.lastName}`,
            eventType: newStatus === 'locked' ? 'card_locked' : 'card_unlocked',
            timestamp: new Date(),
            cardNumber: updatedCard.cardNumber,
        }).catch(error => console.error('Failed to send security email:', error));
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/cards');

    return { success: true, status: newStatus };
}

export async function getUserCards(userId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    return await prisma.debitCard.findMany({
        where: { userId },
        include: {
            account: true,
        },
    });
}

