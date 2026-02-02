'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield, Mail, Key, ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Provide a realistic 1.5s delay
        setTimeout(() => {
            // For demonstration purposes, if they enter "unknown", show an error
            if (identifier.toLowerCase() === 'unknown') {
                setError('Access Denied: The information you provided does not match our records.');
                setIsLoading(false);
            } else {
                setIsSubmitted(true);
                setIsLoading(false);
            }
        }, 1500);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8">
            <div className="w-full max-w-md">
                <div className="flex flex-col items-center text-center">
                    <Link href="/login" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 self-start">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Back to Sign In
                    </Link>

                    {!isSubmitted ? (
                        <>
                            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                                <Key className="w-8 h-8 text-primary" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground">Forgot ID or Password?</h1>
                            <p className="text-muted-foreground mt-2 mb-8">
                                Enter your Online ID or the email address associated with your account to reset your credentials.
                            </p>

                            <Card className="border-border shadow-2xl w-full">
                                <CardHeader>
                                    <CardTitle>Identity Verification</CardTitle>
                                    <CardDescription>
                                        We'll search for your account and send recovery instructions.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="space-y-2 text-left">
                                            <Label htmlFor="identifier">Online ID or Email Address</Label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                <Input
                                                    id="identifier"
                                                    type="text"
                                                    value={identifier}
                                                    onChange={(e) => setIdentifier(e.target.value)}
                                                    placeholder="yourname@example.com"
                                                    className="pl-10 h-11"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {error && (
                                            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3">
                                                <Shield className="w-5 h-5 shrink-0 mt-0.5" />
                                                <p className="font-medium">{error}</p>
                                            </div>
                                        )}

                                        <Button
                                            type="submit"
                                            className="w-full h-11 text-base font-semibold"
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                    Verifying...
                                                </>
                                            ) : (
                                                'Continue'
                                            )}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>
                        </>
                    ) : (
                        <Card className="border-border shadow-2xl w-full text-center py-8">
                            <CardContent className="space-y-6">
                                <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-10 h-10 text-success" />
                                </div>
                                <div className="space-y-2">
                                    <CardTitle className="text-2xl">Instructions Sent</CardTitle>
                                    <p className="text-muted-foreground">
                                        If an account exists for <span className="font-semibold text-foreground">{identifier}</span>, you will receive an email shortly with instructions to reset your password.
                                    </p>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-lg text-xs text-muted-foreground text-left space-y-2">
                                    <p className="font-bold text-foreground">Next Steps:</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        <li>Check your inbox and spam folder</li>
                                        <li>Follow the link in the email (valid for 30 minutes)</li>
                                        <li>Contact support if you don't receive the email within 10 minutes</li>
                                    </ul>
                                </div>
                                <Button variant="outline" className="w-full h-11" asChild>
                                    <Link href="/login">Return to Login</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    <div className="mt-12 space-y-4">
                        <p className="text-[10px] text-muted-foreground leading-relaxed max-w-sm">
                            For your security, Fortis Global Bank will never ask for your full Social Security number, PIN, or password via email. Be alert to phishing attempts.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
