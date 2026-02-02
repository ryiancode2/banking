'use server';


import { getCurrentUser } from '@/lib/auth';
import { sendTransactionEmail } from '@/lib/email';
import { verifyToken } from '@/lib/two-factor';
import { generateTransferOTP, verifyTransferOTP } from '@/lib/transfer-otp';
import { revalidatePath } from 'next/cache';

function generateReferenceId(): string {
    return `WR${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function getTransactionsByUserId(userId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    // Users can only see their own transactions, admins can see all
    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    return await prisma.transaction.findMany({
        where: { userId },
        orderBy: { date: 'desc' },
        include: {
            account: true,
        },
    });
}

export async function getTransactionsByAccountId(accountId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    // Verify the account belongs to the user (or user is admin)
    const account = await prisma.account.findUnique({
        where: { id: accountId },
    });

    if (!account) throw new Error('Account not found');
    if (currentUser.role !== 'admin' && account.userId !== currentUser.id) {
        throw new Error('Unauthorized');
    }

    return await prisma.transaction.findMany({
        where: { accountId },
        orderBy: { date: 'desc' },
        include: {
            account: true,
        },
    });
}

export async function getAllTransactionsForAdmin() {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const transactions = await prisma.transaction.findMany({
        include: {
            user: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
            account: {
                select: {
                    accountNumber: true,
                    name: true,
                },
            },
        },
        orderBy: {
            date: 'desc',
        },
    });

    return transactions;
}

export async function getUserTransactionStats(userId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    if (currentUser.role !== 'admin' && currentUser.id !== userId) {
        throw new Error('Unauthorized');
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { prisma } = await import('@/lib/prisma');
    const transactions = await prisma.transaction.findMany({
        where: {
            userId,
            date: { gte: thirtyDaysAgo },
        },
    });

    // Filter out internal transfers (they don't count as money in/out)
    const internalTransferPattern = /transfer (to|from)/i;
    const isInternalTransfer = (t: any) =>
        t.type === 'transfer' ||
        (t.type === 'credit' && internalTransferPattern.test(t.description || '')) ||
        (t.type === 'debit' && internalTransferPattern.test(t.description || ''));

    const totalCredits = transactions
        .filter(t => t.type === 'credit' && !isInternalTransfer(t))
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalDebits = transactions
        .filter(t => (t.type === 'debit' || t.type === 'wire') && !isInternalTransfer(t))
        .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
        totalCredits,
        totalDebits,
        transactionCount: transactions.length,
    };
}

export async function initiateWireTransferAction(formData: {
    sourceAccountId: string;
    beneficiaryName: string;
    bankName: string;
    iban: string;
    swiftCode: string;
    amount: number;
    currency: string;
    verificationCode?: string;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
    }

    const { prisma } = await import('@/lib/prisma');
    // Get user with preferences
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
    });

    if (!user) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
    }

    // Verify account belongs to user
    const account = await prisma.account.findUnique({
        where: { id: formData.sourceAccountId },
    });

    if (!account || account.userId !== currentUser.id) {
        return { success: false, errorCode: 'ERR_INVALID_ACCOUNT' };
    }

    // Check sufficient funds
    if (Number(account.availableBalance) < formData.amount) {
        return { success: false, errorCode: 'ERR_INSUFFICIENT_FUNDS' };
    }

    // Check if verification is required
    if (!formData.verificationCode) {
        // Need verification
        if (user.transferVerificationMethod === 'email') {
            // Generate and send OTP
            await generateTransferOTP(user.id, formData.amount, formData.beneficiaryName);
            return { success: false, requiresVerification: true, method: 'email', errorCode: 'ERR_VERIFICATION_REQUIRED' };
        } else if (user.transferVerificationMethod === 'twoFactor') {
            // Require 2FA
            if (!user.twoFactorEnabled || !user.twoFactorSecret) {
                return { success: false, errorCode: 'ERR_2FA_NOT_ENABLED' };
            }
            return { success: false, requiresVerification: true, method: '2fa', errorCode: 'ERR_VERIFICATION_REQUIRED' };
        }
    } else {
        // Verify the code
        let isValid = false;
        if (user.transferVerificationMethod === 'email') {
            isValid = await verifyTransferOTP(user.id, formData.verificationCode);
        } else if (user.transferVerificationMethod === 'twoFactor') {
            if (!user.twoFactorSecret) {
                return { success: false, errorCode: 'ERR_2FA_NOT_ENABLED' };
            }
            isValid = await verifyToken(user.twoFactorSecret, formData.verificationCode);
        }

        if (!isValid) {
            return { success: false, errorCode: 'ERR_INVALID_VERIFICATION' };
        }
    }

    // Simulate network delay (80% success rate for demo)
    await new Promise(resolve => setTimeout(resolve, 2000));
    const isSuccess = Math.random() > 0.2;

    if (!isSuccess) {
        return { success: false, errorCode: 'ERR_SWIFT_TIMEOUT' };
    }

    const referenceId = generateReferenceId();

    // Start transaction
    await prisma.$transaction(async (tx) => {
        // Deduct from account
        await tx.account.update({
            where: { id: formData.sourceAccountId },
            data: {
                balance: {
                    decrement: formData.amount,
                },
                availableBalance: {
                    decrement: formData.amount,
                },
            },
        });

        // Create transaction record
        await tx.transaction.create({
            data: {
                userId: currentUser.id,
                accountId: formData.sourceAccountId,
                type: 'wire',
                status: 'completed',
                amount: formData.amount,
                currency: formData.currency,
                description: `International Wire - ${formData.beneficiaryName}`,
                recipientName: formData.beneficiaryName,
                recipientBank: formData.bankName,
                swiftCode: formData.swiftCode,
                iban: formData.iban,
                referenceId,
                date: new Date(),
            },
        });
    });

    // Get updated account and user info for email
    const updatedAccount = await prisma.account.findUnique({
        where: { id: formData.sourceAccountId },
        include: { user: true },
    });

    // Send email notification (non-blocking)
    if (updatedAccount && updatedAccount.user) {
        sendTransactionEmail({
            userEmail: updatedAccount.user.email,
            userName: `${updatedAccount.user.firstName} ${updatedAccount.user.lastName}`,
            transactionType: 'wire',
            amount: formData.amount,
            currency: formData.currency,
            description: `International Wire - ${formData.beneficiaryName}`,
            referenceId,
            accountNumber: updatedAccount.accountNumber,
            balance: Number(updatedAccount.availableBalance),
            date: new Date(),
            recipientName: formData.beneficiaryName,
            recipientBank: formData.bankName,
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/transfer');

    return { success: true, referenceId };
}

