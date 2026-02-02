'use server';


import { getCurrentUser } from '@/lib/auth';
import type { CardRequestStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { sendSecurityEmail } from '@/lib/email';

function generateCardNumber(): string {
  // Generate a 16-digit card number
  return Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString();
}

function generateExpiryDate(): string {
  // Generate expiry date 3 years from now (MM/YY format)
  const date = new Date();
  date.setFullYear(date.getFullYear() + 3);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${month}/${year}`;
}

export async function createCardRequest(
  accountId: string,
  cardType: string,
  requestReason?: string,
  twoFactorToken?: string
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  const { prisma } = await import('@/lib/prisma');
  // Get user with preferences
  const user = await prisma.user.findUnique({
    where: { id: currentUser.id },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Check if 2FA is required
  if (user.require2FAForCardRequest) {
    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new Error('2FA is required for card requests but not enabled');
    }
    if (!twoFactorToken) {
      return { success: false, requires2FA: true, error: '2FA verification required to request a new card' };
    }
    const { verifyToken } = await import('@/lib/two-factor');
    const isValid = await verifyToken(user.twoFactorSecret, twoFactorToken);
    if (!isValid) {
      throw new Error('Invalid 2FA code. Please try again.');
    }
  }

  // Verify account belongs to user
  const account = await prisma.account.findUnique({
    where: { id: accountId },
    include: { user: true },
  });

  if (!account || account.userId !== currentUser.id) {
    throw new Error('Account not found or unauthorized');
  }

  // Check if user already has a pending request for this account
  const existingRequest = await prisma.cardRequest.findFirst({
    where: {
      userId: currentUser.id,
      accountId,
      status: 'pending',
    },
  });

  if (existingRequest) {
    throw new Error('You already have a pending card request for this account');
  }

  // Check if account already has an active card
  const existingActiveCard = await prisma.debitCard.findFirst({
    where: {
      linkedAccountId: accountId,
      status: 'active',
    },
  });

  // If account has an active card, require a reason for replacement
  if (existingActiveCard && !requestReason) {
    throw new Error('This account already has an active card. Please provide a reason for requesting a replacement card.');
  }

  // Check if requested card type is available and user meets minimum balance
  try {
    const cardTypeAvailability = await (prisma as any).cardTypeAvailability?.findUnique({
      where: { cardType: cardType },
    });

    if (!cardTypeAvailability || !cardTypeAvailability.available) {
      throw new Error(`Selected card type (${cardType.charAt(0).toUpperCase() + cardType.slice(1)}) is currently unavailable`);
    }

    // Check minimum balance requirement
    const userAccounts = await prisma.account.findMany({
      where: { userId: currentUser.id },
      select: { balance: true },
    });

    const totalBalance = userAccounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
    const minimumBalance = Number(cardTypeAvailability.minimumBalance || 0);

    if (totalBalance < minimumBalance) {
      throw new Error(
        `Selected card type (${cardType.charAt(0).toUpperCase() + cardType.slice(1)}) requires a minimum balance of $${minimumBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}. Your current total balance is $${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}.`
      );
    }
  } catch (error: any) {
    // If it's our custom error, re-throw it
    if (error.message && (error.message.includes('unavailable') || error.message.includes('minimum balance'))) {
      throw error;
    }
    // If table doesn't exist or error, allow request but log warning
    console.warn('Could not verify card type availability:', error);
  }

  const request = await prisma.cardRequest.create({
    data: {
      userId: currentUser.id,
      accountId,
      cardType: cardType as 'visa' | 'mastercard' | 'amex' | 'discover',
      status: 'pending',
      requestReason: requestReason || null,
    },
    include: {
      user: true,
      account: true,
    },
  });

  revalidatePath('/dashboard/cards');
  return request;
}

export async function getAllCardRequests() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  const { prisma } = await import('@/lib/prisma');
  return await prisma.cardRequest.findMany({
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
      account: {
        select: {
          id: true,
          accountNumber: true,
          name: true,
          type: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function approveCardRequest(requestId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  const { prisma } = await import('@/lib/prisma');
  const request = await prisma.cardRequest.findUnique({
    where: { id: requestId },
    include: {
      user: true,
      account: true,
    },
  });

  if (!request) {
    throw new Error('Card request not found');
  }

  if (request.status !== 'pending') {
    throw new Error('Card request is not pending');
  }

  // Double-check that account doesn't already have an active card
  const existingCard = await prisma.debitCard.findFirst({
    where: {
      linkedAccountId: request.accountId,
      status: 'active',
    },
  });

  if (existingCard) {
    throw new Error('This account already has an active card');
  }

  // Generate card details
  const cardNumber = generateCardNumber();
  const expiryDate = generateExpiryDate();

  await prisma.$transaction(async (tx) => {
    // Update request status
    await tx.cardRequest.update({
      where: { id: requestId },
      data: {
        status: 'approved',
        approvedBy: currentUser.id,
      },
    });

    // Create the card
    await tx.debitCard.create({
      data: {
        cardNumber,
        expiryDate,
        cardType: request.cardType as 'visa' | 'mastercard' | 'amex' | 'discover',
        status: 'active',
        linkedAccountId: request.accountId,
        userId: request.userId,
      },
    });
  });

  // Get updated request with card
  const updatedRequest = await prisma.cardRequest.findUnique({
    where: { id: requestId },
    include: {
      user: true,
      account: true,
    },
  });

  const card = await prisma.debitCard.findFirst({
    where: {
      userId: request.userId,
      linkedAccountId: request.accountId,
      cardNumber,
    },
  });

  // Send email notification to user
  if (request.user && card) {
    sendSecurityEmail({
      userEmail: request.user.email,
      userName: `${request.user.firstName} ${request.user.lastName}`,
      eventType: 'card_request_approved',
      timestamp: new Date(),
      cardNumber: card.cardNumber,
      cardType: request.cardType,
      expiryDate: card.expiryDate,
    }).catch(error => console.error('Failed to send card approval email:', error));
  }

  revalidatePath('/admin/card-requests');
  revalidatePath('/dashboard/cards');

  return { success: true, card };
}

export async function declineCardRequest(requestId: string, reason?: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'admin') {
    throw new Error('Unauthorized');
  }

  const { prisma } = await import('@/lib/prisma');
  const request = await prisma.cardRequest.findUnique({
    where: { id: requestId },
    include: {
      user: true,
    },
  });

  if (!request) {
    throw new Error('Card request not found');
  }

  if (request.status !== 'pending') {
    throw new Error('Card request is not pending');
  }

  await prisma.cardRequest.update({
    where: { id: requestId },
    data: {
      status: 'declined',
      declinedBy: currentUser.id,
      declineReason: reason || 'Request declined by administrator',
    },
  });

  // Send email notification to user about declined request
  if (request.user) {
    sendSecurityEmail({
      userEmail: request.user.email,
      userName: `${request.user.firstName} ${request.user.lastName}`,
      eventType: 'card_request_declined',
      timestamp: new Date(),
      cardType: request.cardType,
      reason: reason || request.declineReason || 'Request declined by administrator',
    }).catch(error => console.error('Failed to send decline email:', error));
  }

  revalidatePath('/admin/card-requests');
  revalidatePath('/dashboard/cards');

  return { success: true };
}

export async function getUserCardRequests(userId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) throw new Error('Unauthorized');

  if (currentUser.role !== 'admin' && currentUser.id !== userId) {
    throw new Error('Unauthorized');
  }

  const { prisma } = await import('@/lib/prisma');
  return await prisma.cardRequest.findMany({
    where: { userId },
    include: {
      account: {
        select: {
          accountNumber: true,
          name: true,
          type: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

