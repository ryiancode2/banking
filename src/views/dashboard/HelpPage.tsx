'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, HelpCircle, Mail, Phone, Clock, MessageSquareMore } from 'lucide-react';
import { createSupportMessage, getClientSupportMessages } from '@/app/actions/support';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface HelpPageProps {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

const faqs = [
    {
        question: 'How do I reset my Online ID or Password?',
        answer: 'You can reset your credentials by clicking the "Forgot ID/Password?" link on the sign-in page. You will need your account number and the phone number associated with your account.',
    },
    {
        question: 'How do I set up alerts for my account?',
        answer: 'Navigate to Settings > Communication Preferences to manage your security and transaction alerts via email or push notifications.',
    },
    {
        question: 'When will my transferred funds be available?',
        answer: 'Internal transfers between your Fortis Global Bank accounts are usually instant. External transfers and wires may take 1-3 business days depending on the destination bank.',
    },
    {
        question: 'Is my account protected against fraud?',
        answer: 'Yes, we provide $0 Liability Guarantee for unauthorized transactions and use advanced 256-bit encryption for all your activities.',
    },
    {
        question: 'How do I order a new debit card?',
        answer: 'Go to Card Management and select "Request New Card". You can choose from our available card types and it will be mailed to your address on file within 5-7 business days.',
    },
];

const HelpPage: React.FC<HelpPageProps> = ({ user }) => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('faq');
    const [showContactForm, setShowContactForm] = useState(false);
    const [formData, setFormData] = useState({
        subject: '',
        priority: 'normal',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [supportMessages, setSupportMessages] = useState<any[]>([]);
    const [loadingMessages, setLoadingMessages] = useState(false);

    useEffect(() => {
        if (activeTab === 'messages') {
            loadMessages();
        }
    }, [activeTab]);

    const loadMessages = async () => {
        try {
            setLoadingMessages(true);
            const messages = await getClientSupportMessages();
            setSupportMessages(messages);
        } catch (error) {
            console.error('Failed to load support messages:', error);
        } finally {
            setLoadingMessages(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const formDataToSubmit = new FormData();
            formDataToSubmit.append('subject', formData.subject);
            formDataToSubmit.append('priority', formData.priority);
            formDataToSubmit.append('message', formData.message);

            const result = await createSupportMessage(formDataToSubmit);

            if (result.success) {
                toast({
                    title: 'Message Sent',
                    description: 'Your support request has been submitted successfully.',
                });
                setShowContactForm(false);
                setFormData({
                    subject: '',
                    priority: 'normal',
                    message: '',
                });
                if (activeTab === 'messages') {
                    loadMessages();
                } else {
                    setActiveTab('messages');
                }
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            console.error('Error submitting support message:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to submit support message.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Help & Support</h1>
                <p className="text-muted-foreground">
                    Find answers to common questions or contact our support team
                </p>
            </div>

            {/* Contact Support Button */}
            <Card className="border-border bg-accent/5">
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                        <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <MessageSquare className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <h3 className="font-bold text-foreground">Need Assistance?</h3>
                                <p className="text-sm text-muted-foreground max-w-[280px]">
                                    Contact our support team and we'll get back to you soon
                                </p>
                            </div>
                        </div>
                        <Button onClick={() => setShowContactForm(true)} className="w-full sm:w-auto">
                            <Mail className="w-4 h-4 mr-2" />
                            Contact Support
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Links */}
            <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-2 md:overflow-visible md:mx-0 md:px-0 md:pb-0">
                <div className="flex md:grid md:grid-cols-3 gap-4 w-max md:w-full">
                    <Card className="border-border hover:shadow-md transition-shadow w-[200px] md:w-auto shrink-0">
                        <CardContent className="p-4 text-center">
                            <Phone className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <h3 className="font-semibold text-sm mb-1">Phone Support</h3>
                            <p className="text-xs text-muted-foreground mb-2">24/7 Available</p>
                            <p className="text-sm font-mono whitespace-nowrap">1-800-432-1000</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border hover:shadow-md transition-shadow w-[200px] md:w-auto shrink-0">
                        <CardContent className="p-4 text-center">
                            <Mail className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <h3 className="font-semibold text-sm mb-1">Email Support</h3>
                            <p className="text-xs text-muted-foreground mb-2 whitespace-nowrap">Response within 24h</p>
                            <p className="text-sm truncate">support@bankofamerica.com</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border hover:shadow-md transition-shadow w-[200px] md:w-auto shrink-0">
                        <CardContent className="p-4 text-center">
                            <Clock className="w-8 h-8 mx-auto mb-2 text-primary" />
                            <h3 className="font-semibold text-sm mb-1">Business Hours</h3>
                            <p className="text-xs text-muted-foreground whitespace-nowrap">Mon-Fri: 8AM-8PM EST</p>
                            <p className="text-xs text-muted-foreground whitespace-nowrap">Sat-Sun: 9AM-5PM EST</p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* FAQ and Messages Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="faq">
                        <HelpCircle className="w-4 h-4 mr-2" />
                        FAQ
                    </TabsTrigger>
                    <TabsTrigger value="messages">
                        <MessageSquareMore className="w-4 h-4 mr-2" />
                        My Messages
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="faq" className="mt-6">
                    <Card className="border-border">
                        <CardHeader>
                            <CardTitle>Frequently Asked Questions</CardTitle>
                            <CardDescription>
                                Find answers to common questions about our services
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {faqs.map((faq, index) => (
                                    <AccordionItem key={index} value={`item-${index}`}>
                                        <AccordionTrigger className="text-left">
                                            <div className="flex items-center gap-2">
                                                <HelpCircle className="w-4 h-4 text-primary shrink-0" />
                                                <span className="font-medium">{faq.question}</span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="text-muted-foreground pl-6">
                                            {faq.answer}
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="messages" className="mt-6">
                    <Card className="border-border">
                        <CardHeader>
                            <CardTitle>My Support Messages</CardTitle>
                            <CardDescription>
                                View your support requests and responses from our team
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loadingMessages ? (
                                <div className="text-center py-8 text-muted-foreground">Loading messages...</div>
                            ) : supportMessages.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                                    <p>You haven't submitted any support messages yet.</p>
                                    <Button
                                        variant="outline"
                                        className="mt-4"
                                        onClick={() => setShowContactForm(true)}
                                    >
                                        <Mail className="w-4 h-4 mr-2" />
                                        Contact Support
                                    </Button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {supportMessages.map((message: any) => (
                                        <Card key={message.id} className="border-border">
                                            <CardHeader>
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <CardTitle className="text-base">{message.subject}</CardTitle>
                                                            <Badge className={
                                                                message.status === 'open' ? 'bg-blue-500/20 text-blue-700' :
                                                                    message.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-700' :
                                                                        message.status === 'resolved' ? 'bg-green-500/20 text-green-700' :
                                                                            'bg-gray-500/20 text-gray-700'
                                                            }>
                                                                {message.status.replace('_', ' ')}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            {new Date(message.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="bg-muted/50 p-3 rounded-lg">
                                                    <p className="text-sm font-medium mb-1">Your Message:</p>
                                                    <p className="text-sm whitespace-pre-wrap">{message.message}</p>
                                                </div>

                                                {message.supportReplies && message.supportReplies.length > 0 && (
                                                    <div className="space-y-3 pt-4 border-t border-border">
                                                        <h4 className="font-semibold text-sm">Responses:</h4>
                                                        {message.supportReplies.map((reply: any) => (
                                                            <div
                                                                key={reply.id}
                                                                className={`p-3 rounded-lg ${reply.isAdmin
                                                                    ? 'bg-primary/5 border border-primary/20'
                                                                    : 'bg-muted/50'
                                                                    }`}
                                                            >
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    {reply.isAdmin ? (
                                                                        <Badge variant="default" className="text-xs">
                                                                            Admin Response
                                                                        </Badge>
                                                                    ) : (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            Your Reply
                                                                        </Badge>
                                                                    )}
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {new Date(reply.createdAt).toLocaleString()}
                                                                    </span>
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
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Contact Support Dialog */}
            <Dialog open={showContactForm} onOpenChange={setShowContactForm}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Contact Support</DialogTitle>
                        <DialogDescription>
                            Fill out the form below and our support team will get back to you as soon as possible.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="subject">Subject *</Label>
                            <Input
                                id="subject"
                                value={formData.subject}
                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                placeholder="Brief description of your issue"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="priority">Priority</Label>
                            <Select
                                value={formData.priority}
                                onValueChange={(value) => setFormData({ ...formData, priority: value })}
                            >
                                <SelectTrigger id="priority">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">Low - General inquiry</SelectItem>
                                    <SelectItem value="normal">Normal - Standard issue</SelectItem>
                                    <SelectItem value="high">High - Urgent matter</SelectItem>
                                    <SelectItem value="urgent">Urgent - Requires immediate attention</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="message">Message *</Label>
                            <Textarea
                                id="message"
                                value={formData.message}
                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                placeholder="Please describe your issue in detail..."
                                rows={6}
                                required
                            />
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setShowContactForm(false);
                                    setFormData({
                                        subject: '',
                                        priority: 'normal',
                                        message: '',
                                    });
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Submitting...' : 'Submit Message'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default HelpPage;
