'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Shield, CheckCircle, XCircle, Smartphone, Lock as LockIcon, User, Save, Mail } from 'lucide-react';
import { generateTwoFactorSecret, enableTwoFactorAction, disableTwoFactorAction, checkTwoFactorEnabled } from '@/app/actions/two-factor';
import { updateAdminProfile } from '@/app/actions/user';
import { updatePasswordAction } from '@/app/actions/password';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';

interface AdminProfileSettingsProps {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

const AdminProfileSettings: React.FC<AdminProfileSettingsProps> = ({ user }) => {
    const router = useRouter();
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [showEnableDialog, setShowEnableDialog] = useState(false);
    const [showDisableDialog, setShowDisableDialog] = useState(false);
    const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
    const [secret, setSecret] = useState<string>('');
    const [verificationCode, setVerificationCode] = useState('');
    const [disableVerificationCode, setDisableVerificationCode] = useState('');

    // Profile Details
    const [firstName, setFirstName] = useState(user.firstName);
    const [lastName, setLastName] = useState(user.lastName);
    const [email, setEmail] = useState(user.email);
    const [updatingProfile, setUpdatingProfile] = useState(false);

    // Password Update
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [updatingPassword, setUpdatingPassword] = useState(false);

    React.useEffect(() => {
        async function checkStatus() {
            try {
                const enabled = await checkTwoFactorEnabled();
                setIs2FAEnabled(enabled);
            } catch (error) {
                console.error('Failed to check 2FA status:', error);
            } finally {
                setIsLoading(false);
            }
        }
        checkStatus();
    }, []);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setUpdatingProfile(true);
            await updateAdminProfile({ firstName, lastName, email });
            toast({
                title: 'Success',
                description: 'Profile updated successfully',
            });
            router.refresh();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update profile',
                variant: 'destructive',
            });
        } finally {
            setUpdatingProfile(false);
        }
    };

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

    const handleEnable2FA = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            toast({ title: 'Error', description: 'Enter a valid 6-digit code', variant: 'destructive' });
            return;
        }
        try {
            setIsLoading(true);
            await enableTwoFactorAction(secret, verificationCode);
            toast({ title: 'Success', description: '2FA enabled successfully' });
            setShowEnableDialog(false);
            setIs2FAEnabled(true);
            router.refresh();
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisable2FA = async () => {
        if (!disableVerificationCode || disableVerificationCode.length !== 6) {
            toast({ title: 'Error', description: 'Enter a valid 6-digit code', variant: 'destructive' });
            return;
        }
        try {
            setIsLoading(true);
            await disableTwoFactorAction(disableVerificationCode);
            toast({ title: 'Success', description: '2FA disabled successfully' });
            setShowDisableDialog(false);
            setIs2FAEnabled(false);
            router.refresh();
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
            return;
        }
        try {
            setUpdatingPassword(true);
            await updatePasswordAction(currentPassword, newPassword);
            toast({ title: 'Success', description: 'Password updated' });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            toast({ title: 'Error', description: error.message, variant: 'destructive' });
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (isLoading && !qrCodeDataUrl) {
        return (
            <div className="flex items-center justify-center py-12">
                <Shield className="w-8 h-8 text-muted-foreground animate-pulse" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Admin Profile Settings</h1>
                <p className="text-sm text-muted-foreground mt-1">Manage your administrator account details and security</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profile Details */}
                <Card className="border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <User className="w-5 h-5 text-primary" />
                            Personal Information
                        </CardTitle>
                        <CardDescription>Update your contact details</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <Button type="submit" disabled={updatingProfile} className="w-full">
                                <Save className="w-4 h-4 mr-2" />
                                {updatingProfile ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Password Update */}
                <Card className="border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <LockIcon className="w-5 h-5 text-primary" />
                            Security Password
                        </CardTitle>
                        <CardDescription>Keep your account secure with a strong password</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleUpdatePassword} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Current Password</Label>
                                <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                            </div>
                            <Button type="submit" disabled={updatingPassword} variant="outline" className="w-full">
                                {updatingPassword ? 'Updating...' : 'Update Password'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            {/* 2FA Section */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Smartphone className="w-5 h-5 text-primary" />
                        Two-Factor Authentication (2FA)
                    </CardTitle>
                    <CardDescription>Protect your admin portal with an extra layer of security</CardDescription>
                </CardHeader>
                <CardContent>
                    {is2FAEnabled ? (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-success/5 border border-success/10 rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-success" />
                                </div>
                                <div>
                                    <p className="font-bold text-foreground">2FA is currently active</p>
                                    <p className="text-xs text-muted-foreground">Your account is using TOTP verification for sign-ins</p>
                                </div>
                            </div>
                            <Button variant="destructive" size="sm" onClick={() => setShowDisableDialog(true)}>
                                <XCircle className="w-4 h-4 mr-2" />
                                Disable 2FA
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-muted/30 border border-border rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                    <Shield className="w-6 h-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-bold text-foreground">2FA is not enabled</p>
                                    <p className="text-xs text-muted-foreground">Enable 2FA to secure your administrator access</p>
                                </div>
                            </div>
                            <Button size="sm" onClick={handleGenerateSecret}>
                                <Shield className="w-4 h-4 mr-2" />
                                Setup 2FA
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Enable Dialog */}
            <Dialog open={showEnableDialog} onOpenChange={setShowEnableDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Setup Two-Factor Authentication</DialogTitle>
                        <DialogDescription>Scan QR code with your authenticator app</DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center space-y-4 py-4">
                        {qrCodeDataUrl && (
                            <div className="p-2 bg-white rounded-lg border border-border shadow-sm">
                                <img src={qrCodeDataUrl} alt="QR" className="w-48 h-48" />
                            </div>
                        )}
                        <div className="w-full space-y-2">
                            <Label>Verification Code</Label>
                            <Input
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000 000"
                                className="text-center text-xl font-mono tracking-widest"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowEnableDialog(false)}>Cancel</Button>
                        <Button onClick={handleEnable2FA} disabled={verificationCode.length !== 6}>Verify & Enable</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Disable Dialog */}
            <Dialog open={showDisableDialog} onOpenChange={setShowDisableDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Disable 2FA</DialogTitle>
                        <DialogDescription>Enter verification code to confirm</DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-4">
                        <div className="p-3 bg-destructive/5 text-destructive text-xs rounded border border-destructive/10">
                            Warning: Disabling 2FA reduces account security.
                        </div>
                        <div className="space-y-2">
                            <Label>Current 2FA Code</Label>
                            <Input
                                value={disableVerificationCode}
                                onChange={(e) => setDisableVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="000 000"
                                className="text-center text-xl font-mono tracking-widest"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowDisableDialog(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleDisable2FA} disabled={disableVerificationCode.length !== 6}>Confirm Disable</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminProfileSettings;
