'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Clock, CreditCard as CreditCardIcon } from 'lucide-react';
import { getAllCardRequests, approveCardRequest, declineCardRequest } from '@/app/actions/card-requests';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

interface CardRequest {
    id: string;
    status: 'pending' | 'approved' | 'declined';
    cardType?: string;
    createdAt: Date;
    requestReason?: string | null;
    declineReason?: string | null;
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    account: {
        id: string;
        accountNumber: string;
        name: string;
        type: string;
    };
}

const AdminCardRequests: React.FC = () => {
    const router = useRouter();
    const [requests, setRequests] = useState<CardRequest[]>([]);
    const [selectedRequest, setSelectedRequest] = useState<CardRequest | null>(null);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [declineReason, setDeclineReason] = useState('');

    useEffect(() => {
        async function loadRequests() {
            try {
                const allRequests = await getAllCardRequests();
                setRequests(allRequests as CardRequest[]);
            } catch (error) {
                console.error('Failed to load card requests:', error);
                toast({
                    title: 'Error',
                    description: 'Failed to load card requests',
                    variant: 'destructive',
                });
            }
        }
        loadRequests();
    }, []);

    const handleApprove = async (requestId: string) => {
        try {
            await approveCardRequest(requestId);
            toast({
                title: 'Success',
                description: 'Card request approved and card created successfully',
            });
            router.refresh();
            // Reload requests
            const allRequests = await getAllCardRequests();
            setRequests(allRequests as CardRequest[]);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to approve card request',
                variant: 'destructive',
            });
        }
    };

    const handleDeclineClick = (request: CardRequest) => {
        setSelectedRequest(request);
        setDeclineReason('');
        setShowDeclineModal(true);
    };

    const handleDecline = async () => {
        if (!selectedRequest) return;

        try {
            await declineCardRequest(selectedRequest.id, declineReason || undefined);
            toast({
                title: 'Success',
                description: 'Card request declined',
            });
            setShowDeclineModal(false);
            setSelectedRequest(null);
            setDeclineReason('');
            router.refresh();
            // Reload requests
            const allRequests = await getAllCardRequests();
            setRequests(allRequests as CardRequest[]);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to decline card request',
                variant: 'destructive',
            });
        }
    };

    const pendingRequests = requests.filter(r => r.status === 'pending');
    const processedRequests = requests.filter(r => r.status !== 'pending');

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <Badge className="bg-warning/20 text-warning border-warning/30">Pending</Badge>;
            case 'approved':
                return <Badge className="bg-success/20 text-success border-success/30">Approved</Badge>;
            case 'declined':
                return <Badge className="bg-destructive/20 text-destructive border-destructive/30">Declined</Badge>;
            default:
                return null;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="w-5 h-5 text-warning" />;
            case 'approved':
                return <CheckCircle className="w-5 h-5 text-success" />;
            case 'declined':
                return <XCircle className="w-5 h-5 text-destructive" />;
            default:
                return <CreditCardIcon className="w-5 h-5 text-muted-foreground" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-semibold">Card Requests</h2>
                    <p className="text-sm text-muted-foreground">
                        Review and manage card requests from clients
                    </p>
                </div>
            </div>

            {/* Pending Requests */}
            {pendingRequests.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                        Pending Requests ({pendingRequests.length})
                    </h3>
                    <Card className="border-border">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto no-scrollbar">
                                <table className="w-full banking-table">
                                    <thead>
                                        <tr>
                                            <th className="whitespace-nowrap">Client</th>
                                            <th className="whitespace-nowrap">Account</th>
                                            <th className="whitespace-nowrap">Card Type</th>
                                            <th className="whitespace-nowrap">Requested</th>
                                            <th className="whitespace-nowrap">Request Reason</th>
                                            <th className="whitespace-nowrap">Status</th>
                                            <th className="whitespace-nowrap">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pendingRequests.map(request => (
                                            <tr key={request.id}>
                                                <td className="font-medium">
                                                    {request.user.firstName} {request.user.lastName}
                                                    <br />
                                                    <span className="text-xs text-muted-foreground">{request.user.email}</span>
                                                </td>
                                                <td>
                                                    <div>
                                                        <span className="font-medium text-sm">{request.account.name}</span>
                                                        <br />
                                                        <span className="text-xs font-mono text-muted-foreground">
                                                            ...{request.account.accountNumber.slice(-4)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="capitalize font-medium text-sm px-2 py-1 bg-muted rounded">
                                                        {request.cardType || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="text-sm text-muted-foreground">
                                                    {new Date(request.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="text-sm text-muted-foreground max-w-xs truncate" title={request.requestReason || undefined}>
                                                    {request.requestReason || '-'}
                                                </td>
                                                <td>{getStatusBadge(request.status)}</td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="text-success border-success/30 hover:bg-success/10"
                                                            onClick={() => handleApprove(request.id)}
                                                        >
                                                            <CheckCircle className="w-4 h-4 mr-1" />
                                                            Approve
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="text-destructive border-destructive/30 hover:bg-destructive/10"
                                                            onClick={() => handleDeclineClick(request)}
                                                        >
                                                            <XCircle className="w-4 h-4 mr-1" />
                                                            Decline
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Processed Requests */}
            {processedRequests.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">
                        Processed Requests ({processedRequests.length})
                    </h3>
                    <Card className="border-border">
                        <CardContent className="p-0">
                            <div className="overflow-x-auto no-scrollbar">
                                <table className="w-full banking-table">
                                    <thead>
                                        <tr>
                                            <th className="whitespace-nowrap">Client</th>
                                            <th className="whitespace-nowrap">Account</th>
                                            <th className="whitespace-nowrap">Card Type</th>
                                            <th className="whitespace-nowrap">Requested</th>
                                            <th className="whitespace-nowrap">Request Reason</th>
                                            <th className="whitespace-nowrap">Status</th>
                                            {processedRequests.some(r => r.declineReason) && <th className="whitespace-nowrap">Decline Reason</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {processedRequests.map(request => (
                                            <tr key={request.id}>
                                                <td className="font-medium">
                                                    {request.user.firstName} {request.user.lastName}
                                                    <br />
                                                    <span className="text-xs text-muted-foreground">{request.user.email}</span>
                                                </td>
                                                <td>
                                                    <div>
                                                        <span className="font-medium text-sm">{request.account.name}</span>
                                                        <br />
                                                        <span className="text-xs font-mono text-muted-foreground">
                                                            ...{request.account.accountNumber.slice(-4)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="capitalize font-medium text-sm px-2 py-1 bg-muted rounded">
                                                        {request.cardType || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className="text-sm text-muted-foreground">
                                                    {new Date(request.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="text-sm text-muted-foreground max-w-xs truncate" title={request.requestReason || undefined}>
                                                    {request.requestReason || '-'}
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2">
                                                        {getStatusIcon(request.status)}
                                                        {getStatusBadge(request.status)}
                                                    </div>
                                                </td>
                                                {processedRequests.some(r => r.declineReason) && (
                                                    <td className="text-sm text-muted-foreground max-w-xs truncate" title={request.declineReason || undefined}>
                                                        {request.declineReason || '-'}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {requests.length === 0 && (
                <Card className="border-border">
                    <CardContent className="py-12 text-center">
                        <CreditCardIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <h3 className="font-semibold text-foreground mb-2">No Card Requests</h3>
                        <p className="text-sm text-muted-foreground">
                            There are no card requests to review at this time
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Decline Modal */}
            <Dialog open={showDeclineModal} onOpenChange={setShowDeclineModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Decline Card Request</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for declining this card request. The client will be notified.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {selectedRequest && (
                            <div className="bg-muted/50 p-3 rounded text-sm">
                                <p className="font-medium">Client: {selectedRequest.user.firstName} {selectedRequest.user.lastName}</p>
                                <p className="text-muted-foreground">Account: {selectedRequest.account.name} (...{selectedRequest.account.accountNumber.slice(-4)})</p>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="reason">Reason (Optional)</Label>
                            <Textarea
                                id="reason"
                                placeholder="Enter reason for declining this request..."
                                value={declineReason}
                                onChange={(e) => setDeclineReason(e.target.value)}
                                rows={4}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowDeclineModal(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDecline}
                        >
                            Decline Request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminCardRequests;

