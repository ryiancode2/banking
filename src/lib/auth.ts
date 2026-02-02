'use server';

import { cookies } from 'next/headers';

import bcrypt from 'bcryptjs';
import { sendSecurityEmail } from './email';
import { verifyToken } from './two-factor';

function formatUser(user: any) {
    if (!user) return null;
    return {
        ...user,
        createdAt: user.createdAt?.toISOString() || new Date().toISOString(),
        accounts: user.accounts?.map((acc: any) => ({
            ...acc,
            balance: Number(acc.balance),
            availableBalance: Number(acc.availableBalance),
            createdAt: acc.createdAt?.toISOString() || new Date().toISOString(),
        })) || [],
        cards: user.cards?.map((card: any) => ({
            ...card,
            createdAt: card.createdAt?.toISOString() || new Date().toISOString(),
        })) || [],
    };
}

export async function getCurrentUser() {
    try {
        const cookieStore = await cookies();
        const userId = cookieStore.get('userId')?.value;

        if (!userId) return null;

        const { prisma } = await import('./prisma');
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                accounts: true,
                cards: true,
            },
        });

        if (!user) return null;

        const formattedUser = formatUser(user);
        const { password, twoFactorSecret, ...userWithoutPassword } = formattedUser;
        return userWithoutPassword;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

export async function login(userIdOrEmail: string, password: string) {
    try {
        let user;

        const { prisma } = await import('./prisma');
        // For demo credentials (client/admin), lookup by ID
        if (userIdOrEmail === 'client') {
            user = await prisma.user.findUnique({
                where: { id: 'user-001' },
                include: {
                    accounts: true,
                    cards: true,
                },
            });
        } else if (userIdOrEmail === 'admin') {
            user = await prisma.user.findUnique({
                where: { id: 'admin-001' },
                include: {
                    accounts: true,
                    cards: true,
                },
            });
        } else {
            // Try to find by email
            user = await prisma.user.findFirst({
                where: {
                    email: userIdOrEmail,
                },
                include: {
                    accounts: true,
                    cards: true,
                },
            });
        }

        if (!user) return { success: false, error: 'Invalid credentials' };

        // For demo, check against hardcoded passwords first
        // Then fallback to bcrypt comparison for database passwords
        const isClient = userIdOrEmail === 'client' && password === 'pass123';
        const isAdmin = userIdOrEmail === 'admin' && password === 'admin123';
        let isValidPassword = isClient || isAdmin;

        if (!isValidPassword) {
            isValidPassword = await bcrypt.compare(password, user.password);
        }

        if (!isValidPassword) return { success: false, error: 'Invalid credentials' };

        if (user.status === 'suspended') {
            return { success: false, error: 'Account suspended. Contact support.' };
        }

        // Check if 2FA is enabled
        if (user.twoFactorEnabled && user.twoFactorSecret) {
            // Store a temporary session for 2FA verification
            const cookieStore = await cookies();
            cookieStore.set('twoFactorPending', user.id, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 60 * 5, // 5 minutes for 2FA verification
            });

            // Return that 2FA is required
            return {
                success: false,
                requiresTwoFactor: true,
                userId: user.id,
                error: 'Two-factor authentication required'
            };
        }

        const cookieStore = await cookies();
        cookieStore.set('userId', user.id, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        // Remove password and 2FA secret from returned user
        const formattedUser = formatUser(user);
        const { password: _, twoFactorSecret, ...userWithoutPassword } = formattedUser as any;

        // Send security email notification (non-blocking)
        sendSecurityEmail({
            userEmail: user.email,
            userName: `${user.firstName} ${user.lastName}`,
            eventType: 'login',
            timestamp: new Date(),
            // You can enhance this by detecting IP and location
            // ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
            // location: 'Detected location',
        }).catch(error => console.error('Failed to send security email:', error));

        return { success: true, user: userWithoutPassword };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'An error occurred during login' };
    }
}

export async function verifyTwoFactorLogin(token: string) {
    try {
        const cookieStore = await cookies();
        const userId = cookieStore.get('twoFactorPending')?.value;

        if (!userId) {
            return { success: false, error: 'Two-factor verification session expired. Please login again.' };
        }

        const { prisma } = await import('./prisma');
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                accounts: true,
                cards: true,
            },
        });

        if (!user || !user.twoFactorSecret) {
            return { success: false, error: 'Invalid verification session' };
        }

        // Verify the 2FA token
        const isValid = await verifyToken(user.twoFactorSecret, token);
        if (!isValid) {
            return { success: false, error: 'Invalid verification code. Please try again.' };
        }

        // Clear the pending session and set the actual session
        cookieStore.delete('twoFactorPending');
        cookieStore.set('userId', user.id, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        // Remove password and 2FA secret from returned user
        const formattedUser = formatUser(user);
        const { password: _, twoFactorSecret, ...userWithoutPassword } = formattedUser as any;

        // Send security email notification (non-blocking)
        sendSecurityEmail({
            userEmail: user.email,
            userName: `${user.firstName} ${user.lastName}`,
            eventType: 'login',
            timestamp: new Date(),
        }).catch(error => console.error('Failed to send security email:', error));

        return { success: true, user: userWithoutPassword };
    } catch (error) {
        console.error('2FA verification error:', error);
        return { success: false, error: 'An error occurred during verification' };
    }
}

export async function logout() {
    try {
        const cookieStore = await cookies();
        const userId = cookieStore.get('userId')?.value;

        const { prisma } = await import('./prisma');
        // Get user info before deleting cookie for email notification
        let user = null;
        if (userId) {
            user = await prisma.user.findUnique({
                where: { id: userId },
            });
        }

        cookieStore.delete('userId');
        cookieStore.delete('twoFactorPending'); // Also clear any pending 2FA session

        // Send security email notification (non-blocking)
        if (user) {
            sendSecurityEmail({
                userEmail: user.email,
                userName: `${user.firstName} ${user.lastName}`,
                eventType: 'logout',
                timestamp: new Date(),
            }).catch(error => console.error('Failed to send security email:', error));
        }
    } catch (error) {
        console.error('Error logging out:', error);
    }
}
