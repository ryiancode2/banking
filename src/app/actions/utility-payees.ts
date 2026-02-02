'use server';


import { getCurrentUser } from '@/lib/auth';
import { generateTransferOTP, verifyTransferOTP } from '@/lib/transfer-otp';
import { verifyToken } from '@/lib/two-factor';
import { revalidatePath } from 'next/cache';

export async function getAllUtilityPayees() {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    try {
        // @ts-ignore - Prisma client may not have types yet
        return await prisma.utilityPayee.findMany({
            where: { active: true },
            orderBy: [{ category: 'asc' }, { name: 'asc' }],
        }) || [];
    } catch (error: any) {
        console.error('Error loading utility payees:', error);
        // Fallback to any access if typed access fails
        try {
            return await (prisma as any).utilityPayee?.findMany({
                where: { active: true },
                orderBy: [{ category: 'asc' }, { name: 'asc' }],
            }) || [];
        } catch (fallbackError) {
            console.error('Fallback error loading utility payees:', fallbackError);
            return [];
        }
    }
}

export async function getUtilityPayeesForClient(category?: string, country?: string) {
    const { prisma } = await import('@/lib/prisma');
    try {
        // @ts-ignore - Prisma client may not have types yet
        return await prisma.utilityPayee.findMany({
            where: {
                active: true,
                ...(category && { category }),
                ...(country && { country }),
            },
            orderBy: [{ category: 'asc' }, { name: 'asc' }],
        }) || [];
    } catch (error: any) {
        console.error('Error loading utility payees for client:', error);
        // Fallback to any access if typed access fails
        try {
            return await (prisma as any).utilityPayee?.findMany({
                where: {
                    active: true,
                    ...(category && { category }),
                    ...(country && { country }),
                },
                orderBy: [{ category: 'asc' }, { name: 'asc' }],
            }) || [];
        } catch (fallbackError) {
            console.error('Fallback error loading utility payees for client:', fallbackError);
            return [];
        }
    }
}

export async function createUtilityPayee(data: {
    name: string;
    category: string;
    country?: string;
    accountNumber: string;
    description?: string;
    icon?: string;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).utilityPayee) {
        throw new Error('UtilityPayee model not available. Please run database migrations.');
    }

    const payee = await (prisma as any).utilityPayee.create({
        data: {
            name: data.name,
            category: data.category,
            country: data.country || 'US',
            accountNumber: data.accountNumber,
            description: data.description,
            icon: data.icon,
            active: true,
        },
    });

    revalidatePath('/admin/utility-payees');
    return payee;
}

export async function updateUtilityPayee(
    id: string,
    data: {
        name?: string;
        category?: string;
        country?: string;
        accountNumber?: string;
        description?: string;
        icon?: string;
        active?: boolean;
    }
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).utilityPayee) {
        throw new Error('UtilityPayee model not available. Please run database migrations.');
    }

    const payee = await (prisma as any).utilityPayee.update({
        where: { id },
        data,
    });

    revalidatePath('/admin/utility-payees');
    return payee;
}

export async function deleteUtilityPayee(id: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    if (!(prisma as any).utilityPayee) {
        throw new Error('UtilityPayee model not available. Please run database migrations.');
    }

    await (prisma as any).utilityPayee.delete({
        where: { id },
    });

    revalidatePath('/admin/utility-payees');
    return { success: true };
}

export async function payUtilityPayee(
    payeeId: string,
    accountId: string,
    amount: number,
    accountNumber: string,
    verificationCode?: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
    }

    const { prisma } = await import('@/lib/prisma');
    const payee = await (prisma as any).utilityPayee?.findUnique({
        where: { id: payeeId },
    });

    if (!payee || !payee.active) {
        return { success: false, errorCode: 'ERR_PAYEE_NOT_FOUND' };
    }

    // Verify account belongs to user
    const account = await prisma.account.findUnique({
        where: { id: accountId },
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
            await generateTransferOTP(user.id, amount, payee.name);
            return { success: false, requiresVerification: true, method: 'email' };
        } else if (user.transferVerificationMethod === 'twoFactor') {
            // Require 2FA
            if (!user.twoFactorEnabled || !user.twoFactorSecret) {
                // Fallback to email if 2FA is not fully setup
                await generateTransferOTP(user.id, amount, payee.name);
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
    const referenceId = `UT${Date.now()}${Math.floor(Math.random() * 1000)}`;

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
                userId: currentUser.id,
                accountId,
                type: 'debit',
                status: 'completed',
                amount,
                currency: 'USD',
                description: `Payment to ${payee.name}`,
                merchantName: payee.name,
                referenceId,
                date: new Date(),
            },
        });
    });

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/transfer');

    return { success: true, referenceId };
}

