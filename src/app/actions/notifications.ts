'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

export async function getNotifications() {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    return await prisma.notification.findMany({
        where: { userId: currentUser.id },
        orderBy: { createdAt: 'desc' },
    });
}

export async function markNotificationReadAction(notificationId: string) {
    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Unauthorized');

    const { prisma } = await import('@/lib/prisma');
    // Verify notification belongs to user
    const notification = await prisma.notification.findUnique({
        where: { id: notificationId },
    });

    if (!notification || notification.userId !== currentUser.id) {
        throw new Error('Notification not found or unauthorized');
    }

    await prisma.notification.update({
        where: { id: notificationId },
        data: { read: true },
    });

    revalidatePath('/dashboard');
    return { success: true };
}

export async function getUnreadCount() {
    const currentUser = await getCurrentUser();
    if (!currentUser) return 0;

    const { prisma } = await import('@/lib/prisma');
    const count = await prisma.notification.count({
        where: {
            userId: currentUser.id,
            read: false,
        },
    });

    return count;
}

