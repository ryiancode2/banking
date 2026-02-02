import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

let prisma: any;

async function main() {
    const { PrismaClient } = await import('@prisma/client');
    prisma = new PrismaClient();

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@bankofamerica.com' },
        update: {},
        create: {
            id: 'admin-001',
            email: 'admin@bankofamerica.com',
            firstName: 'Sarah',
            lastName: 'Johnson',
            password: adminPassword,
            role: 'admin',
            status: 'active',
        },
    });

    // Create client user
    const clientPassword = await bcrypt.hash('pass123', 10);
    const client = await prisma.user.upsert({
        where: { email: 'john.smith@email.com' },
        update: {},
        create: {
            id: 'user-001',
            email: 'john.smith@email.com',
            firstName: 'John',
            lastName: 'Smith',
            password: clientPassword,
            role: 'client',
            status: 'active',
            accounts: {
                create: [
                    {
                        id: 'acc-001',
                        accountNumber: '4523889921',
                        type: 'checking',
                        name: 'Advantage Banking',
                        balance: 24589.43,
                        availableBalance: 24089.43,
                        currency: 'USD',
                    },
                    {
                        id: 'acc-002',
                        accountNumber: '4523889922',
                        type: 'savings',
                        name: 'Advantage Savings',
                        balance: 156234.87,
                        availableBalance: 156234.87,
                        currency: 'USD',
                    },
                ],
            },
            cards: {
                create: [
                    {
                        id: 'card-001',
                        cardNumber: '4532123456789012',
                        expiryDate: '12/26',
                        cardType: 'visa',
                        status: 'active',
                        linkedAccountId: 'acc-001',
                    },
                ],
            },
        },
        include: {
            accounts: true,
            cards: true,
        },
    });

    // Create transactions
    const transactions = [
        {
            id: 'txn-001',
            userId: client.id,
            accountId: client.accounts[0].id,
            type: 'credit' as const,
            status: 'completed' as const,
            amount: 5200.00,
            currency: 'USD',
            description: 'Direct Deposit - ACME Corp',
            merchantName: 'ACME Corporation',
            merchantAddress: '123 Business Ave, New York, NY',
            referenceId: 'DD2024001',
            date: new Date('2024-01-15'),
        },
        {
            id: 'txn-002',
            userId: client.id,
            accountId: client.accounts[0].id,
            type: 'debit' as const,
            status: 'completed' as const,
            amount: 156.43,
            currency: 'USD',
            description: 'Amazon.com Purchase',
            merchantName: 'Amazon.com',
            merchantAddress: '410 Terry Ave N, Seattle, WA',
            referenceId: 'AMZ2024002',
            date: new Date('2024-01-14'),
        },
        {
            id: 'txn-003',
            userId: client.id,
            accountId: client.accounts[0].id,
            type: 'debit' as const,
            status: 'pending' as const,
            amount: 89.99,
            currency: 'USD',
            description: 'Netflix Subscription',
            merchantName: 'Netflix Inc.',
            merchantAddress: '100 Winchester Cir, Los Gatos, CA',
            referenceId: 'NF2024003',
            date: new Date('2024-01-13'),
        },
        {
            id: 'txn-004',
            userId: client.id,
            accountId: client.accounts[1].id,
            type: 'credit' as const,
            status: 'completed' as const,
            amount: 1500.00,
            currency: 'USD',
            description: 'Interest Payment',
            referenceId: 'INT2024004',
            date: new Date('2024-01-01'),
        },
        {
            id: 'txn-005',
            userId: client.id,
            accountId: client.accounts[0].id,
            type: 'wire' as const,
            status: 'completed' as const,
            amount: 2500.00,
            currency: 'USD',
            description: 'International Wire - London Office',
            recipientName: 'UK Branch Ltd',
            recipientBank: 'Barclays Bank',
            swiftCode: 'BARCGB22',
            iban: 'GB82WEST12345698765432',
            referenceId: 'WR2024005',
            date: new Date('2024-01-10'),
        },
    ];

    for (const txn of transactions) {
        await prisma.transaction.upsert({
            where: { referenceId: txn.referenceId },
            update: {},
            create: txn,
        });
    }

    // Create saved payees
    const payees = [
        {
            id: 'payee-001',
            userId: client.id,
            name: 'UK Branch Ltd',
            bankName: 'Barclays Bank',
            iban: 'GB82WEST12345698765432',
            swiftCode: 'BARCGB22',
            country: 'United Kingdom',
        },
        {
            id: 'payee-002',
            userId: client.id,
            name: 'European Partners GmbH',
            bankName: 'Deutsche Bank',
            iban: 'DE89370400440532013000',
            swiftCode: 'DEUTDEFF',
            country: 'Germany',
        },
    ];

    for (const payee of payees) {
        await prisma.savedPayee.upsert({
            where: { id: payee.id },
            update: {},
            create: payee,
        });
    }

    // Create notifications
    const notifications = [
        {
            id: 'notif-001',
            userId: client.id,
            title: 'Security Alert',
            message: 'New device login detected from New York, NY',
            read: false,
            createdAt: new Date('2024-01-15T10:00:00Z'),
        },
        {
            id: 'notif-002',
            userId: client.id,
            title: 'Wire Transfer Complete',
            message: 'Your wire transfer of $2,500.00 has been processed',
            read: true,
            createdAt: new Date('2024-01-10T11:30:00Z'),
        },
        {
            id: 'notif-003',
            userId: client.id,
            title: 'Account Statement Ready',
            message: 'Your December 2023 statement is now available',
            read: false,
            createdAt: new Date('2024-01-02T09:00:00Z'),
        },
    ];

    for (const notif of notifications) {
        await prisma.notification.upsert({
            where: { id: notif.id },
            update: {},
            create: notif,
        });
    }

    // Create card type availability entries
    const cardTypes = [
        { cardType: 'visa', available: true, minimumBalance: 0 },
        { cardType: 'mastercard', available: true, minimumBalance: 1000 },
        { cardType: 'amex', available: true, minimumBalance: 5000 },
        { cardType: 'discover', available: true, minimumBalance: 500 },
    ];

    for (const cardType of cardTypes) {
        try {
            await (prisma as any).cardTypeAvailability.upsert({
                where: { cardType: cardType.cardType },
                update: {
                    available: cardType.available,
                    minimumBalance: cardType.minimumBalance,
                },
                create: cardType,
            });
        } catch (error) {
            // If table doesn't exist yet, skip (will be created on next migration)
            console.warn('Could not seed card type availability:', error);
        }
    }

    // Seed Utility Payees
    const utilityPayees = [
        { name: 'Netflix', category: 'streaming', country: 'US', accountNumber: 'email', icon: 'film' },
        { name: 'Amazon Prime', category: 'streaming', country: 'US', accountNumber: 'email', icon: 'film' },
        { name: 'Amazon Shopping', category: 'shopping', country: 'US', accountNumber: 'email', icon: 'shopping' },
        { name: 'Spotify', category: 'subscription', country: 'US', accountNumber: 'email', icon: 'music' },
        { name: 'Apple Music', category: 'subscription', country: 'US', accountNumber: 'email', icon: 'music' },
        { name: 'BT Internet', category: 'internet', country: 'UK', accountNumber: 'account_number', icon: 'wifi' },
        { name: 'Virgin Media', category: 'internet', country: 'UK', accountNumber: 'account_number', icon: 'wifi' },
        { name: 'AT&T Internet', category: 'internet', country: 'US', accountNumber: 'account_number', icon: 'wifi' },
        { name: 'Verizon Internet', category: 'internet', country: 'US', accountNumber: 'account_number', icon: 'wifi' },
        { name: 'British Gas', category: 'utilities', country: 'UK', accountNumber: 'account_number', icon: 'zap' },
        { name: 'EDF Energy', category: 'utilities', country: 'UK', accountNumber: 'account_number', icon: 'zap' },
        { name: 'PG&E', category: 'utilities', country: 'US', accountNumber: 'account_number', icon: 'zap' },
    ];

    for (const payee of utilityPayees) {
        try {
            // Check if payee already exists
            const existing = await (prisma as any).utilityPayee?.findFirst({
                where: {
                    name: payee.name,
                    country: payee.country,
                },
            });

            if (existing) {
                await (prisma as any).utilityPayee?.update({
                    where: { id: existing.id },
                    data: {
                        category: payee.category,
                        accountNumber: payee.accountNumber,
                        active: true,
                        icon: payee.icon,
                    },
                });
            } else {
                await (prisma as any).utilityPayee?.create({
                    data: {
                        name: payee.name,
                        category: payee.category,
                        country: payee.country,
                        accountNumber: payee.accountNumber,
                        active: true,
                        icon: payee.icon,
                    },
                });
            }
        } catch (error) {
            console.warn('Could not seed utility payee:', payee.name, error);
        }
    }

    // Seed Verified Banks
    const verifiedBanks = [
        { bankName: 'Chase Bank', bankCode: '021000021', country: 'US', accountNumber: '1234567890', accountName: 'Test Account', verified: true },
        { bankName: 'Wells Fargo', bankCode: '121042882', country: 'US', accountNumber: '0987654321', accountName: 'Test Account', verified: true },
        { bankName: 'Barclays Bank', bankCode: '20-00-00', country: 'UK', accountNumber: '12345678', accountName: 'Test Account', verified: true },
        { bankName: 'HSBC UK', bankCode: '40-02-26', country: 'UK', accountNumber: '87654321', accountName: 'Test Account', verified: true },
    ];

    for (const bank of verifiedBanks) {
        try {
            await (prisma as any).verifiedBank.upsert({
                where: { bankCode: bank.bankCode },
                update: {
                    bankName: bank.bankName,
                    country: bank.country,
                    accountNumber: bank.accountNumber,
                    accountName: bank.accountName,
                    verified: bank.verified,
                    active: true,
                },
                create: {
                    bankName: bank.bankName,
                    bankCode: bank.bankCode,
                    country: bank.country,
                    accountNumber: bank.accountNumber,
                    accountName: bank.accountName,
                    verified: bank.verified,
                    active: true,
                },
            });
        } catch (error) {
            console.warn('Could not seed verified bank:', bank.bankName, error);
        }
    }

    console.log('Database seeded successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        if (prisma) {
            await prisma.$disconnect();
        }
    });

