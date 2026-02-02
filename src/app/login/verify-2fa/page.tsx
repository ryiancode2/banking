'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { verifyTwoFactorAction } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function VerifyTwoFactorContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const userId = searchParams?.get('userId');
    const [token, setToken] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const formData = new FormData();
            formData.append('token', token);

            const result = await verifyTwoFactorAction(formData);

            if (!result.success) {
                setError(result.error || 'Verification failed');
            }
            // Redirect happens in the server action
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Verification failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6); // Only digits, max 6
        setToken(value);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-background">
            <div className="w-full max-w-md">
                <Link href="/login" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8">
                    <ArrowLeft className="w-4 h-4 mr-1" />
                    Back to Login
                </Link>

                <Card className="border-border shadow-lg">
                    <CardHeader className="text-center pb-2">
                        <div className="w-14 h-14 bg-primary rounded mx-auto mb-4 flex items-center justify-center">
                            <Shield className="w-8 h-8 text-primary-foreground" />
                        </div>
                        <CardTitle className="text-xl">Two-Factor Authentication</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            Enter the 6-digit code from your authenticator app
                        </p>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="token" className="text-sm font-medium">Verification Code</Label>
                                <Input
                                    id="token"
                                    type="text"
                                    value={token}
                                    onChange={handleTokenChange}
                                    placeholder="000000"
                                    className="h-12 text-center text-2xl font-mono tracking-widest"
                                    maxLength={6}
                                    required
                                    autoFocus
                                />
                                <p className="text-xs text-muted-foreground text-center">
                                    Open your authenticator app and enter the 6-digit code
                                </p>
                            </div>

                            {error && (
                                <div className="text-sm text-destructive bg-destructive/10 px-4 py-3 rounded border border-destructive/20">
                                    {error}
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full h-10"
                                disabled={isLoading || token.length !== 6}
                            >
                                {isLoading ? 'Verifying...' : 'Verify & Sign In'}
                            </Button>

                            <div className="pt-2 text-center">
                                <Link href="/login" className="text-xs text-secondary hover:underline">
                                    Cancel and return to login
                                </Link>
                            </div>
                        </form>

                        <div className="mt-6 pt-4 border-t border-border">
                            <p className="text-xs text-muted-foreground text-center">
                                <Lock className="w-3 h-3 inline mr-1" />
                                This code refreshes every 30 seconds for your security
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <p className="text-xs text-muted-foreground text-center mt-6">
                    Having trouble? Contact support at 1-800-432-1000
                </p>
            </div>
        </div>
    );
}

export default function VerifyTwoFactorPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center p-8 bg-background">
                <p>Loading security module...</p>
            </div>
        }>
            <VerifyTwoFactorContent />
        </Suspense>
    );
}

