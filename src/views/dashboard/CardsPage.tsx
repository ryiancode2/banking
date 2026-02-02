'use client';

import React, { useState, useEffect } from 'react';
import DebitCardDisplay from '@/components/banking/DebitCardDisplay';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { CreditCard, Plus, Shield, Clock, CheckCircle, XCircle, Lock } from 'lucide-react';
import { toggleCardLockAction, getUserCards } from '@/app/actions/cards';
import { createCardRequest, getUserCardRequests } from '@/app/actions/card-requests';
import { getAvailableCardTypes } from '@/app/actions/card-types';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DebitCard } from '@/types/banking';

interface CardsPageProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  accounts: Array<{
    id: string;
    accountNumber: string;
    name: string;
    type: string;
  }>;
}

const CardsPage: React.FC<CardsPageProps> = ({ user, accounts }) => {
  const router = useRouter();
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);
  const [verificationToken, setVerificationToken] = useState('');
  const [pendingCardId, setPendingCardId] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cards, setCards] = useState<DebitCard[]>([]);
  const [requests, setRequests] = useState<Array<{
    id: string;
    status: string;
    createdAt: Date | string;
    account: {
      accountNumber: string;
      name: string;
    };
  }>>([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedCardType, setSelectedCardType] = useState<string>('');
  const [requestReason, setRequestReason] = useState('');
  const [availableCardTypes, setAvailableCardTypes] = useState<Array<{ cardType: string; available: boolean; minimumBalance?: number }>>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [userCards, userRequests, cardTypes] = await Promise.all([
          getUserCards(user.id),
          getUserCardRequests(user.id),
          getAvailableCardTypes(user.id),
        ]);
        setCards(userCards);
        setRequests(userRequests);
        setAvailableCardTypes(cardTypes);
        if (cardTypes.length > 0 && !selectedCardType) {
          setSelectedCardType(cardTypes[0].cardType);
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    }
    loadData();
  }, [user.id]);

  const handleRequestCard = async () => {
    if (!selectedAccountId) {
      toast({
        title: 'Error',
        description: 'Please select an account',
        variant: 'destructive',
      });
      return;
    }

    if (!selectedCardType) {
      toast({
        title: 'Error',
        description: 'Please select a card type',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Check if account already has an active card
      const selectedAccount = accounts.find(acc => acc.id === selectedAccountId);
      const hasActiveCard = cards.some(c => c.linkedAccountId === selectedAccountId && c.status === 'active');

      if (hasActiveCard && !requestReason.trim()) {
        toast({
          title: 'Reason Required',
          description: 'Please provide a reason for requesting a replacement card',
          variant: 'destructive',
        });
        return;
      }

      const result: any = await createCardRequest(
        selectedAccountId,
        selectedCardType,
        hasActiveCard ? requestReason.trim() : undefined
      );

      if (result.requires2FA) {
        // Handle 2FA requirement if needed
        toast({
          title: '2FA Required',
          description: 'Please verify with your authenticator app',
          variant: 'destructive',
        });
        return;
      }

      toast({
        title: 'Success',
        description: 'Card request submitted successfully. You will be notified via email once it\'s reviewed.',
      });
      setShowRequestModal(false);
      setSelectedAccountId('');
      setRequestReason('');
      if (availableCardTypes.length > 0) {
        setSelectedCardType(availableCardTypes[0].cardType);
      } else {
        setSelectedCardType('');
      }
      router.refresh();
      // Reload requests
      const userRequests = await getUserCardRequests(user.id);
      setRequests(userRequests);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit card request',
        variant: 'destructive',
      });
    }
  };

  const handleToggleLock = async (cardId: string, twoFactorToken?: string) => {
    try {
      const result: any = await toggleCardLockAction(cardId, twoFactorToken);

      if (result.requires2FA) {
        // Show verification dialog
        setPendingCardId(cardId);
        setShowVerificationDialog(true);
        setVerificationToken('');
        return;
      }

      setCards(prev => prev.map(c =>
        c.id === cardId ? { ...c, status: result.status || c.status } : c
      ));
      toast({
        title: 'Card Updated',
        description: `Card is now ${result.status}`,
      });
      router.refresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update card status',
        variant: 'destructive',
      });
    }
  };

  const handleVerifyUnlock = async () => {
    if (!pendingCardId || !verificationToken) return;

    try {
      setIsVerifying(true);
      await handleToggleLock(pendingCardId, verificationToken);
      setShowVerificationDialog(false);
      setPendingCardId(null);
      setVerificationToken('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Verification failed',
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerificationTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setVerificationToken(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Card Management</h1>
        <Button variant="outline" size="sm" onClick={() => setShowRequestModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Request New Card
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cards List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Your Cards</h2>
          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 md:overflow-visible md:mx-0 md:px-0">
            <div className="flex flex-nowrap md:block gap-4 w-max md:w-full pb-2 md:pb-0">
              {cards.length > 0 ? (
                cards.map(card => (
                  <div key={card.id} className="w-[300px] md:w-auto shrink-0 md:mb-4">
                    <DebitCardDisplay card={card} onToggleLock={() => handleToggleLock(card.id)} />
                  </div>
                ))
              ) : (
                <Card className="border-border w-[300px] md:w-full shrink-0">
                  <CardContent className="py-12 text-center">
                    <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">No Cards Yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Request a debit card to start using your account
                    </p>
                    <Button onClick={() => setShowRequestModal(true)}>Request Card</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>

        {/* Card Security Info */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Security Features</h2>
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="w-5 h-5 text-secondary" />
                Card Protection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Fraud Monitoring</p>
                    <p className="text-xs text-muted-foreground">
                      24/7 monitoring for suspicious activity on all transactions
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Zero Liability</p>
                    <p className="text-xs text-muted-foreground">
                      You won&apos;t be held responsible for unauthorized charges
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Instant Lock</p>
                    <p className="text-xs text-muted-foreground">
                      Lock and unlock your card instantly from the app
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">Transaction Alerts</p>
                    <p className="text-xs text-muted-foreground">
                      Real-time notifications for every card transaction
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base">Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start text-sm">
                Report Lost or Stolen Card
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                Dispute a Transaction
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                Travel Notification
              </Button>
            </CardContent>
          </Card>

          {/* Pending Requests */}
          {requests.filter(r => r.status === 'pending').length > 0 && (
            <Card className="border-border mt-4">
              <CardHeader>
                <CardTitle className="text-base">Pending Card Requests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {requests
                  .filter(r => r.status === 'pending')
                  .map(request => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-muted/50 rounded">
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-warning" />
                        <div>
                          <p className="font-medium text-sm">{request.account.name}</p>
                          <p className="text-xs text-muted-foreground">
                            ...{request.account.accountNumber.slice(-4)} • {(request as any).cardType ? `${String((request as any).cardType).charAt(0).toUpperCase() + String((request as any).cardType).slice(1)} • ` : ''}Requested {new Date(request.createdAt as string | Date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-warning/20 text-warning rounded">Pending</span>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* 2FA Verification Dialog for Card Unlock */}
      <Dialog open={showVerificationDialog} onOpenChange={setShowVerificationDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Two-Factor Authentication Required
            </DialogTitle>
            <DialogDescription>
              To unlock this card, please enter the 6-digit code from your authenticator app.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="verifyCode">Verification Code</Label>
              <Input
                id="verifyCode"
                type="text"
                value={verificationToken}
                onChange={handleVerificationTokenChange}
                placeholder="000000"
                className="h-12 text-center text-2xl font-mono tracking-widest"
                maxLength={6}
                autoFocus
              />
              <p className="text-xs text-muted-foreground text-center">
                Enter the 6-digit code from your authenticator app
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowVerificationDialog(false);
              setPendingCardId(null);
              setVerificationToken('');
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleVerifyUnlock}
              disabled={isVerifying || verificationToken.length !== 6}
            >
              {isVerifying ? 'Verifying...' : 'Verify & Unlock'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Request Card Modal */}
      <Dialog open={showRequestModal} onOpenChange={setShowRequestModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request New Debit Card</DialogTitle>
            <DialogDescription>
              Select an account to link your new debit card to. The card will be sent to your registered address once approved.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Account</Label>
              <Select value={selectedAccountId} onValueChange={(value) => {
                setSelectedAccountId(value);
                // Reset reason when account changes
                setRequestReason('');
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No accounts available</div>
                  ) : (
                    accounts.map(account => {
                      const hasActiveCard = cards.some(c => c.linkedAccountId === account.id && c.status === 'active');
                      return (
                        <SelectItem key={account.id} value={account.id}>
                          <div className="flex items-center justify-between gap-4">
                            <span>{account.name}</span>
                            <span className="text-muted-foreground text-sm">
                              ...{account.accountNumber.slice(-4)}
                              {hasActiveCard && <span className="ml-2 text-warning">(Has active card)</span>}
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Select Card Type</Label>
              <Select
                value={selectedCardType}
                onValueChange={setSelectedCardType}
                disabled={availableCardTypes.filter(ct => ct.available).length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a card type" />
                </SelectTrigger>
                <SelectContent>
                  {availableCardTypes.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No card types available</div>
                  ) : (
                    availableCardTypes.map(cardType => {
                      const minBalance = Number((cardType as any).minimumBalance || 0);
                      return (
                        <SelectItem key={cardType.cardType} value={cardType.cardType}>
                          <div className="flex items-center justify-between gap-4 w-full">
                            <div className="flex items-center gap-2">
                              <CreditCard className="w-4 h-4" />
                              <span className="capitalize">{cardType.cardType}</span>
                            </div>
                            {minBalance > 0 && (
                              <span className="text-xs text-muted-foreground">
                                Min: ${minBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </span>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })
                  )}
                </SelectContent>
              </Select>
              {availableCardTypes.length === 0 && (
                <p className="text-sm text-destructive mt-2">
                  No card types are currently available for your account balance. Please check back later or contact support.
                </p>
              )}
              {availableCardTypes.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Card types are filtered based on your total account balance. Only qualifying card types are shown.
                </p>
              )}
            </div>

            {selectedAccountId && cards.some(c => c.linkedAccountId === selectedAccountId && c.status === 'active') && (
              <div className="space-y-2">
                <Label htmlFor="requestReason">
                  Reason for Replacement <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="requestReason"
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  placeholder="e.g., Lost card, damaged card, upgrading to different card type, etc."
                  rows={3}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  This account already has an active card. Please provide a reason for requesting a replacement.
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRequestModal(false);
              setSelectedAccountId('');
              setRequestReason('');
              setSelectedCardType('');
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleRequestCard}
              disabled={!selectedAccountId || !selectedCardType || (cards.some(c => c.linkedAccountId === selectedAccountId && c.status === 'active') && !requestReason.trim())}
            >
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CardsPage;
