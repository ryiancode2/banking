'use server';


import { getCurrentUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { sendSupportReplyEmail } from '@/lib/support-email';

// Helper function to safely access support models
function getSupportMessageModel(prisma: any) {
    const model = prisma.supportMessage;
    if (!model) {
        throw new Error('SupportMessage model not available. Please restart your development server (Ctrl+C then npm run dev).');
    }
    return model;
}

function getSupportReplyModel(prisma: any) {
    const model = prisma.supportReply;
    if (!model) {
        throw new Error('SupportReply model not available. Please restart your development server (Ctrl+C then npm run dev).');
    }
    return model;
}

export async function createSupportMessage(payload: FormData | {
    subject: string;
    message: string;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
}) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, error: 'Unauthorized' };
    }

    let data: {
        subject: string;
        message: string;
        priority: 'low' | 'normal' | 'high' | 'urgent';
    };

    if (payload instanceof FormData) {
        data = {
            subject: payload.get('subject') as string,
            message: payload.get('message') as string,
            priority: (payload.get('priority') as any) || 'normal',
        };
    } else {
        data = {
            ...payload,
            priority: payload.priority || 'normal',
        };
    }

    if (!data.subject || !data.message) {
        return { success: false, error: 'Subject and message are required' };
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportMessageModel = getSupportMessageModel(prisma);

        const supportMessage = await supportMessageModel.create({
            data: {
                userId: currentUser.id,
                subject: data.subject.trim(),
                message: data.message.trim(),
                priority: data.priority,
                status: 'open',
            },
        });

        if (!supportMessage || !supportMessage.id) {
            throw new Error('Failed to create support message - no ID returned');
        }

        // Create notification for client
        await prisma.notification.create({
            data: {
                userId: currentUser.id,
                title: 'Support Message Submitted',
                message: `Your support request "${data.subject}" has been submitted successfully. We'll respond soon.`,
                read: false,
            },
        });

        // Create notification for all admins
        const admins = await prisma.user.findMany({
            where: { role: 'admin' },
            select: { id: true },
        });

        for (const admin of admins) {
            await prisma.notification.create({
                data: {
                    userId: admin.id,
                    title: 'New Support Message',
                    message: `${currentUser.firstName} ${currentUser.lastName} submitted a support request: ${data.subject}`,
                    read: false,
                },
            });
        }

        revalidatePath('/dashboard/help');
        revalidatePath('/admin/support');

        return { success: true, data: supportMessage };
    } catch (error: any) {
        console.error('Error creating support message:', error);

        // Provide helpful error messages
        if (error.code === 'P2002') {
            return { success: false, error: 'A support message with this subject already exists. Please use a different subject.' };
        }
        return { success: false, error: error.message || 'Failed to create support message. Please check your database connection and try again.' };
    }
}

export async function getClientSupportMessages() {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportMessageModel = getSupportMessageModel(prisma);

        const messages = await supportMessageModel.findMany({
            where: { userId: currentUser.id },
            include: {
                supportReplies: {
                    where: {
                        OR: [
                            { deletedByClient: false },
                            { isAdmin: true, deletedByAdmin: false },
                        ],
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                role: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return messages || [];
    } catch (error: any) {
        console.error('Error fetching client support messages:', error);
        // Return empty array instead of throwing to prevent UI errors
        if (error.message?.includes('not available')) {
            console.warn('Support models not loaded. Please restart the server.');
        }
        return [];
    }
}

export async function getAllSupportMessages() {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportMessageModel = getSupportMessageModel(prisma);

        const messages = await supportMessageModel.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                supportReplies: {
                    where: {
                        deletedByAdmin: false,
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                role: true,
                            },
                        },
                    },
                    orderBy: { createdAt: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        return messages || [];
    } catch (error: any) {
        console.error('Error fetching all support messages:', error);
        if (error.message?.includes('not available')) {
            console.warn('Support models not loaded. Please restart the server.');
        }
        return [];
    }
}

export async function replyToSupportMessage(
    supportMessageId: string,
    message: string
) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        return { success: false, error: 'Unauthorized' };
    }

    if (!message.trim()) {
        return { success: false, error: 'Reply message cannot be empty' };
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportMessageModel = getSupportMessageModel(prisma);
        const supportReplyModel = getSupportReplyModel(prisma);

        // Verify support message exists
        const supportMessage = await supportMessageModel.findUnique({
            where: { id: supportMessageId },
            include: {
                user: true,
            },
        });

        if (!supportMessage) {
            return { success: false, error: 'Support message not found' };
        }

        const isAdmin = currentUser.role === 'admin';

        // Create reply
        const reply = await supportReplyModel.create({
            data: {
                supportMessageId,
                userId: currentUser.id,
                message: message.trim(),
                isAdmin,
            },
        });

        if (!reply || !reply.id) {
            throw new Error('Failed to create reply - no ID returned');
        }

        // Update support message status if admin replies
        if (isAdmin) {
            await supportMessageModel.update({
                where: { id: supportMessageId },
                data: {
                    status: 'in_progress',
                },
            });

            // Create notification for client
            await prisma.notification.create({
                data: {
                    userId: supportMessage.userId,
                    title: 'Support Reply Received',
                    message: `Admin has replied to your support request: ${supportMessage.subject}`,
                    read: false,
                },
            });

            // Send email notification to client
            if (supportMessage.user) {
                sendSupportReplyEmail({
                    userEmail: supportMessage.user.email,
                    userName: `${supportMessage.user.firstName} ${supportMessage.user.lastName}`,
                    subject: supportMessage.subject,
                    message: supportMessage.message,
                    replyMessage: message,
                    replyDate: new Date(),
                }).catch(error => console.error('Failed to send support reply email:', error));
            }
        }

        revalidatePath('/dashboard/help');
        revalidatePath('/admin/support');

        return { success: true, data: reply };
    } catch (error: any) {
        console.error('Error replying to support message:', error);
        return { success: false, error: error.message || 'Failed to reply to support message' };
    }
}

export async function deleteSupportReply(replyId: string, isClient: boolean) {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
        throw new Error('Unauthorized');
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportReplyModel = getSupportReplyModel(prisma);

        const reply = await supportReplyModel.findUnique({
            where: { id: replyId },
            include: {
                supportMessage: true,
            },
        });

        if (!reply) {
            throw new Error('Reply not found');
        }

        // Check authorization
        if (currentUser.role !== 'admin' && reply.userId !== currentUser.id) {
            throw new Error('Unauthorized');
        }

        if (isClient) {
            await supportReplyModel.update({
                where: { id: replyId },
                data: { deletedByClient: true },
            });
        } else {
            if (currentUser.role !== 'admin') {
                throw new Error('Unauthorized');
            }
            await supportReplyModel.update({
                where: { id: replyId },
                data: { deletedByAdmin: true },
            });
        }

        revalidatePath('/dashboard/help');
        revalidatePath('/admin/support');

        return { success: true };
    } catch (error: any) {
        console.error('Error deleting reply:', error);
        return { success: false, error: error.message || 'Failed to delete reply' };
    }
}

export async function updateSupportMessageStatus(
    supportMessageId: string,
    status: 'open' | 'in_progress' | 'resolved' | 'closed'
) {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Unauthorized');
    }

    try {
        const { prisma } = await import('@/lib/prisma');
        const supportMessageModel = getSupportMessageModel(prisma);

        await supportMessageModel.update({
            where: { id: supportMessageId },
            data: { status },
        });

        revalidatePath('/admin/support');

        return { success: true };
    } catch (error: any) {
        console.error('Error updating support message status:', error);
        return { success: false, error: error.message || 'Failed to update status' };
    }
}
