'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield, Smartphone, Landmark, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EnrollPage() {
    const router = useRouter();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleEnroll = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Simulate backend lookup delay of 1-3 seconds
        const delay = Math.floor(Math.random() * 2000) + 1000;

        setTimeout(() => {
            setError('Failed to look up user: account does not exist');
            setIsLoading(false);
        }, delay);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8">
            <div className="w-full max-w-md space-y-8">
                <div className="flex flex-col items-center text-center">
                    <Link href="/login" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8 self-start">
                        <ArrowLeft className="w-4 h-4 mr-1" />
                        Back to Sign In
                    </Link>

                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                        <Landmark className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Enroll in Online Banking</h1>
                    <p className="text-muted-foreground mt-2">
                        Access your account securely and manage your finances from anywhere.
                    </p>
                </div>

                <Card className="border-border shadow-2xl overflow-hidden">
                    <div className="h-2 bg-primary" />
                    <CardHeader>
                        <CardTitle>Verification Details</CardTitle>
                        <CardDescription>
                            We need to verify your account before you can set up online access.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleEnroll} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="phoneNumber">Phone Number (with Country Code)</Label>
                                <div className="relative">
                                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="phoneNumber"
                                        type="tel"
                                        value={phoneNumber}
                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                        placeholder="+1 (555) 000-0000"
                                        className="pl-10 h-11"
                                        required
                                    />
                                </div>
                                <p className="text-[10px] text-muted-foreground">
                                    Format: +[Country Code] [Number]
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="accountNumber">Account Number</Label>
                                <div className="relative">
                                    <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <Input
                                        id="accountNumber"
                                        type="text"
                                        value={accountNumber}
                                        onChange={(e) => setAccountNumber(e.target.value)}
                                        placeholder="Enter your account number"
                                        className="pl-10 h-11"
                                        required
                                    />
                                </div>
                                <p className="text-[10px] text-muted-foreground">
                                    You can find this on your debit card or bank statement.
                                </p>
                            </div>

                            {error && (
                                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                                    <Shield className="w-5 h-5 shrink-0 mt-0.5" />
                                    <p className="font-medium">{error}</p>
                                </div>
                            )}

                            <Button
                                type="submit"
                                className="w-full h-11 text-base font-semibold transition-all hover:shadow-lg active:scale-[0.98]"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Finding Your Account...
                                    </>
                                ) : (
                                    'Continue Enrollment'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-4 pt-4">
                    <div className="flex items-center gap-4 text-muted-foreground text-xs justify-center font-medium">
                        <span className="flex items-center gap-1.5 border-r border-border pr-4">
                            <Shield className="w-3.5 h-3.5" />
                            Secure Enrollment
                        </span>
                        <span>256-bit Encryption</span>
                    </div>

                    <p className="text-center text-[10px] text-muted-foreground leading-relaxed max-w-sm mx-auto">
                        Fortis Global Bank takes your security seriously. We will never ask for your PIN or full password during enrollment.
                        Standard data and message rates may apply for phone verification.
                    </p>
                </div>
            </div>
        </div>
    );
}
