'use server';

import { authenticator } from 'otplib';
import QRCode from 'qrcode';

// Configure TOTP
authenticator.options = {
    step: 30, // 30 second window
    window: [1, 1], // Allow 1 step before and after current time
};

export async function generateSecret(email: string, serviceName: string = 'Fortis Global Bank'): Promise<string> {
    return authenticator.generateSecret();
}

export async function generateQRCodeUrl(email: string, secret: string, serviceName: string = 'Fortis Global Bank'): Promise<string> {
    const otpAuth = authenticator.keyuri(email, serviceName, secret);
    return otpAuth;
}

export async function generateQRCodeDataUrl(otpAuthUrl: string): Promise<string> {
    try {
        // Dynamic import for better Next.js server action compatibility
        const QRCodeModule = await import('qrcode');
        const QRCode = QRCodeModule.default || QRCodeModule;
        const dataUrl = await QRCode.toDataURL(otpAuthUrl);
        return dataUrl;
    } catch (error) {
        console.error('Error generating QR code:', error);
        throw new Error(`Failed to generate QR code: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

export async function verifyToken(secret: string, token: string): Promise<boolean> {
    try {
        return authenticator.verify({ token, secret });
    } catch (error) {
        console.error('Error verifying token:', error);
        return false;
    }
}

