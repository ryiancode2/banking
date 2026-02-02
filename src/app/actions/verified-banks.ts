'use server';


import { getCurrentUser } from '@/lib/auth';
import { generateTransferOTP, verifyTransferOTP } from '@/lib/transfer-otp';
import { verifyToken } from '@/lib/two-factor';
import { revalidatePath } from 'next/cache';
import { sendTransactionEmail } from '@/lib/email';

export async function getAllVerifiedBanks() {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    try {
        // @ts-ignore - Prisma client may not have types yet
        return await prisma.verifiedBank.findMany({
            orderBy: [{ country: 'asc' }, { bankName: 'asc' }],
        }) || [];
    } catch (error: any) {
        console.error('Error loading verified banks:', error);
        // Fallback to any access if typed access fails
        try {
            return await (prisma as any).verifiedBank?.findMany({
                orderBy: [{ country: 'asc' }, { bankName: 'asc' }],
            }) || [];
        } catch (fallbackError) {
            console.error('Fallback error loading verified banks:', fallbackError);
            return [];
        }
    }
}

export async function getVerifiedBanksForClient() {
    const { prisma } = await import('@/lib/prisma');
    try {
        // @ts-ignore - Prisma client may not have types yet
        return await prisma.verifiedBank.findMany({
            where: { active: true, verified: true },
            orderBy: [{ country: 'asc' }, { bankName: 'asc' }],
        }) || [];
    } catch (error: any) {
        console.error('Error loading verified banks for client:', error);
        // Fallback to any access if typed access fails
        try {
            return await (prisma as any).verifiedBank?.findMany({
                where: { active: true, verified: true },
                orderBy: [{ country: 'asc' }, { bankName: 'asc' }],
            }) || [];
        } catch (fallbackError) {
            console.error('Fallback error loading verified banks for client:', fallbackError);
            return [];
        }
    }
}

export async function verifyBankAccount(bankCode: string, accountNumber: string) {
    const { prisma } = await import('@/lib/prisma');
    try {
        // @ts-ignore - Prisma client may not have types yet
        let bank;
        try {
            bank = await prisma.verifiedBank.findFirst({
                where: {
                    bankCode,
                    accountNumber,
                    active: true,
                    verified: true,
                },
            });
        } catch (typedError) {
            // Fallback to any access
            if (!(prisma as any).verifiedBank) {
                return {
                    verified: false,
                    error: 'VerifiedBank model not available. Please run database migrations and restart the server.',
                    bankName: null,
                    accountName: null,
                };
            }
            bank = await (prisma as any).verifiedBank.findFirst({
                where: {
                    bankCode,
                    accountNumber,
                    active: true,
                    verified: true,
                },
            });
        }

        if (!bank) {
            return {
                verified: false,
                error: 'Bank account not found or not verified. Please check the bank code and account number.',
                bankName: null,
                accountName: null,
            };
        }

        return {
            verified: true,
            bankName: bank.bankName,
            accountName: bank.accountName || null,
            error: null,
        };
    } catch (error: any) {
        console.error('Error verifying bank account:', error);
        return {
            verified: false,
            error: error.message || 'Failed to verify account. Please try again.',
            bankName: null,
            accountName: null,
        };
    }
}

export async function createVerifiedBank(data: {
    bankName: string;
    bankCode: string;
    country?: string;
    accountNumber: string;
    accountName?: string;
    notes?: string;
    verified?: boolean;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).verifiedBank) {
        throw new Error('VerifiedBank model not available. Please run database migrations.');
    }

    const bank = await (prisma as any).verifiedBank.create({
        data: {
            bankName: data.bankName,
            bankCode: data.bankCode,
            country: data.country || 'US',
            accountNumber: data.accountNumber,
            accountName: data.accountName,
            notes: data.notes,
            verified: data.verified || false,
            active: true,
        },
    });

    revalidatePath('/admin/verified-banks');
    return bank;
}

export async function updateVerifiedBank(
    id: string,
    data: {
        bankName?: string;
        bankCode?: string;
        country?: string;
        accountNumber?: string;
        accountName?: string;
        notes?: string;
        verified?: boolean;
        active?: boolean;
    }
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).verifiedBank) {
        throw new Error('VerifiedBank model not available. Please run database migrations.');
    }

    const bank = await (prisma as any).verifiedBank.update({
        where: { id },
        data,
    });

    revalidatePath('/admin/verified-banks');
    return bank;
}

export async function deleteVerifiedBank(id: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).verifiedBank) {
        throw new Error('VerifiedBank model not available. Please run database migrations.');
    }

    await (prisma as any).verifiedBank.delete({
        where: { id },
    });

    revalidatePath('/admin/verified-banks');
    return { success: true };
}

export async function transferToVerifiedBank(
    bankCode: string,
    accountNumber: string,
    sourceAccountId: string,
    amount: number,
    recipientName?: string,
    verificationCode?: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
    }

    // Verify the bank account
    const verification = await verifyBankAccount(bankCode, accountNumber);
    if (!verification || !verification.verified) {
        return { success: false, errorCode: 'ERR_BANK_VERIFICATION_FAILED', message: verification?.error || 'Bank account verification failed' };
    }

    const { prisma } = await import('@/lib/prisma');
    // Verify account belongs to user
    const account = await prisma.account.findUnique({
        where: { id: sourceAccountId },
        include: { user: true },
    });

    if (!account || account.userId !== currentUser.id) {
        return { success: false, errorCode: 'ERR_ACCOUNT_NOT_FOUND' };
    }

    // Check sufficient funds
    if (Number(account.availableBalance) < amount) {
        return { success: false, errorCode: 'ERR_INSUFFICIENT_FUNDS' };
    }

    // Get user preferences for verification
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
    });

    if (!user) {
        return { success: false, errorCode: 'ERR_USER_NOT_FOUND' };
    }

    // Check if verification is required
    if (!verificationCode) {
        // Need verification
        if (user.transferVerificationMethod === 'email') {
            // Generate and send OTP
            await generateTransferOTP(user.id, amount, verification.bankName);
            return { success: false, requiresVerification: true, method: 'email' };
        } else if (user.transferVerificationMethod === 'twoFactor') {
            // Require 2FA
            if (!user.twoFactorEnabled || !user.twoFactorSecret) {
                // Fallback to email if 2FA is not fully setup
                await generateTransferOTP(user.id, amount, verification.bankName);
                return { success: false, requiresVerification: true, method: 'email' };
            }
            return { success: false, requiresVerification: true, method: '2fa' };
        }
    } else {
        // Verify the code
        let isValid = false;
        if (user.transferVerificationMethod === 'twoFactor' && user.twoFactorSecret) {
            // Check if it's a valid 2FA token
            isValid = await verifyToken(user.twoFactorSecret, verificationCode);

            // If 2FA fails, check if it's a valid email OTP (as fallback)
            if (!isValid) {
                isValid = await verifyTransferOTP(user.id, verificationCode);
            }
        } else {
            isValid = await verifyTransferOTP(user.id, verificationCode);
        }

        if (!isValid) {
            return { success: false, errorCode: 'ERR_INVALID_VERIFICATION' };
        }
    }

    // Create transaction
    const referenceId = `BT${Date.now()}${Math.floor(Math.random() * 1000)}`;

    await prisma.$transaction(async (tx) => {
        // Deduct from account
        await tx.account.update({
            where: { id: sourceAccountId },
            data: {
                balance: { decrement: amount },
                availableBalance: { decrement: amount },
            },
        });

        // Create transaction record
        await tx.transaction.create({
            data: {
                userId: currentUser.id,
                accountId: sourceAccountId,
                type: 'transfer',
                status: 'completed',
                amount,
                currency: 'USD',
                description: `Transfer to ${verification.bankName} - ${accountNumber.slice(-4)}`,
                recipientName: recipientName || verification.accountName || 'Unknown',
                recipientBank: verification.bankName,
                referenceId,
                date: new Date(),
            },
        });
    });

    // Send email notification
    if (account.user) {
        sendTransactionEmail({
            userEmail: account.user.email,
            userName: `${account.user.firstName} ${account.user.lastName}`,
            transactionType: 'transfer',
            amount,
            currency: 'USD',
            description: `Transfer to ${verification.bankName}`,
            referenceId,
            accountNumber: account.accountNumber,
            balance: Number(account.availableBalance) - amount,
            date: new Date(),
            recipientName: recipientName || verification.accountName || 'Unknown',
            recipientBank: verification.bankName,
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/transfer');

    return { success: true, referenceId };
}

