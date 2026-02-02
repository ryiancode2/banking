'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

type CardType = 'visa' | 'mastercard' | 'amex' | 'discover';

export async function getAllCardTypes() {
    const { prisma } = await import('@/lib/prisma');
    // Check if CardTypeAvailability table exists, if not create initial data
    try {
        const cardTypes = await (prisma as any).cardTypeAvailability?.findMany({
            orderBy: { cardType: 'asc' },
        }) || [];

        // Ensure all card types exist in the database
        const allTypes: CardType[] = ['visa', 'mastercard', 'amex', 'discover'];
        const existingTypes = cardTypes.map((ct: any) => ct.cardType);

        // Default minimum balances for card types
        const defaultMinimumBalances: Record<CardType, number> = {
            visa: 0,
            mastercard: 1000,
            amex: 5000,
            discover: 500,
        };

        for (const type of allTypes) {
            if (!existingTypes.includes(type)) {
                await (prisma as any).cardTypeAvailability?.create({
                    data: {
                        cardType: type,
                        available: true,
                        minimumBalance: defaultMinimumBalances[type],
                    },
                });
            }
        }

        // Fetch again after ensuring all types exist
        return await (prisma as any).cardTypeAvailability?.findMany({
            orderBy: { cardType: 'asc' },
        }) || [];
    } catch (error) {
        // If table doesn't exist yet, return default types
        console.error('Error loading card types:', error);
        // Return default card types if error occurs
        return [
            { id: '1', cardType: 'visa', available: true, minimumBalance: 0 },
            { id: '2', cardType: 'mastercard', available: true, minimumBalance: 1000 },
            { id: '3', cardType: 'amex', available: true, minimumBalance: 5000 },
            { id: '4', cardType: 'discover', available: true, minimumBalance: 500 },
        ];
    }
}

export async function getAvailableCardTypes(userId?: string) {
    const { prisma } = await import('@/lib/prisma');
    try {
        const allCardTypes = await (prisma as any).cardTypeAvailability?.findMany({
            where: { available: true },
            orderBy: { cardType: 'asc' },
        }) || [];

        // If no userId provided, return all available card types
        if (!userId) {
            return allCardTypes;
        }

        // Get user's total balance across all accounts
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                accounts: {
                    select: {
                        balance: true,
                    },
                },
            },
        });

        if (!user) {
            return allCardTypes;
        }

        // Calculate total balance
        const totalBalance = user.accounts.reduce((sum, account) => {
            return sum + Number(account.balance);
        }, 0);

        // Filter card types based on minimum balance requirement
        // Show cards where minimumBalance <= user's total balance
        return allCardTypes.filter((cardType: any) => {
            const minBalance = Number(cardType.minimumBalance || 0);
            return totalBalance >= minBalance;
        }).sort((a: any, b: any) => {
            // Sort by minimum balance ascending (lowest requirement first)
            return Number(a.minimumBalance || 0) - Number(b.minimumBalance || 0);
        });
    } catch (error) {
        console.error('Error loading available card types:', error);
        return [
            { id: '1', cardType: 'visa', available: true, minimumBalance: 0 },
            { id: '2', cardType: 'mastercard', available: true, minimumBalance: 0 },
            { id: '3', cardType: 'amex', available: true, minimumBalance: 0 },
            { id: '4', cardType: 'discover', available: true, minimumBalance: 0 },
        ];
    }
}

export async function updateCardTypeAvailability(
    cardType: string,
    available: boolean,
    minimumBalance?: number
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    const { prisma } = await import('@/lib/prisma');
    try {
        const updateData: any = { available };
        if (minimumBalance !== undefined) {
            updateData.minimumBalance = minimumBalance;
        }

        await (prisma as any).cardTypeAvailability?.upsert({
            where: { cardType },
            update: updateData,
            create: {
                cardType,
                available,
                minimumBalance: minimumBalance || 0,
            },
        });

        revalidatePath('/admin/card-types');
        revalidatePath('/dashboard/cards');
        return { success: true };
    } catch (error) {
        console.error('Error updating card type availability:', error);
        throw new Error('Failed to update card type availability');
    }
}

