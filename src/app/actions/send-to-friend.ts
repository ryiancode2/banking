'use server';

import { getCurrentUser } from '@/lib/auth';
import { sendTransactionEmail } from '@/lib/email';
import { generateTransferOTP, verifyTransferOTP } from '@/lib/transfer-otp';
import { verifyToken } from '@/lib/two-factor';
import { revalidatePath } from 'next/cache';

function generateReferenceId(): string {
    return `STF${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function sendToFriend(
    sourceAccountId: string,
    recipientEmail: string,
    recipientName: string,
    amount: number,
    message?: string,
    verificationCode?: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, errorCode: 'ERR_UNAUTHORIZED' };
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

    if (amount <= 0) {
        return { success: false, errorCode: 'ERR_INVALID_AMOUNT' };
    }

    // Check if recipient exists in the system
    const recipient = await prisma.user.findUnique({
        where: { email: recipientEmail },
    });

    if (!recipient) {
        return { success: false, errorCode: 'ERR_RECIPIENT_NOT_FOUND' };
    }

    if (recipient.id === currentUser.id) {
        return { success: false, errorCode: 'ERR_SELF_TRANSFER' };
    }

    // Get recipient's primary account
    const recipientAccount = await prisma.account.findFirst({
        where: { userId: recipient.id },
        orderBy: { createdAt: 'asc' },
    });

    if (!recipientAccount) {
        return { success: false, errorCode: 'ERR_RECIPIENT_NO_ACCOUNT' };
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
            await generateTransferOTP(user.id, amount, recipientName);
            return { success: false, requiresVerification: true, method: 'email' };
        } else if (user.transferVerificationMethod === 'twoFactor') {
            // Require 2FA
            if (!user.twoFactorEnabled || !user.twoFactorSecret) {
                // Fallback to email if 2FA is not fully setup
                await generateTransferOTP(user.id, amount, recipientName);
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

    // Transfer funds
    await prisma.$transaction(async (tx) => {
        // Deduct from sender's account
        await tx.account.update({
            where: { id: sourceAccountId },
            data: {
                balance: { decrement: amount },
                availableBalance: { decrement: amount },
            },
        });

        // Add to recipient's account
        await tx.account.update({
            where: { id: recipientAccount.id },
            data: {
                balance: { increment: amount },
                availableBalance: { increment: amount },
            },
        });

        // Create debit transaction for sender
        await tx.transaction.create({
            data: {
                userId: currentUser.id,
                accountId: sourceAccountId,
                type: 'transfer',
                status: 'completed',
                amount,
                currency: account.currency,
                description: message || `Payment to ${recipientName}`,
                recipientName,
                referenceId: `${referenceId}-SENT`,
                date: new Date(),
            },
        });

        // Create credit transaction for recipient
        await tx.transaction.create({
            data: {
                userId: recipient.id,
                accountId: recipientAccount.id,
                type: 'credit',
                status: 'completed',
                amount,
                currency: recipientAccount.currency,
                description: message || `Payment from ${account.user.firstName} ${account.user.lastName}`,
                merchantName: `${account.user.firstName} ${account.user.lastName}`,
                referenceId: `${referenceId}-RECEIVED`,
                date: new Date(),
            },
        });

        // Create notification for recipient
        await tx.notification.create({
            data: {
                userId: recipient.id,
                title: 'Money Received',
                message: `You received ${amount.toLocaleString('en-US', { style: 'currency', currency: account.currency })} from ${account.user.firstName} ${account.user.lastName}${message ? `: ${message}` : ''}`,
                read: false,
            },
        });
    });

    // Get updated accounts for email
    const updatedSourceAccount = await prisma.account.findUnique({
        where: { id: sourceAccountId },
        include: { user: true },
    });

    const updatedRecipientAccount = await prisma.account.findUnique({
        where: { id: recipientAccount.id },
        include: { user: true },
    });

    // Send email notifications
    if (updatedSourceAccount && updatedSourceAccount.user) {
        // Email to sender
        sendTransactionEmail({
            userEmail: updatedSourceAccount.user.email,
            userName: `${updatedSourceAccount.user.firstName} ${updatedSourceAccount.user.lastName}`,
            transactionType: 'transfer',
            amount,
            currency: account.currency,
            description: `Payment sent to ${recipientName}`,
            referenceId,
            accountNumber: account.accountNumber,
            balance: Number(updatedSourceAccount.availableBalance),
            date: new Date(),
            recipientName,
            recipientBank: 'Send to Friend',
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    if (updatedRecipientAccount && updatedRecipientAccount.user) {
        // Email to recipient
        sendTransactionEmail({
            userEmail: recipientEmail,
            userName: `${updatedRecipientAccount.user.firstName} ${updatedRecipientAccount.user.lastName}`,
            transactionType: 'credit',
            amount,
            currency: recipientAccount.currency,
            description: message || `Payment received from ${updatedSourceAccount?.user?.firstName || ''} ${updatedSourceAccount?.user?.lastName || ''}`,
            referenceId: `${referenceId}-RECEIVED`,
            accountNumber: recipientAccount.accountNumber,
            balance: Number(updatedRecipientAccount.availableBalance),
            date: new Date(),
            recipientName: `${updatedSourceAccount?.user?.firstName || ''} ${updatedSourceAccount?.user?.lastName || ''}`,
            recipientBank: 'Send to Friend',
        }).catch(error => console.error('Failed to send transaction email:', error));
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/transfer');

    return { success: true, referenceId };
}

