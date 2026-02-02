'use server';


import { sendTransactionEmail } from './email';

/**
 * Generate a 5-digit OTP code
 */
function generateOTP(): string {
    return Math.floor(10000 + Math.random() * 90000).toString();
}

/**
 * Generate and store a transfer OTP for a user
 * OTP expires in 2 minutes
 */
export async function generateTransferOTP(userId: string, amount: number, recipientName: string): Promise<string> {
    const { prisma } = await import('./prisma');
    // Clean up expired OTPs
    await prisma.transferOTP.deleteMany({
        where: {
            OR: [
                { expiresAt: { lt: new Date() } },
                { used: true },
            ],
        },
    });

    // Generate OTP
    const token = generateOTP();
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000); // 2 minutes from now

    // Store OTP
    await prisma.transferOTP.create({
        data: {
            userId,
            token,
            expiresAt,
        },
    });

    // Get user info for email
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    // Send OTP via email
    if (user) {
        await sendTransactionEmail({
            userEmail: user.email,
            userName: user.firstName,
            transactionType: 'transfer_otp',
            amount,
            currency: 'USD',
            description: `Transfer verification code for ${recipientName}`,
            referenceId: token,
            accountNumber: 'N/A',
            balance: 0,
            date: new Date(),
            otpCode: token,
        });
    }

    return token;
}

/**
 * Verify a transfer OTP
 */
export async function verifyTransferOTP(userId: string, token: string): Promise<boolean> {
    const { prisma } = await import('./prisma');
    const otp = await prisma.transferOTP.findFirst({
        where: {
            userId,
            token,
            used: false,
            expiresAt: { gt: new Date() },
        },
    });

    if (!otp) {
        return false;
    }

    // Mark as used
    await prisma.transferOTP.update({
        where: { id: otp.id },
        data: { used: true },
    });

    return true;
}

