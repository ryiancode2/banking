'use server';

import { getCurrentUser } from '@/lib/auth';
import { sendTransactionEmail } from '@/lib/email';
import { generateTransferOTP, verifyTransferOTP } from '@/lib/transfer-otp';
import { verifyToken } from '@/lib/two-factor';
import { revalidatePath } from 'next/cache';

function generateReferenceId(): string {
    return `IT${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function initiateInternalTransfer(
    sourceAccountId: string,
    destinationAccountId: string,
    amount: number,
    description?: string,
    verificationCode?: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
    }

    const { prisma } = await import('@/lib/prisma');
    // Verify both accounts belong to user
    const [sourceAccount, destinationAccount] = await Promise.all([
        prisma.account.findUnique({ where: { id: sourceAccountId } }),
        prisma.account.findUnique({ where: { id: destinationAccountId } }),
    ]);

    if (!sourceAccount || sourceAccount.userId !== currentUser.id) {
        return { success: false, errorCode: 'ERR_SOURCE_ACCOUNT_NOT_FOUND' };
    }

    if (!destinationAccount || destinationAccount.userId !== currentUser.id) {
        return { success: false, errorCode: 'ERR_DESTINATION_ACCOUNT_NOT_FOUND' };
    }

    if (sourceAccountId === destinationAccountId) {
        return { success: false, errorCode: 'ERR_SAME_ACCOUNT' };
    }

    // Check sufficient funds
    if (Number(sourceAccount.availableBalance) < amount) {
        return { success: false, errorCode: 'ERR_INSUFFICIENT_FUNDS' };
    }

    if (amount <= 0) {
        return { success: false, errorCode: 'ERR_INVALID_AMOUNT' };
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
            await generateTransferOTP(user.id, amount, destinationAccount.name);
            return { success: false, requiresVerification: true, method: 'email' };
        } else if (user.transferVerificationMethod === 'twoFactor') {
            // Require 2FA
            if (!user.twoFactorEnabled || !user.twoFactorSecret) {
                // Fallback to email if 2FA is not fully setup
                await generateTransferOTP(user.id, amount, destinationAccount.name);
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

    const referenceId = generateReferenceId();

    // Transfer funds between accounts
    await prisma.$transaction(async (tx) => {
        // Deduct from source account
        await tx.account.update({
            where: { id: sourceAccountId },
            data: {
                balance: { decrement: amount },
                availableBalance: { decrement: amount },
            },
        });

        // Add to destination account
        await tx.account.update({
            where: { id: destinationAccountId },
            data: {
                balance: { increment: amount },
                availableBalance: { increment: amount },
            },
        });

        // Create debit transaction for source account
        await tx.transaction.create({
            data: {
                userId: currentUser.id,
                accountId: sourceAccountId,
                type: 'transfer',
                status: 'completed',
                amount,
                currency: sourceAccount.currency,
                description: description || `Transfer to ${destinationAccount.name}`,
                referenceId: `${referenceId}-OUT`,
                date: new Date(),
            },
        });

        // Create credit transaction for destination account
        await tx.transaction.create({
            data: {
                userId: currentUser.id,
                accountId: destinationAccountId,
                type: 'credit',
                status: 'completed',
                amount,
                currency: destinationAccount.currency,
                description: description || `Transfer from ${sourceAccount.name}`,
                referenceId: `${referenceId}-IN`,
                date: new Date(),
            },
        });
    });

    // Get updated accounts and user for email
    const updatedSourceAccount = await prisma.account.findUnique({
        where: { id: sourceAccountId },
        include: { user: true },
    });

    // Send email notification
    if (updatedSourceAccount && updatedSourceAccount.user) {
        sendTransactionEmail({
            userEmail: updatedSourceAccount.user.email,
            userName: `${updatedSourceAccount.user.firstName} ${updatedSourceAccount.user.lastName}`,
            transactionType: 'transfer',
            amount,
            currency: sourceAccount.currency,
            description: `Internal transfer to ${destinationAccount.name}`,
            referenceId,
            accountNumber: sourceAccount.accountNumber,
            balance: Number(updatedSourceAccount.availableBalance),
            date: new Date(),
            recipientName: destinationAccount.name,
            recipientBank: 'Internal Transfer',
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/transfer');

    return { success: true, referenceId };
}

