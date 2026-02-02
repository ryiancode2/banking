    'use server';

import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { sendSecurityEmail } from '@/lib/email';

/**
 * Delete a debit card (Admin only)
 */
export async function deleteCardAction(cardId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const card = await prisma.debitCard.findUnique({
        where: { id: cardId },
        include: {
            user: true,
            account: true,
        },
    });

    if (!card) {
        throw new Error('Card not found');
    }

    // Store user info before deletion
    const userEmail = card.user.email;
    const userName = `${card.user.firstName} ${card.user.lastName}`;
    const cardNumber = card.cardNumber;

    // Delete the card
    await prisma.debitCard.delete({
        where: { id: cardId },
    });

    // Send security email notification
    sendSecurityEmail({
        userEmail,
        userName,
        eventType: 'suspicious_activity',
        timestamp: new Date(),
        cardNumber,
        reason: 'Your debit card has been deleted by an administrator. If this was unexpected, please contact support immediately.',
    }).catch(error => console.error('Failed to send security email:', error));

    revalidatePath('/admin/users');
    revalidatePath('/dashboard/cards');

    return { success: true };
}


/**
 * Delete a user account and all associated data (Admin only)
 */
export async function deleteUserAccountAction(userId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    // Prevent admin from deleting themselves
    if (currentUser.id === userId) {
        throw new Error('You cannot delete your own account');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            accounts: true,
            cards: true,
        },
    });

    if (!user) {
        throw new Error('User not found');
    }

    // Prevent deleting admin accounts
    if (user.role === 'admin') {
        throw new Error('Cannot delete admin accounts');
    }

    // Store user info before deletion
    const userEmail = user.email;
    const userName = `${user.firstName} ${user.lastName}`;

    // Delete user (cascade will delete all related data)
    await prisma.user.delete({
        where: { id: userId },
    });

    // Send security email notification
    sendSecurityEmail({
        userEmail,
        userName,
        eventType: 'suspicious_activity',
        timestamp: new Date(),
        reason: 'Your account has been deleted by an administrator. If this was unexpected, please contact support immediately.',
    }).catch(error => console.error('Failed to send security email:', error));

    revalidatePath('/admin/users');

    return { success: true };
}
