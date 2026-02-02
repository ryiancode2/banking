'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CheckCircle, XCircle, Loader2, Globe, Send, ArrowLeftRight, AlertTriangle, Shield, Mail, Building2, CreditCard } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { initiateWireTransferAction } from '@/app/actions/transactions';
import { sendToFriend } from '@/app/actions/send-to-friend';
import { initiateInternalTransfer } from '@/app/actions/internal-transfer';
import { transferToVerifiedBank, getVerifiedBanksForClient } from '@/app/actions/verified-banks';
import { getUtilityPayeesForClient, payUtilityPayee } from '@/app/actions/utility-payees';
import { useRouter } from 'next/navigation';
import { Textarea } from '@/components/ui/textarea';

type TransferStep = 'input' | 'review' | 'processing' | 'success' | 'failure';

interface TransferPageProps {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    accounts: Array<{
      id: string;
      accountNumber: string;
      name: string;
      availableBalance: number | string;
    }>;
    role: string;
  };
}

const TransferPage: React.FC<TransferPageProps> = ({ user }) => {
  const router = useRouter();
  const hasMultipleAccounts = user.accounts.length > 1;
  const [activeTab, setActiveTab] = useState(hasMultipleAccounts ? 'friend' : 'friend');
  const [step, setStep] = useState<TransferStep>('input');
  const [errorCode, setErrorCode] = useState<string>('');
  const [referenceId, setReferenceId] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);
  const [verificationMethod, setVerificationMethod] = useState<'email' | 'twoFactor'>('email');

  // Send to Friend state
  const [friendFormData, setFriendFormData] = useState({
    sourceAccountId: '',
    recipientEmail: '',
    recipientName: '',
    amount: 0,
    message: '',
  });

  // Internal Transfer state
  const [internalFormData, setInternalFormData] = useState({
    sourceAccountId: '',
    destinationAccountId: '',
    amount: 0,
    description: '',
  });

  // Other Banks state
  const [bankFormData, setBankFormData] = useState({
    sourceAccountId: '',
    bankCode: '',
    accountNumber: '',
    recipientName: '',
    amount: 0,
  });
  const [verifiedBanks, setVerifiedBanks] = useState<Array<{
    id: string;
    bankName: string;
    bankCode: string;
    country: string;
  }>>([]);
  const [selectedBank, setSelectedBank] = useState<{ bankCode: string; bankName: string } | null>(null);
  const [accountVerified, setAccountVerified] = useState(false);
  const [verifiedAccountName, setVerifiedAccountName] = useState('');

  // Utility Payees state
  const [utilityPayees, setUtilityPayees] = useState<Array<{
    id: string;
    name: string;
    category: string;
    country: string;
  }>>([]);
  const [selectedUtility, setSelectedUtility] = useState<string>('');

  // Wire Transfer state (existing)
  const [wireFormData, setWireFormData] = useState({
    sourceAccountId: '',
    beneficiaryName: '',
    bankName: '',
    iban: '',
    swiftCode: '',
    amount: 0,
    currency: 'USD'
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [banks, payees] = await Promise.all([
          getVerifiedBanksForClient(),
          getUtilityPayeesForClient(),
        ]);
        setVerifiedBanks(banks);
        setUtilityPayees(payees);
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    }
    loadData();
  }, []);

  const [pendingAction, setPendingAction] = useState<string | null>(null);

  // Handle tab change
  const handleTabChange = (value: string) => {
    // Prevent switching to internal tab if user has only one account
    if (value === 'internal' && !hasMultipleAccounts) {
      return;
    }
    setActiveTab(value);
    setStep('input');
    setErrorCode('');
    setReferenceId('');
    setAccountVerified(false);
    setVerifiedAccountName('');
    setSelectedBank(null);
    setPendingAction(null);
  };

  // Ensure active tab is valid on mount
  useEffect(() => {
    if (activeTab === 'internal' && !hasMultipleAccounts) {
      setActiveTab('friend');
    }
  }, [hasMultipleAccounts, activeTab]);

  // Send to Friend handlers
  const handleSendToFriend = async (token?: string) => {
    if (!friendFormData.sourceAccountId || !friendFormData.recipientEmail || !friendFormData.recipientName || !friendFormData.amount) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    const sourceAccount = user.accounts.find(a => a.id === friendFormData.sourceAccountId);
    if (sourceAccount && friendFormData.amount > Number(sourceAccount.availableBalance)) {
      toast({ title: 'Error', description: 'Insufficient funds', variant: 'destructive' });
      return;
    }

    setStep('processing');
    try {
      const result = await sendToFriend(
        friendFormData.sourceAccountId,
        friendFormData.recipientEmail,
        friendFormData.recipientName,
        friendFormData.amount,
        friendFormData.message,
        token
      );

      if (result.requiresVerification) {
        setVerificationMethod(result.method === 'email' ? 'email' : 'twoFactor');
        setShowVerificationDialog(true);
        setVerificationCode('');
        setStep('input');
        return;
      }

      if (result.success) {
        setReferenceId(result.referenceId || '');
        setStep('success');
        setShowVerificationDialog(false);
        router.refresh();
      } else {
        setErrorCode(result.errorCode || 'ERR_UNKNOWN');
        setStep('failure');
        setShowVerificationDialog(false);
      }
    } catch (error: any) {
      setErrorCode(error.message || 'ERR_UNKNOWN');
      setStep('failure');
      setShowVerificationDialog(false);
    }
  };

  // Internal Transfer handlers
  const handleInternalTransfer = async (token?: string) => {
    if (!internalFormData.sourceAccountId || !internalFormData.destinationAccountId || !internalFormData.amount) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    if (internalFormData.sourceAccountId === internalFormData.destinationAccountId) {
      toast({ title: 'Error', description: 'Source and destination accounts must be different', variant: 'destructive' });
      return;
    }

    const sourceAccount = user.accounts.find(a => a.id === internalFormData.sourceAccountId);
    if (sourceAccount && internalFormData.amount > Number(sourceAccount.availableBalance)) {
      toast({ title: 'Error', description: 'Insufficient funds', variant: 'destructive' });
      return;
    }

    setStep('processing');
    try {
      const result = await initiateInternalTransfer(
        internalFormData.sourceAccountId,
        internalFormData.destinationAccountId,
        internalFormData.amount,
        internalFormData.description,
        token
      );

      if (result.requiresVerification) {
        setVerificationMethod(result.method === 'email' ? 'email' : 'twoFactor');
        setShowVerificationDialog(true);
        setVerificationCode('');
        setStep('input');
        return;
      }

      if (result.success) {
        setReferenceId(result.referenceId || '');
        setStep('success');
        setShowVerificationDialog(false);
        router.refresh();
      } else {
        setErrorCode(result.errorCode || 'ERR_UNKNOWN');
        setStep('failure');
        setShowVerificationDialog(false);
      }
    } catch (error: any) {
      setErrorCode(error.message || 'ERR_UNKNOWN');
      setStep('failure');
      setShowVerificationDialog(false);
    }
  };

  // Verify bank account
  const handleVerifyAccount = async () => {
    if (!bankFormData.bankCode || !bankFormData.accountNumber) {
      toast({ title: 'Error', description: 'Please enter bank code and account number', variant: 'destructive' });
      return;
    }

    try {
      const { verifyBankAccount } = await import('@/app/actions/verified-banks');
      const result = await verifyBankAccount(bankFormData.bankCode, bankFormData.accountNumber);
      if (result && result.verified) {
        setAccountVerified(true);
        setVerifiedAccountName(result.accountName || '');
        setBankFormData({ ...bankFormData, recipientName: result.accountName || '' });
        toast({
          title: 'Account Verified',
          description: `Account verified for ${result.bankName}`,
        });
      } else {
        toast({
          title: 'Verification Failed',
          description: (result as any)?.error || 'Account not found or not verified',
          variant: 'destructive',
        });
        setAccountVerified(false);
      }
    } catch (error: any) {
      toast({
        title: 'Verification Failed',
        description: error.message || 'Account not found or not verified',
        variant: 'destructive',
      });
      setAccountVerified(false);
    }
  };

  // Transfer to Other Bank
  const handleBankTransfer = async (token?: string) => {
    if (!bankFormData.sourceAccountId || !bankFormData.bankCode || !bankFormData.accountNumber || !bankFormData.amount) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    if (!accountVerified) {
      toast({ title: 'Error', description: 'Please verify the account first', variant: 'destructive' });
      return;
    }

    const sourceAccount = user.accounts.find(a => a.id === bankFormData.sourceAccountId);
    if (sourceAccount && bankFormData.amount > Number(sourceAccount.availableBalance)) {
      toast({ title: 'Error', description: 'Insufficient funds', variant: 'destructive' });
      return;
    }

    setStep('processing');
    try {
      const result = await transferToVerifiedBank(
        bankFormData.bankCode,
        bankFormData.accountNumber,
        bankFormData.sourceAccountId,
        bankFormData.amount,
        bankFormData.recipientName,
        token
      );

      if (result.requiresVerification) {
        setVerificationMethod(result.method === 'email' ? 'email' : 'twoFactor');
        setShowVerificationDialog(true);
        setVerificationCode('');
        setStep('input');
        return;
      }

      if (result.success) {
        setReferenceId(result.referenceId || '');
        setStep('success');
        setShowVerificationDialog(false);
        router.refresh();
      } else {
        setErrorCode(result.errorCode || 'ERR_UNKNOWN');
        setStep('failure');
        setShowVerificationDialog(false);
      }
    } catch (error: any) {
      setErrorCode(error.message || 'ERR_UNKNOWN');
      setStep('failure');
      setShowVerificationDialog(false);
    }
  };

  // Utility Payment handlers
  const handleUtilityPayment = async (token?: string) => {
    if (!selectedUtility || !bankFormData.sourceAccountId || !internalFormData.amount) {
      toast({ title: 'Error', description: 'Please fill in all required fields', variant: 'destructive' });
      return;
    }

    setStep('processing');
    try {
      const result = await payUtilityPayee(
        selectedUtility,
        bankFormData.sourceAccountId,
        internalFormData.amount,
        bankFormData.accountNumber || 'N/A',
        token
      );

      if (result.requiresVerification) {
        setVerificationMethod(result.method === 'email' ? 'email' : 'twoFactor');
        setShowVerificationDialog(true);
        setVerificationCode('');
        setStep('input');
        return;
      }

      if (result.success) {
        setReferenceId(result.referenceId || '');
        setStep('success');
        setShowVerificationDialog(false);
        router.refresh();
      } else {
        setErrorCode(result.errorCode || 'ERR_UNKNOWN');
        setStep('failure');
        setShowVerificationDialog(false);
      }
    } catch (error: any) {
      setErrorCode(error.message || 'ERR_UNKNOWN');
      setStep('failure');
      setShowVerificationDialog(false);
    }
  };

  // Wire Transfer handlers (existing)
  const handleWireReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wireFormData.sourceAccountId || !wireFormData.beneficiaryName || !wireFormData.bankName || !wireFormData.iban || !wireFormData.swiftCode) {
      toast({ title: 'Error', description: 'Please fill in all recipient details', variant: 'destructive' });
      return;
    }
    if (!wireFormData.amount || wireFormData.amount <= 0) {
      toast({ title: 'Error', description: 'Please enter a valid amount', variant: 'destructive' });
      return;
    }
    setStep('review');
  };

  const handleWireConfirm = async (verificationToken?: string) => {
    setStep('processing');
    const result = await initiateWireTransferAction({
      ...wireFormData,
      verificationCode: verificationToken,
    });

    if (result.requiresVerification) {
      setVerificationMethod(result.method === 'email' ? 'email' : 'twoFactor');
      setShowVerificationDialog(true);
      setVerificationCode('');
      setStep('review');
      return;
    }

    if (result.success && result.referenceId) {
      setReferenceId(result.referenceId);
      setStep('success');
      setShowVerificationDialog(false);
      router.refresh();
    } else {
      setErrorCode(result.errorCode || 'ERR_UNKNOWN');
      setStep('failure');
      setShowVerificationDialog(false);
    }
  };

  const handleVerifyAndTransfer = async () => {
    if (!verificationCode) {
      toast({ title: 'Error', description: 'Please enter verification code', variant: 'destructive' });
      return;
    }
    setIsVerifying(true);
    try {
      if (activeTab === 'friend') {
        await handleSendToFriend(verificationCode);
      } else if (activeTab === 'internal') {
        await handleInternalTransfer(verificationCode);
      } else if (activeTab === 'banks') {
        await handleBankTransfer(verificationCode);
      } else if (activeTab === 'utility') {
        await handleUtilityPayment(verificationCode);
      } else if (activeTab === 'wire') {
        await handleWireConfirm(verificationCode);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleNewTransfer = () => {
    setStep('input');
    setErrorCode('');
    setReferenceId('');
    setAccountVerified(false);
    setVerifiedAccountName('');
    setSelectedBank(null);
    setFriendFormData({
      sourceAccountId: '',
      recipientEmail: '',
      recipientName: '',
      amount: 0,
      message: '',
    });
    setInternalFormData({
      sourceAccountId: '',
      destinationAccountId: '',
      amount: 0,
      description: '',
    });
    setBankFormData({
      sourceAccountId: '',
      bankCode: '',
      accountNumber: '',
      recipientName: '',
      amount: 0,
    });
    setWireFormData({
      sourceAccountId: '',
      beneficiaryName: '',
      bankName: '',
      iban: '',
      swiftCode: '',
      amount: 0,
      currency: 'USD'
    });
  };

  // Render Send to Friend tab
  const renderSendToFriend = () => {
    if (step === 'processing') return renderProcessing('Sending money to friend...');
    if (step === 'success') return renderSuccess();
    if (step === 'failure') return renderFailure();

    return (
      <form onSubmit={(e) => { e.preventDefault(); handleSendToFriend(); }} className="space-y-6">
        <div className="space-y-2">
          <Label>From Account *</Label>
          <Select value={friendFormData.sourceAccountId} onValueChange={(val) => setFriendFormData({ ...friendFormData, sourceAccountId: val })}>
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)}) - ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Recipient Email *</Label>
          <Input
            type="email"
            value={friendFormData.recipientEmail}
            onChange={(e) => setFriendFormData({ ...friendFormData, recipientEmail: e.target.value })}
            placeholder="friend@example.com"
          />
          <p className="text-xs text-muted-foreground">Recipient must have an account with us</p>
        </div>

        <div className="space-y-2">
          <Label>Recipient Name *</Label>
          <Input
            value={friendFormData.recipientName}
            onChange={(e) => setFriendFormData({ ...friendFormData, recipientName: e.target.value })}
            placeholder="Full name"
          />
        </div>

        <div className="space-y-2">
          <Label>Amount *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number"
              value={friendFormData.amount || ''}
              onChange={(e) => setFriendFormData({ ...friendFormData, amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              className="pl-7"
              min={0}
              step={0.01}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Message (Optional)</Label>
          <Textarea
            value={friendFormData.message}
            onChange={(e) => setFriendFormData({ ...friendFormData, message: e.target.value })}
            placeholder="Add a personal message"
            rows={3}
          />
        </div>

        <Button type="submit" className="w-full">Send Money</Button>
      </form>
    );
  };

  // Render Internal Transfer tab
  const renderInternalTransfer = () => {
    if (step === 'processing') return renderProcessing('Transferring between accounts...');
    if (step === 'success') return renderSuccess();
    if (step === 'failure') return renderFailure();

    return (
      <form onSubmit={(e) => { e.preventDefault(); handleInternalTransfer(); }} className="space-y-6">
        <div className="space-y-2">
          <Label>From Account *</Label>
          <Select value={internalFormData.sourceAccountId} onValueChange={(val) => setInternalFormData({ ...internalFormData, sourceAccountId: val })}>
            <SelectTrigger>
              <SelectValue placeholder="Select source account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)}) - ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>To Account *</Label>
          <Select
            value={internalFormData.destinationAccountId}
            onValueChange={(val) => setInternalFormData({ ...internalFormData, destinationAccountId: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select destination account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.filter(acc => acc.id !== internalFormData.sourceAccountId).map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Amount *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number"
              value={internalFormData.amount || ''}
              onChange={(e) => setInternalFormData({ ...internalFormData, amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              className="pl-7"
              min={0}
              step={0.01}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Description (Optional)</Label>
          <Input
            value={internalFormData.description}
            onChange={(e) => setInternalFormData({ ...internalFormData, description: e.target.value })}
            placeholder="Transfer description"
          />
        </div>

        <Button type="submit" className="w-full">Transfer</Button>
      </form>
    );
  };

  // Render Other Banks tab
  const renderOtherBanks = () => {
    if (step === 'processing') return renderProcessing('Processing bank transfer...');
    if (step === 'success') return renderSuccess();
    if (step === 'failure') return renderFailure();

    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Label>From Account *</Label>
          <Select value={bankFormData.sourceAccountId} onValueChange={(val) => {
            setBankFormData({ ...bankFormData, sourceAccountId: val });
            setAccountVerified(false);
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)}) - ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Select Bank *</Label>
          <Select value={selectedBank?.bankCode || ''} onValueChange={(val) => {
            const bank = verifiedBanks.find(b => b.bankCode === val);
            if (bank) {
              setSelectedBank({ bankCode: bank.bankCode, bankName: bank.bankName });
              setBankFormData({ ...bankFormData, bankCode: bank.bankCode });
              setAccountVerified(false);
            }
          }}>
            <SelectTrigger>
              <SelectValue placeholder="Select bank" />
            </SelectTrigger>
            <SelectContent>
              {verifiedBanks.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">No verified banks available</div>
              ) : (
                verifiedBanks.map(bank => (
                  <SelectItem key={bank.id} value={bank.bankCode}>
                    {bank.bankName} ({bank.country})
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Account Number *</Label>
          <div className="flex gap-2">
            <Input
              value={bankFormData.accountNumber}
              onChange={(e) => {
                setBankFormData({ ...bankFormData, accountNumber: e.target.value });
                setAccountVerified(false);
              }}
              placeholder="Enter account number"
              className="font-mono"
              disabled={!selectedBank}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleVerifyAccount}
              disabled={!bankFormData.bankCode || !bankFormData.accountNumber || accountVerified}
            >
              Verify
            </Button>
          </div>
          {accountVerified && (
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle className="w-4 h-4" />
              <span>Account verified - {verifiedAccountName || 'Verified'}</span>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Account will be verified before transfer</p>
        </div>

        {accountVerified && (
          <>
            <div className="space-y-2">
              <Label>Recipient Name (Optional)</Label>
              <Input
                value={bankFormData.recipientName}
                onChange={(e) => setBankFormData({ ...bankFormData, recipientName: e.target.value })}
                placeholder="Recipient name"
              />
            </div>

            <div className="space-y-2">
              <Label>Amount *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={bankFormData.amount || ''}
                  onChange={(e) => setBankFormData({ ...bankFormData, amount: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00"
                  className="pl-7"
                  min={0}
                  step={0.01}
                />
              </div>
            </div>
          </>
        )}

        <Button
          onClick={() => handleBankTransfer()}
          className="w-full"
          disabled={!accountVerified || !bankFormData.amount || !bankFormData.sourceAccountId}
        >
          Transfer to Bank
        </Button>
      </div>
    );
  };

  // Render Utility Payments tab
  const renderUtilityPayments = () => {
    if (step === 'processing') return renderProcessing('Processing utility payment...');
    if (step === 'success') return renderSuccess();
    if (step === 'failure') return renderFailure();

    return (
      <form onSubmit={(e) => { e.preventDefault(); handleUtilityPayment(); }} className="space-y-6">
        <div className="space-y-2">
          <Label>From Account *</Label>
          <Select value={bankFormData.sourceAccountId} onValueChange={(val) => setBankFormData({ ...bankFormData, sourceAccountId: val })}>
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)}) - ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Utility Payee *</Label>
          <Select value={selectedUtility} onValueChange={(val) => setSelectedUtility(val)}>
            <SelectTrigger>
              <SelectValue placeholder="Select payee" />
            </SelectTrigger>
            <SelectContent>
              {utilityPayees.map(payee => (
                <SelectItem key={payee.id} value={payee.id}>
                  {payee.name} ({payee.category})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Customer / Bill Number (Optional)</Label>
          <Input
            value={bankFormData.accountNumber}
            onChange={(e) => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
            placeholder="Enter your customer number"
          />
        </div>

        <div className="space-y-2">
          <Label>Amount *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
            <Input
              type="number"
              value={internalFormData.amount || ''}
              onChange={(e) => setInternalFormData({ ...internalFormData, amount: parseFloat(e.target.value) || 0 })}
              placeholder="0.00"
              className="pl-7"
              min={0}
              step={0.01}
            />
          </div>
        </div>

        <Button type="submit" className="w-full">Pay Bill</Button>
      </form>
    );
  };
  const renderWireTransfer = () => {
    if (step === 'review') {
      const sourceAccount = user.accounts.find(a => a.id === wireFormData.sourceAccountId);
      return (
        <div className="space-y-6">
          <div className="bg-accent/50 border border-border rounded-lg p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Review Your Wire Transfer
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">From</span>
                <span className="font-medium">{sourceAccount?.name} (...{sourceAccount?.accountNumber.slice(-4)})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">To</span>
                <span className="font-medium">{wireFormData.beneficiaryName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">Bank</span>
                <span>{wireFormData.bankName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">IBAN</span>
                <span className="font-mono text-sm">{wireFormData.iban}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">SWIFT</span>
                <span className="font-mono text-sm">{wireFormData.swiftCode}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-xl font-bold">
                  {wireFormData.currency} ${wireFormData.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setStep('input')}>Back</Button>
            <Button onClick={async () => { await handleWireConfirm() }}>
              <Send className="w-4 h-4 mr-2" />
              Confirm & Send
            </Button>
          </div>
        </div>
      );
    }

    if (step === 'processing') return renderProcessing('Processing wire transfer...');
    if (step === 'success') return renderSuccess();
    if (step === 'failure') return renderFailure();

    return (
      <form onSubmit={handleWireReview} className="space-y-6">
        <div className="space-y-2">
          <Label>From Account *</Label>
          <Select value={wireFormData.sourceAccountId} onValueChange={(val) => setWireFormData({ ...wireFormData, sourceAccountId: val })}>
            <SelectTrigger>
              <SelectValue placeholder="Select account" />
            </SelectTrigger>
            <SelectContent>
              {user.accounts.map(account => (
                <SelectItem key={account.id} value={account.id}>
                  {account.name} (...{account.accountNumber.slice(-4)}) - ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Beneficiary Name *</Label>
            <Input
              value={wireFormData.beneficiaryName}
              onChange={(e) => setWireFormData({ ...wireFormData, beneficiaryName: e.target.value })}
              placeholder="Full legal name"
            />
          </div>
          <div className="space-y-2">
            <Label>Bank Name *</Label>
            <Input
              value={wireFormData.bankName}
              onChange={(e) => setWireFormData({ ...wireFormData, bankName: e.target.value })}
              placeholder="Receiving bank name"
            />
          </div>
          <div className="space-y-2">
            <Label>IBAN *</Label>
            <Input
              value={wireFormData.iban}
              onChange={(e) => setWireFormData({ ...wireFormData, iban: e.target.value.toUpperCase() })}
              placeholder="International Bank Account Number"
              className="font-mono text-sm"
            />
          </div>
          <div className="space-y-2">
            <Label>SWIFT/BIC Code *</Label>
            <Input
              value={wireFormData.swiftCode}
              onChange={(e) => setWireFormData({ ...wireFormData, swiftCode: e.target.value.toUpperCase() })}
              placeholder="8-11 character code"
              maxLength={11}
              className="font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Amount *</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input
                type="number"
                value={wireFormData.amount || ''}
                onChange={(e) => setWireFormData({ ...wireFormData, amount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                className="pl-7"
                min={0}
                step={0.01}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select value={wireFormData.currency} onValueChange={(val) => setWireFormData({ ...wireFormData, currency: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="GBP">GBP - British Pound</SelectItem>
                <SelectItem value="JPY">JPY - Japanese Yen</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" className="min-w-32">Continue</Button>
        </div>
      </form>
    );
  };

  const renderProcessing = (message: string = 'Processing...') => (
    <div className="text-center py-16">
      <Loader2 className="w-16 h-16 text-primary mx-auto mb-6 animate-spin" />
      <h3 className="text-xl font-semibold text-foreground mb-2">{message}</h3>
      <p className="text-muted-foreground">Please do not close this window</p>
    </div>
  );

  const renderSuccess = () => (
    <div className="text-center py-12">
      <div className="w-20 h-20 rounded-full bg-success/10 mx-auto mb-6 flex items-center justify-center">
        <CheckCircle className="w-12 h-12 text-success" />
      </div>
      <h3 className="text-2xl font-bold text-foreground mb-2">Transfer Successful!</h3>
      <p className="text-muted-foreground mb-6">
        Your transfer has been processed successfully.
      </p>
      {referenceId && (
        <div className="bg-muted/50 rounded-lg p-4 max-w-sm mx-auto mb-6">
          <p className="text-xs text-muted-foreground mb-1">Reference ID</p>
          <p className="font-mono font-semibold text-foreground">{referenceId}</p>
        </div>
      )}
      <div className="flex justify-center gap-3">
        <Button variant="outline" onClick={() => window.print()}>Save PDF</Button>
        <Button onClick={handleNewTransfer}>New Transfer</Button>
      </div>
    </div>
  );

  const renderFailure = () => (
    <div className="text-center py-12">
      <div className="w-20 h-20 rounded-full bg-destructive/10 mx-auto mb-6 flex items-center justify-center">
        <XCircle className="w-12 h-12 text-destructive" />
      </div>
      <h3 className="text-2xl font-bold text-foreground mb-2">Transfer Failed</h3>
      <p className="text-muted-foreground mb-4">
        We were unable to process your transfer.
      </p>
      {errorCode && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 max-w-sm mx-auto mb-6">
          <p className="text-xs text-muted-foreground mb-1">Error</p>
          <p className="font-semibold text-destructive">{errorCode}</p>
        </div>
      )}
      <div className="flex justify-center gap-3">
        <Button variant="outline" onClick={handleNewTransfer}>Cancel</Button>
        <Button onClick={() => setStep('input')}>Retry</Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-foreground mb-6">Transfer & Pay</h1>

        <Card className="border-border overflow-hidden">
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={handleTabChange}>
              <div className="w-full overflow-x-auto no-scrollbar border-b border-border bg-transparent">
                <TabsList className="flex w-max min-w-full rounded-none h-auto p-0 bg-transparent">
                  <TabsTrigger
                    value="friend"
                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send to Friend
                  </TabsTrigger>
                  {hasMultipleAccounts && (
                    <TabsTrigger
                      value="internal"
                      className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6 whitespace-nowrap"
                    >
                      <ArrowLeftRight className="w-4 h-4 mr-2" />
                      Internal
                    </TabsTrigger>
                  )}
                  <TabsTrigger
                    value="banks"
                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6 whitespace-nowrap"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    Other Banks
                  </TabsTrigger>
                  <TabsTrigger
                    value="wire"
                    className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6 whitespace-nowrap"
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    Wire Transfer
                  </TabsTrigger>
                  {user.role === 'admin' && (
                    <TabsTrigger
                      value="utility"
                      className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent py-3 px-6 whitespace-nowrap"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      Pay Utilities
                    </TabsTrigger>
                  )}
                </TabsList>
              </div>

              <div className="p-6">
                <TabsContent value="friend" className="mt-0">
                  {renderSendToFriend()}
                </TabsContent>

                {hasMultipleAccounts && (
                  <TabsContent value="internal" className="mt-0">
                    {renderInternalTransfer()}
                  </TabsContent>
                )}

                <TabsContent value="banks" className="mt-0">
                  {renderOtherBanks()}
                </TabsContent>

                <TabsContent value="wire" className="mt-0">
                  {renderWireTransfer()}
                </TabsContent>

                <TabsContent value="utility" className="mt-0">
                  {renderUtilityPayments()}
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>

        {/* Verification Dialog for Wire Transfers */}
        <Dialog open={showVerificationDialog} onOpenChange={setShowVerificationDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {verificationMethod === 'email' ? (
                  <Mail className="w-5 h-5" />
                ) : (
                  <Shield className="w-5 h-5" />
                )}
                Transfer Verification Required
              </DialogTitle>
              <DialogDescription>
                {verificationMethod === 'email'
                  ? 'Please enter the 5-digit verification code sent to your email address. This code expires in 2 minutes.'
                  : 'Please enter the 6-digit code from your authenticator app to complete the transfer.'}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="verifyCode">
                  {verificationMethod === 'email' ? 'Email Verification Code' : '2FA Verification Code'}
                </Label>
                <Input
                  id="verifyCode"
                  type="text"
                  value={verificationCode}
                  onChange={(e) => {
                    const maxLength = verificationMethod === 'email' ? 5 : 6;
                    const value = e.target.value.replace(/\D/g, '').slice(0, maxLength);
                    setVerificationCode(value);
                  }}
                  placeholder={verificationMethod === 'email' ? '00000' : '000000'}
                  className="h-12 text-center text-2xl font-mono tracking-widest"
                  maxLength={verificationMethod === 'email' ? 5 : 6}
                  autoFocus
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setShowVerificationDialog(false);
                setVerificationCode('');
                setStep('review');
              }}>
                Cancel
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  handleVerifyAndTransfer();
                }}
                disabled={isVerifying || (verificationMethod === 'email' ? verificationCode.length !== 5 : verificationCode.length !== 6)}
              >
                {isVerifying ? 'Processing...' : 'Verify & Complete Transfer'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default TransferPage;
