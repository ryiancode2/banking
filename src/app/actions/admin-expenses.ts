'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { sendTransactionEmail } from '@/lib/email';

function generateReferenceId(): string {
    return `EXP${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function createExpenseForClient(
    userId: string,
    accountId: string,
    utilityPayeeId: string,
    amount: number,
    accountNumber: string,
    description?: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    // Get utility payee
    const payee = await (prisma as any).utilityPayee?.findUnique({
        where: { id: utilityPayeeId },
    });

    if (!payee || !payee.active) {
        throw new Error('Utility payee not found or inactive');
    }

    // Verify account belongs to user
    const account = await prisma.account.findUnique({
        where: { id: accountId },
        include: { user: true },
    });

    if (!account) {
        throw new Error('Account not found');
    }

    if (account.userId !== userId) {
        throw new Error('Account does not belong to the specified user');
    }

    // Check sufficient funds
    if (Number(account.availableBalance) < amount) {
        throw new Error('Insufficient funds');
    }

    if (amount <= 0) {
        throw new Error('Amount must be greater than zero');
    }

    const referenceId = generateReferenceId();

    // Create transaction
    await prisma.$transaction(async (tx) => {
        // Deduct from account
        await tx.account.update({
            where: { id: accountId },
            data: {
                balance: { decrement: amount },
                availableBalance: { decrement: amount },
            },
        });

        // Create transaction record
        await tx.transaction.create({
            data: {
                userId,
                accountId,
                type: 'debit',
                status: 'completed',
                amount,
                currency: account.currency,
                description: description || `Payment to ${payee.name}`,
                merchantName: payee.name,
                referenceId,
                date: new Date(),
            },
        });
    });

    // Get updated account for email
    const updatedAccount = await prisma.account.findUnique({
        where: { id: accountId },
        include: { user: true },
    });

    // Send email notification
    if (updatedAccount && updatedAccount.user) {
        sendTransactionEmail({
            userEmail: updatedAccount.user.email,
            userName: `${updatedAccount.user.firstName} ${updatedAccount.user.lastName}`,
            transactionType: 'debit',
            amount,
            currency: account.currency,
            description: description || `Payment to ${payee.name}`,
            referenceId,
            accountNumber: account.accountNumber,
            balance: Number(updatedAccount.availableBalance),
            date: new Date(),
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/admin/users');
    revalidatePath('/dashboard');

    return { success: true, referenceId };
}

