'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, User, Clock, Trash2, Send, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { getAllSupportMessages, replyToSupportMessage, deleteSupportReply, updateSupportMessageStatus } from '@/app/actions/support';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface SupportMessage {
    id: string;
    subject: string;
    message: string;
    status: string;
    priority: string;
    createdAt: string;
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    supportReplies: Array<{
        id: string;
        message: string;
        isAdmin: boolean;
        createdAt: string;
        user: {
            id: string;
            firstName: string;
            lastName: string;
            role: string;
        };
        deletedByAdmin: boolean;
    }>;
}

const AdminSupport: React.FC = () => {
    const router = useRouter();
    const [messages, setMessages] = useState<SupportMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<SupportMessage | null>(null);
    const [showReplyDialog, setShowReplyDialog] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; replyId: string | null; isClient: boolean }>({
        open: false,
        replyId: null,
        isClient: false,
    });

    useEffect(() => {
        loadMessages();
    }, []);

    const loadMessages = async () => {
        try {
            setLoading(true);
            const data = await getAllSupportMessages();
            setMessages(data as SupportMessage[]);
        } catch (error) {
            console.error('Failed to load support messages:', error);
            toast({
                title: 'Error',
                description: 'Failed to load support messages',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleReply = async () => {
        if (!selectedMessage || !replyText.trim()) {
            toast({
                title: 'Error',
                description: 'Please enter a reply message',
                variant: 'destructive',
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await replyToSupportMessage(selectedMessage.id, replyText);

            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'Reply sent successfully',
                });
                setReplyText('');
                setShowReplyDialog(false);
                router.refresh();
                await loadMessages();
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'Failed to send reply',
                    variant: 'destructive',
                });
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to send reply',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteReply = async () => {
        if (!deleteDialog.replyId) return;

        try {
            const result = await deleteSupportReply(deleteDialog.replyId, deleteDialog.isClient);
            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'Reply deleted successfully',
                });
                setDeleteDialog({ open: false, replyId: null, isClient: false });
                router.refresh();
                await loadMessages();
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'Failed to delete reply',
                    variant: 'destructive',
                });
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to delete reply',
                variant: 'destructive',
            });
        }
    };

    const handleStatusChange = async (messageId: string, status: string) => {
        try {
            const result = await updateSupportMessageStatus(messageId, status as any);
            if (result.success) {
                toast({
                    title: 'Success',
                    description: 'Status updated successfully',
                });
                router.refresh();
                await loadMessages();
            } else {
                toast({
                    title: 'Error',
                    description: result.error || 'Failed to update status',
                    variant: 'destructive',
                });
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update status',
                variant: 'destructive',
            });
        }
    };

    const getStatusBadge = (status: string) => {
        const variants: Record<string, string> = {
            open: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
            in_progress: 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30',
            resolved: 'bg-green-500/20 text-green-700 border-green-500/30',
            closed: 'bg-gray-500/20 text-gray-700 border-gray-500/30',
        };
        return variants[status] || variants.open;
    };

    const getPriorityBadge = (priority: string) => {
        const variants: Record<string, string> = {
            low: 'bg-gray-500/20 text-gray-700 border-gray-500/30',
            normal: 'bg-blue-500/20 text-blue-700 border-blue-500/30',
            high: 'bg-orange-500/20 text-orange-700 border-orange-500/30',
            urgent: 'bg-red-500/20 text-red-700 border-red-500/30',
        };
        return variants[priority] || variants.normal;
    };

    if (loading) {
        return <div className="text-center py-12 text-muted-foreground">Loading support messages...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Support Messages</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage and respond to client support requests
                    </p>
                </div>
            </div>

            {messages.length === 0 ? (
                <Card className="border-border">
                    <CardContent className="py-12 text-center">
                        <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">No support messages found</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {messages.map((message) => (
                        <Card key={message.id} className="border-border">
                            <CardHeader className="p-4 sm:p-6">
                                <div className="flex flex-col lg:flex-row items-start justify-between gap-4">
                                    <div className="flex-1 w-full">
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <CardTitle className="text-lg font-bold">{message.subject}</CardTitle>
                                            <div className="flex items-center gap-2">
                                                <Badge className={getStatusBadge(message.status)}>
                                                    {message.status.replace('_', ' ')}
                                                </Badge>
                                                <Badge className={getPriorityBadge(message.priority)}>
                                                    {message.priority}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                                <User className="w-3 h-3" />
                                                <span className="font-medium">{message.user.firstName} {message.user.lastName}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                <span>{new Date(message.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-border">
                                        <Select
                                            value={message.status}
                                            onValueChange={(value) => handleStatusChange(message.id, value)}
                                        >
                                            <SelectTrigger className="w-full sm:w-40 h-9">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="open">Open</SelectItem>
                                                <SelectItem value="in_progress">In Progress</SelectItem>
                                                <SelectItem value="resolved">Resolved</SelectItem>
                                                <SelectItem value="closed">Closed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="w-full sm:w-auto h-9"
                                            onClick={() => {
                                                setSelectedMessage(message);
                                                setShowReplyDialog(true);
                                                setReplyText('');
                                            }}
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            Reply
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="bg-muted/50 p-4 rounded-lg">
                                    <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                                </div>

                                {message.supportReplies && message.supportReplies.length > 0 && (
                                    <div className="space-y-3 pt-4 border-t border-border">
                                        <h4 className="font-semibold text-sm">Conversation History</h4>
                                        {message.supportReplies.map((reply) => (
                                            <div
                                                key={reply.id}
                                                className={`p-3 rounded-lg ${reply.isAdmin
                                                    ? 'bg-primary/5 border border-primary/20'
                                                    : 'bg-muted/50'
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex items-center gap-2">
                                                        {reply.isAdmin ? (
                                                            <Badge variant="default" className="text-xs">
                                                                Admin
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline" className="text-xs">
                                                                {reply.user.firstName} {reply.user.lastName}
                                                            </Badge>
                                                        )}
                                                        <span className="text-xs text-muted-foreground">
                                                            {new Date(reply.createdAt).toLocaleString()}
                                                        </span>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            setDeleteDialog({
                                                                open: true,
                                                                replyId: reply.id,
                                                                isClient: !reply.isAdmin,
                                                            });
                                                        }}
                                                        className="h-6 w-6 p-0"
                                                    >
                                                        <Trash2 className="w-3 h-3 text-destructive" />
                                                    </Button>
                                                </div>
                                                <p className="text-sm whitespace-pre-wrap">{reply.message}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Reply Dialog */}
            <Dialog open={showReplyDialog} onOpenChange={setShowReplyDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Reply to Support Message</DialogTitle>
                        <DialogDescription>
                            Respond to {selectedMessage?.user.firstName} {selectedMessage?.user.lastName}'s support request
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="bg-muted/50 p-3 rounded-lg">
                            <p className="text-sm font-medium mb-1">Original Message:</p>
                            <p className="text-sm text-muted-foreground">{selectedMessage?.subject}</p>
                            <p className="text-sm mt-2">{selectedMessage?.message}</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="reply">Your Reply *</Label>
                            <Textarea
                                id="reply"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Type your reply here..."
                                rows={6}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowReplyDialog(false);
                                setReplyText('');
                            }}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleReply} disabled={isSubmitting || !replyText.trim()}>
                            {isSubmitting ? 'Sending...' : 'Send Reply'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Reply Dialog */}
            <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Reply</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this reply? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteReply}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default AdminSupport;

