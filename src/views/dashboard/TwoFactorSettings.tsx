'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Shield, CheckCircle, XCircle, Smartphone, Key, CreditCard, ArrowLeftRight, Mail, AlertCircle, Lock as LockIcon, User } from 'lucide-react';
import { generateTwoFactorSecret, enableTwoFactorAction, disableTwoFactorAction, checkTwoFactorEnabled } from '@/app/actions/two-factor';
import { getSecurityPreferences, updateSecurityPreferences } from '@/app/actions/security-preferences';
import { updatePasswordAction } from '@/app/actions/password';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface TwoFactorSettingsProps {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

const TwoFactorSettings: React.FC<TwoFactorSettingsProps> = ({ user }) => {
    const router = useRouter();
    const [isEnabled, setIsEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showEnableDialog, setShowEnableDialog] = useState(false);
    const [showDisableDialog, setShowDisableDialog] = useState(false);
    const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
    const [secret, setSecret] = useState<string>('');
    const [verificationCode, setVerificationCode] = useState('');
    const [disableVerificationCode, setDisableVerificationCode] = useState('');
    const [require2FAForCardUnlock, setRequire2FAForCardUnlock] = useState(false);
    const [transferVerificationMethod, setTransferVerificationMethod] = useState<'email' | 'twoFactor'>('email');
    const [require2FAForCardRequest, setRequire2FAForCardRequest] = useState(false);
    const [savingPreferences, setSavingPreferences] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);

    React.useEffect(() => {
        async function checkStatus() {
            try {
                const enabled = await checkTwoFactorEnabled();
                setIsEnabled(enabled);

                const preferences = await getSecurityPreferences();
                setRequire2FAForCardUnlock(preferences.require2FAForCardUnlock);
                setTransferVerificationMethod(preferences.transferVerificationMethod);
                setRequire2FAForCardRequest(preferences.require2FAForCardRequest);
            } catch (error) {
                console.error('Failed to check status:', error);
            } finally {
                setIsLoading(false);
            }
        }
        checkStatus();
    }, []);

    const handleGenerateSecret = async () => {
        try {
            setIsLoading(true);
            const data = await generateTwoFactorSecret();
            setSecret(data.secret);
            setQrCodeDataUrl(data.qrCodeDataUrl);
            setShowEnableDialog(true);
            setVerificationCode('');
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to generate 2FA secret',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleEnable = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            toast({
                title: 'Error',
                description: 'Please enter a valid 6-digit code',
                variant: 'destructive',
            });
            return;
        }

        try {
            setIsLoading(true);
            await enableTwoFactorAction(secret, verificationCode);
            toast({
                title: 'Success',
                description: 'Two-factor authentication has been enabled',
            });
            setShowEnableDialog(false);
            setSecret('');
            setVerificationCode('');
            setIsEnabled(true);
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to enable 2FA',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisable = async () => {
        if (!disableVerificationCode || disableVerificationCode.length !== 6) {
            toast({
                title: 'Error',
                description: 'Please enter a valid 6-digit code to disable 2FA',
                variant: 'destructive',
            });
            return;
        }

        try {
            setIsLoading(true);
            await disableTwoFactorAction(disableVerificationCode);
            toast({
                title: 'Success',
                description: 'Two-factor authentication has been disabled',
            });
            setShowDisableDialog(false);
            setDisableVerificationCode('');
            setIsEnabled(false);
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to disable 2FA',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerificationCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setVerificationCode(value);
    };

    const handleDisableCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setDisableVerificationCode(value);
    };

    const handleSavePreferences = async () => {
        try {
            setSavingPreferences(true);
            await updateSecurityPreferences({
                require2FAForCardUnlock,
                transferVerificationMethod,
                require2FAForCardRequest,
            });
            toast({
                title: 'Success',
                description: 'Security preferences updated successfully',
            });
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update preferences',
                variant: 'destructive',
            });
        } finally {
            setSavingPreferences(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newPassword.length < 8) {
            toast({
                title: 'Error',
                description: 'Password must be at least 8 characters long',
                variant: 'destructive',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            toast({
                title: 'Error',
                description: 'Passwords do not match',
                variant: 'destructive',
            });
            return;
        }

        try {
            setUpdatingPassword(true);
            await updatePasswordAction(currentPassword, newPassword);
            toast({
                title: 'Success',
                description: 'Password updated successfully',
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update password',
                variant: 'destructive',
            });
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (isLoading && !qrCodeDataUrl) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <Shield className="w-8 h-8 text-muted-foreground mx-auto mb-2 animate-pulse" />
                    <p className="text-sm text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Account & Security</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage your personal information and account security settings
                    </p>
                </div>
            </div>

            {/* Personal Profile Section */}
            <Card className="border-border overflow-hidden">
                <CardHeader className="bg-muted/30 pb-4">
                    <CardTitle className="text-base flex items-center gap-2">
                        <User className="w-4.5 h-4.5 text-secondary" />
                        Personal Profile
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
                        <div className="p-4 flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Legal Name</span>
                            <span className="text-sm font-semibold text-foreground">{user.firstName} {user.lastName}</span>
                        </div>
                        <div className="p-4 flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Email Address</span>
                            <span className="text-sm font-semibold text-foreground truncate">{user.email}</span>
                        </div>
                        <div className="p-4 flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Mobile Phone</span>
                            <span className="text-sm font-semibold text-foreground">+1 (***) ***-1234</span>
                        </div>
                        <div className="p-4 flex flex-col gap-1">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Social Security</span>
                            <span className="text-sm font-semibold text-foreground">***-**-5678</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Two-Factor Authentication
                    </CardTitle>
                    <CardDescription>
                        Add an extra layer of security to your account with two-factor authentication
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isEnabled ? (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-success/10 border border-success/20 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="w-6 h-6 text-success" />
                                    <div>
                                        <p className="font-semibold text-foreground">Two-Factor Authentication is Enabled</p>
                                        <p className="text-sm text-muted-foreground">
                                            Your account is protected with an additional security layer
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                                <p className="text-sm font-medium text-foreground">How it works:</p>
                                <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
                                    <li>You&apos;ll be asked for a verification code when signing in</li>
                                    <li>Use your authenticator app to get the 6-digit code</li>
                                    <li>The code refreshes every 30 seconds for security</li>
                                </ul>
                            </div>

                            <Button
                                variant="destructive"
                                onClick={() => setShowDisableDialog(true)}
                                className="w-full sm:w-auto"
                            >
                                <XCircle className="w-4 h-4 mr-2" />
                                Disable Two-Factor Authentication
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-muted/50 border border-border rounded-lg">
                                <div className="flex items-center gap-3">
                                    <Shield className="w-6 h-6 text-muted-foreground" />
                                    <div>
                                        <p className="font-semibold text-foreground">Two-Factor Authentication is Disabled</p>
                                        <p className="text-sm text-muted-foreground">
                                            Enable 2FA to add an extra layer of security to your account
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                                <p className="text-sm font-medium text-foreground">Benefits of enabling 2FA:</p>
                                <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
                                    <li>Protect your account even if your password is compromised</li>
                                    <li>Required verification code from your authenticator app</li>
                                    <li>Industry-standard TOTP (Time-based One-Time Password) security</li>
                                    <li>Works with Google Authenticator, Authy, Microsoft Authenticator, and more</li>
                                </ul>
                            </div>

                            <Button
                                onClick={handleGenerateSecret}
                                disabled={isLoading}
                                className="w-full sm:w-auto"
                            >
                                <Smartphone className="w-4 h-4 mr-2" />
                                Enable Two-Factor Authentication
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Security Preferences */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        Security Preferences
                    </CardTitle>
                    <CardDescription>
                        Configure additional security settings for your account
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Card Unlock Protection */}
                    <div className="space-y-4 p-4 border border-border rounded-lg">
                        <div className="flex items-start justify-between">
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-muted-foreground" />
                                    <Label className="text-base font-semibold">Require 2FA for Card Unlock</Label>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Require two-factor authentication when unlocking a locked card for extra security
                                </p>
                                {!isEnabled && require2FAForCardUnlock && (
                                    <Alert className="mt-2">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-xs">
                                            You must enable 2FA first to use this feature
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>
                            <Switch
                                checked={require2FAForCardUnlock}
                                onCheckedChange={setRequire2FAForCardUnlock}
                                disabled={!isEnabled}
                            />
                        </div>
                    </div>

                    {/* Transfer Verification */}
                    <div className="space-y-4 p-4 border border-border rounded-lg">
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <ArrowLeftRight className="w-4 h-4 text-muted-foreground" />
                                <Label className="text-base font-semibold">Transfer Verification Method</Label>
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Choose how to verify wire transfers and transactions
                            </p>
                            <Select
                                value={transferVerificationMethod}
                                onValueChange={(value: 'email' | 'twoFactor') => setTransferVerificationMethod(value)}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email">
                                        <div className="flex items-center gap-2">
                                            <Mail className="w-4 h-4" />
                                            <span>Email Token (5-digit code)</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="twoFactor" disabled={!isEnabled}>
                                        <div className="flex items-center gap-2">
                                            <Smartphone className="w-4 h-4" />
                                            <span>Two-Factor Authentication</span>
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            {transferVerificationMethod === 'email' && (
                                <Alert>
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription className="text-xs">
                                        <strong>Note:</strong> Email tokens expire in 2 minutes. 2FA is recommended for better security and reliability as email delivery may be delayed.
                                    </AlertDescription>
                                </Alert>
                            )}
                            {transferVerificationMethod === 'twoFactor' && !isEnabled && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription className="text-xs">
                                        You must enable 2FA first to use this verification method
                                    </AlertDescription>
                                </Alert>
                            )}
                        </div>
                    </div>

                    {/* Card Request Protection */}
                    <div className="space-y-4 p-4 border border-border rounded-lg">
                        <div className="flex items-start justify-between">
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2">
                                    <Key className="w-4 h-4 text-muted-foreground" />
                                    <Label className="text-base font-semibold">Require 2FA for New Card Requests</Label>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Require two-factor authentication when requesting a new debit card
                                </p>
                                {!isEnabled && require2FAForCardRequest && (
                                    <Alert className="mt-2">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-xs">
                                            You must enable 2FA first to use this feature
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>
                            <Switch
                                checked={require2FAForCardRequest}
                                onCheckedChange={setRequire2FAForCardRequest}
                                disabled={!isEnabled}
                            />
                        </div>
                    </div>

                    <Button
                        onClick={handleSavePreferences}
                        disabled={savingPreferences || (!isEnabled && (require2FAForCardUnlock || transferVerificationMethod === 'twoFactor' || require2FAForCardRequest))}
                        className="w-full"
                    >
                        {savingPreferences ? 'Saving...' : 'Save Preferences'}
                    </Button>
                </CardContent>
            </Card>

            {/* Password Update */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <LockIcon className="w-5 h-5" />
                        Change Password
                    </CardTitle>
                    <CardDescription>
                        Update your account password for better security
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="currentPassword">Current Password</Label>
                            <Input
                                id="currentPassword"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter your current password"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password (min. 8 characters)"
                                required
                                minLength={8}
                            />
                            <p className="text-xs text-muted-foreground">
                                Password must be at least 8 characters long
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm your new password"
                                required
                                minLength={8}
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={updatingPassword || !currentPassword || !newPassword || !confirmPassword}
                            className="w-full"
                        >
                            {updatingPassword ? 'Updating...' : 'Update Password'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Enable 2FA Dialog */}
            <Dialog open={showEnableDialog} onOpenChange={setShowEnableDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Enable Two-Factor Authentication</DialogTitle>
                        <DialogDescription>
                            Scan the QR code with your authenticator app, then enter the verification code to complete setup.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        {qrCodeDataUrl && (
                            <div className="flex flex-col items-center space-y-4">
                                <div className="bg-white p-4 rounded-lg border-2 border-border">
                                    <img src={qrCodeDataUrl} alt="QR Code" className="w-48 h-48" />
                                </div>
                                <div className="text-center space-y-2">
                                    <p className="text-sm font-medium text-foreground">Scan with your authenticator app:</p>
                                    <ul className="text-xs text-muted-foreground space-y-1">
                                        <li>• Google Authenticator</li>
                                        <li>• Microsoft Authenticator</li>
                                        <li>• Authy</li>
                                        <li>• Any TOTP-compatible app</li>
                                    </ul>
                                </div>
                                <div className="w-full bg-muted/50 p-3 rounded border border-border">
                                    <p className="text-xs font-medium text-muted-foreground mb-1">Or enter this code manually:</p>
                                    <p className="font-mono text-sm font-bold text-foreground break-all">{secret}</p>
                                </div>
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="enableCode">Enter Verification Code</Label>
                            <Input
                                id="enableCode"
                                type="text"
                                value={verificationCode}
                                onChange={handleVerificationCodeChange}
                                placeholder="000000"
                                className="h-12 text-center text-2xl font-mono tracking-widest"
                                maxLength={6}
                            />
                            <p className="text-xs text-muted-foreground">
                                Enter the 6-digit code from your authenticator app
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setShowEnableDialog(false);
                            setSecret('');
                            setVerificationCode('');
                        }}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleEnable}
                            disabled={isLoading || verificationCode.length !== 6}
                        >
                            {isLoading ? 'Verifying...' : 'Verify & Enable'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Disable 2FA Dialog */}
            <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Disable Two-Factor Authentication</DialogTitle>
                        <DialogDescription>
                            For your security, please verify with your authenticator app to disable two-factor authentication.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                            <p className="text-sm text-foreground">
                                <strong>Security Notice:</strong> Disabling two-factor authentication will reduce your account security.
                                You can always re-enable it later.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="disableCode">Enter Verification Code</Label>
                            <Input
                                id="disableCode"
                                type="text"
                                value={disableVerificationCode}
                                onChange={handleDisableCodeChange}
                                placeholder="000000"
                                className="h-12 text-center text-2xl font-mono tracking-widest"
                                maxLength={6}
                                autoFocus
                            />
                            <p className="text-xs text-muted-foreground">
                                Enter the current 6-digit code from your authenticator app to confirm
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setShowDisableDialog(false);
                            setDisableVerificationCode('');
                        }}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDisable}
                            disabled={isLoading || disableVerificationCode.length !== 6}
                        >
                            {isLoading ? 'Verifying...' : 'Verify & Disable'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default TwoFactorSettings;
