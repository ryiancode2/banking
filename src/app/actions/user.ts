'use server';


import { getCurrentUser } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/email';
import { revalidatePath } from 'next/cache';
import type { UserRole, UserStatus, AccountType } from '@prisma/client';

export interface UserAccounts {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    status: UserStatus;
    createdAt: string;
    accounts: Array<{
        id: string;
        accountNumber: string;
        type: AccountType;
        name: string;
        balance: string;
        availableBalance: string;
        currency: string;
        createdAt: string;
    }>;
}

export async function getAllUsersByAdmin(): Promise<UserAccounts[]> {
    console.log("calling the getAllUsersByAdmin action")

    const { prisma } = await import('@/lib/prisma');
    const users = await prisma.user.findMany({
        include: {
            accounts: true,
            cards: false,
        },
        orderBy: { createdAt: "desc" },
    });

    // We must transform the database result to match our Usercounts interface
    const useraccounts = JSON.parse(JSON.stringify(users.map(({ password, ...user }) => {
        return {
            ...user,
            // Cast roles/status if necessary, but here we fix the Date and nested data
            role: user.role as UserRole,
            status: user.status as UserStatus,
            createdAt: user.createdAt.toISOString(),
            accounts: user.accounts.map(account => ({
                ...account,
                type: account.type as AccountType,
                // Ensure balance (Prisma Decimal) is a string
                balance: account.balance.toString(),
                availableBalance: account.availableBalance.toString(),
                // Convert account dates
                createdAt: account.createdAt.toISOString(),
            })),
        };
    })))
    // console.log(useraccounts[0]);


    return useraccounts
}

export async function getUserDetailsForAdmin(userId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            accounts: true,
            cards: {
                include: {
                    account: {
                        select: {
                            accountNumber: true,
                            name: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            },
        },
    });

    if (!user) {
        throw new Error('User not found');
    }

    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        accounts: user.accounts.map(account => ({
            id: account.id,
            accountNumber: account.accountNumber,
            type: account.type,
            name: account.name,
            balance: account.balance.toString(),
            availableBalance: account.availableBalance.toString(),
            currency: account.currency,
            createdAt: account.createdAt.toISOString(),
        })),
        cards: user.cards.map(card => ({
            id: card.id,
            cardNumber: card.cardNumber,
            expiryDate: card.expiryDate,
            cardType: card.cardType,
            status: card.status,
            linkedAccountId: card.linkedAccountId,
            account: {
                accountNumber: card.account.accountNumber,
                name: card.account.name,
            },
            createdAt: card.createdAt.toISOString(),
        })),
    };
}


export async function getAllUsers() {
    const { prisma } = await import('@/lib/prisma');
    const users = await prisma.user.findMany({
        include: {
            accounts: true,
            cards: true,
        },
        orderBy: { createdAt: 'desc' },
    });

    return users.map(({ password, ...user }) => user);
}

export async function updateUserStatusAction(userId: string, status: UserStatus) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    await prisma.user.update({
        where: { id: userId },
        data: { status },
    });
}

export async function createUserAction(data: {
    firstName: string;
    lastName: string;
    email: string;
    accountNumber: string;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    // Check if user already exists
    const { prisma } = await import('@/lib/prisma');
    const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
    });

    if (existingUser) {
        throw new Error('User with this email already exists');
    }

    // Hash password (default password: 'password123')
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create user with account
    const user = await prisma.user.create({
        data: {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            password: hashedPassword,
            role: 'client',
            status: 'active',
            accounts: {
                create: {
                    accountNumber: data.accountNumber,
                    type: 'checking',
                    name: 'Primary Checking',
                    balance: 0,
                    availableBalance: 0,
                    currency: 'USD',
                },
            },
        },
        include: {
            accounts: true,
        },
    });

    // Send welcome email
    await sendWelcomeEmail({
        userEmail: user.email,
        userName: `${user.firstName} ${user.lastName}`,
        defaultPassword: 'password123',
    }).catch(error => console.error('Failed to send welcome email:', error));

    return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        status: user.status,
        accounts: user.accounts.map(account => ({
            id: account.id,
            accountNumber: account.accountNumber,
            balance: account.balance.toString(),
        })),
    };
}

export async function updateAdminProfile(data: {
    firstName: string;
    lastName: string;
    email: string;
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');

    // Check if email is already taken by another user
    if (data.email !== currentUser.email) {
        const existingUser = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new Error('Email is already in use');
        }
    }

    const updatedUser = await prisma.user.update({
        where: { id: currentUser.id },
        data: {
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
        },
    });

    revalidatePath('/admin/profile');
    return {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
    };
}
