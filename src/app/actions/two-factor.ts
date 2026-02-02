'use server';


import { getCurrentUser } from '@/lib/auth';
import { generateSecret, generateQRCodeUrl, generateQRCodeDataUrl, verifyToken } from '@/lib/two-factor';
import { revalidatePath } from 'next/cache';

export async function generateTwoFactorSecret() {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
    });

    if (!user) {
        throw new Error('User not found');
    }

    // Generate new secret
    const secret = await generateSecret(user.email);
    const otpAuthUrl = await generateQRCodeUrl(user.email, secret);

    // Generate QR code
    const qrCodeDataUrl = await generateQRCodeDataUrl(otpAuthUrl);

    return {
        secret,
        qrCodeDataUrl,
        otpAuthUrl,
    };
}

export async function enableTwoFactorAction(secret: string, token: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    // Verify the token matches the secret
    const isValid = await verifyToken(secret, token);
    if (!isValid) {
        throw new Error('Invalid verification code. Please try again.');
    }

    const { prisma } = await import('@/lib/prisma');
    // Update user with 2FA enabled and secret
    await prisma.user.update({
        where: { id: currentUser.id },
        data: {
            twoFactorEnabled: true,
            twoFactorSecret: secret,
        },
    });

    revalidatePath('/dashboard/settings');
    return { success: true };
}

export async function verifyTwoFactorAction(token: string): Promise<boolean> {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
    });

    if (!user || !user.twoFactorSecret) {
        throw new Error('Two-factor authentication is not enabled');
    }

    return await verifyToken(user.twoFactorSecret, token);
}

export async function disableTwoFactorAction(token: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
    });

    if (!user || !user.twoFactorEnabled) {
        throw new Error('Two-factor authentication is not enabled');
    }

    // Verify the token before disabling
    if (!user.twoFactorSecret) {
        throw new Error('Two-factor secret not found');
    }

    const isValid = await verifyToken(user.twoFactorSecret, token);
    if (!isValid) {
        throw new Error('Invalid verification code. Please enter the correct code to disable 2FA.');
    }


    // Disable 2FA and clear secret
    await prisma.user.update({
        where: { id: currentUser.id },
        data: {
            twoFactorEnabled: false,
            twoFactorSecret: null,
        },
    });

    revalidatePath('/dashboard/settings');
    return { success: true };
}

export async function checkTwoFactorEnabled(): Promise<boolean> {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return false;
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: currentUser.id },
        select: { twoFactorEnabled: true },
    });

    return user?.twoFactorEnabled || false;
}

