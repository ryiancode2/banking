'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('userId', userId);
      formData.append('password', password);

      const result = await loginAction(formData);

      if (!result.success) {
        setError(result.error || 'Login failed');
      }
      // Redirect happens in the server action
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Marketing */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary via-secondary to-secondary/80 text-secondary-foreground p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3z' fill='%23ffffff' fill-opacity='0.4' fill-rule='evenodd'/%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative">
          <Link href="/" className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 bg-secondary-foreground rounded flex items-center justify-center">
              <span className="text-secondary font-bold text-xl">B</span>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold">Fortis Global Bank</span>
              <span className="text-xs opacity-70">International Banking</span>
            </div>
          </Link>

          <h1 className="text-4xl font-bold mb-6">
            Welcome Back
          </h1>
          <p className="text-lg text-secondary-foreground/80 max-w-md">
            Access your accounts, manage transfers, and stay in control of your financial future.
          </p>
        </div>

        <div className="relative">
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-secondary-foreground/10 backdrop-blur p-4 rounded">
              <Lock className="w-6 h-6 mb-2" />
              <h4 className="font-semibold text-sm mb-1">Bank-Level Security</h4>
              <p className="text-xs text-secondary-foreground/70">256-bit encryption protects all your data</p>
            </div>
            <div className="bg-secondary-foreground/10 backdrop-blur p-4 rounded">
              <Shield className="w-6 h-6 mb-2" />
              <h4 className="font-semibold text-sm mb-1">FDIC Insured</h4>
              <p className="text-xs text-secondary-foreground/70">Your deposits are protected up to $250,000</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Home
          </Link>

          <Card className="border-border shadow-lg">
            <CardHeader className="text-center pb-2">
              <div className="w-14 h-14 bg-primary rounded mx-auto mb-4 flex items-center justify-center">
                <Shield className="w-8 h-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-xl">Secure Sign In</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Enter your credentials to access your account
              </p>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="userId" className="text-sm font-medium">Online ID</Label>
                  <Input
                    id="userId"
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter your Online ID"
                    className="h-10"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-10"
                    required
                  />
                </div>

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 px-4 py-3 rounded border border-destructive/20">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-10"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </Button>

                <div className="flex items-center justify-between pt-2">
                  <Link href="/forgot-password" className="text-xs text-secondary hover:underline">
                    Forgot ID/Password?
                  </Link>
                  <Link href="/enroll" className="text-xs text-secondary hover:underline font-semibold">
                    Enroll Now
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground text-center mt-6">
            © 2024 Fortis Global Bank Corporation. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}

