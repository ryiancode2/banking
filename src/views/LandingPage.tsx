'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/app/actions/auth';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ChevronRight, TrendingUp, Globe, CreditCard } from 'lucide-react';
import { PromotionCards } from '@/promotionCard';
import { CommunitySection } from '@/components/communitySection';
import { FinancialGuidance } from '@/components/financeGuidance';

const LandingPage: React.FC = () => {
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
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-secondary via-secondary to-boa-blue-dark text-secondary-foreground overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="container relative py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-fade-in">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
                Financial Life<br />Management
              </h1>
              <p className="text-lg text-secondary-foreground/80 max-w-md">
                Empowering you with intelligent banking solutions for personal and business success worldwide.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/services">
                  <Button variant="outline" className="bg-transparent border-secondary-foreground text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary">
                    Explore Services
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-8">
                <div className="text-center">
                  <div className="text-2xl font-bold">$4.2T</div>
                  <div className="text-xs text-secondary-foreground/70">Assets Under Management</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">67M+</div>
                  <div className="text-xs text-secondary-foreground/70">Consumer Clients</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">35+</div>
                  <div className="text-xs text-secondary-foreground/70">Countries Served</div>
                </div>
              </div>
            </div>

            {/* Login Widget */}
            <div className="flex justify-end animate-slide-in-right">
              <Card className="w-full max-w-sm shadow-lg border-border">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Secure Sign In
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="userId" className="text-xs font-medium">Online ID</Label>
                      <Input
                        id="userId"
                        type="text"
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        placeholder="Enter your Online ID"
                        className="h-9"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-xs font-medium">Password</Label>
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="h-9"
                        required
                      />
                    </div>

                    {error && (
                      <div className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded">
                        {error}
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing in...' : 'Sign In'}
                    </Button>

                    <div className="text-center space-y-2 pt-2">
                      <Link href="/forgot-password" className="text-xs text-secondary hover:underline block">
                        Forgot ID/Password?
                      </Link>
                      <Link href="/enroll" className="text-xs text-muted-foreground hover:text-foreground block font-medium">
                        Enroll in Online Banking
                      </Link>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <PromotionCards />
      {/* Features Section */}
      <section className="py-16 bg-card">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-2">Banking Made Simple</h2>
            <p className="text-muted-foreground">Comprehensive financial solutions tailored to your needs</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-border hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded bg-accent flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">High-Yield Savings</h3>
                <p className="text-sm text-muted-foreground">
                  Competitive APY rates to help your savings grow faster than ever.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded bg-accent flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Global Wire Transfers</h3>
                <p className="text-sm text-muted-foreground">
                  Send money internationally with competitive rates and fast processing.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 rounded bg-accent flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-secondary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Card Management</h3>
                <p className="text-sm text-muted-foreground">
                  Full control over your cards with instant lock, PIN management, and more.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      <FinancialGuidance />

      <CommunitySection />
    </PublicLayout>
  );
};

export default LandingPage;
