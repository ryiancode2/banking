'use server';


import { getCurrentUser } from '@/lib/auth';
import { sendTransactionEmail } from '@/lib/email';
import { revalidatePath } from 'next/cache';

function generateReferenceId(): string {
    return `ADJ${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function adjustBalanceAction(
    userId: string,
    accountId: string,
    amount: number,
    type: 'credit' | 'debit'
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    // Verify account belongs to user
    const account = await prisma.account.findUnique({
        where: { id: accountId },
    });

    if (!account || account.userId !== userId) {
        throw new Error('Account not found or does not belong to user');
    }

    // Check sufficient funds for debit
    if (type === 'debit' && Number(account.balance) < amount) {
        throw new Error('Insufficient funds');
    }

    const adjustment = type === 'credit' ? amount : -amount;
    const referenceId = generateReferenceId();

    await prisma.$transaction(async (tx) => {
        // Update account balance
        await tx.account.update({
            where: { id: accountId },
            data: {
                balance: {
                    increment: adjustment,
                },
                availableBalance: {
                    increment: adjustment,
                },
            },
        });

        // Create transaction record
        await tx.transaction.create({
            data: {
                userId,
                accountId,
                type: type === 'credit' ? 'credit' : 'debit',
                status: 'completed',
                amount,
                currency: 'USD',
                description: `Admin ${type === 'credit' ? 'Credit' : 'Debit'} Adjustment`,
                referenceId,
                date: new Date(),
            },
        });
    });

    // Get updated account and user info for email
    const updatedAccount = await prisma.account.findUnique({
        where: { id: accountId },
        include: { user: true },
    });

    // Send email notification (non-blocking)
    if (updatedAccount && updatedAccount.user) {
        sendTransactionEmail({
            userEmail: updatedAccount.user.email,
            userName: `${updatedAccount.user.firstName} ${updatedAccount.user.lastName}`,
            transactionType: type === 'credit' ? 'credit' : 'debit',
            amount,
            currency: 'USD',
            description: `Admin ${type === 'credit' ? 'Credit' : 'Debit'} Adjustment`,
            referenceId,
            accountNumber: updatedAccount.accountNumber,
            balance: Number(updatedAccount.availableBalance),
            date: new Date(),
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/admin');
    return { success: true };
}

