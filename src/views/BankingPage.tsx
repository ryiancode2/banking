'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    CreditCard,
    PiggyBank,
    Wallet,
    Smartphone,
    ShieldCheck,
    Zap,
    Star,
    CheckCircle2,
    ArrowRight
} from 'lucide-react';
import Link from 'next/link';

const checkingFeatures = [
    'Unlimited electronic transfers',
    'World Elite Debit card included',
    'No monthly maintenance fees',
    'Advanced Fraud Monitoring'
];

const BankingPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="bg-gradient-to-br from-primary to-boa-red-dark text-primary-foreground py-20">
                <div className="container">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <h1 className="text-4xl md:text-6xl font-black">Banking that <br />Respects <span className="italic">You</span>.</h1>
                            <p className="text-lg opacity-80 max-w-lg">
                                High-yield savings, elite checking, and powerful credit instruments designed for the modern global citizen.
                            </p>
                            <Button size="lg" className="bg-white text-primary hover:bg-neutral-100 font-bold px-10">Get Started</Button>
                        </div>
                        <div className="relative group perspective-1000 hidden md:block">
                            <div className="w-full aspect-[1.6/1] bg-card rounded-3xl border border-white/20 shadow-2xl overflow-hidden rotate-y-12 group-hover:rotate-y-0 transition-transform duration-700">
                                <div className="p-8 bg-foreground h-full flex flex-col justify-between">
                                    <div className="flex justify-between items-start">
                                        <Star className="text-primary w-10 h-10 fill-current" />
                                        <span className="text-primary font-bold text-sm tracking-widest uppercase">Fortis Infinite</span>
                                    </div>
                                    <div className="space-y-4">
                                        <p className="text-2xl font-mono text-white tracking-widest">•••• •••• •••• 8888</p>
                                        <div className="flex justify-between items-end">
                                            <span className="text-lg font-bold text-white">ELITE PRIVATE CLIENT</span>
                                            <div className="w-12 h-8 bg-primary/20 rounded border border-primary/40" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Checking & Savings Comparison */}
            <section className="py-20 bg-background">
                <div className="container">
                    <div className="grid md:grid-cols-2 gap-8">
                        <Card className="p-8 border-border hover:shadow-2xl transition-all">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 text-primary">
                                <Wallet className="w-6 h-6" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Fortis Elite Checking</h3>
                            <p className="text-muted-foreground mb-6">Built for fast-paced movement across borders with zero transaction friction.</p>
                            <ul className="space-y-4 mb-8">
                                {checkingFeatures.map((f, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-foreground font-medium">
                                        <CheckCircle2 className="w-5 h-5 text-success" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <Button variant="outline" className="w-full border-primary text-primary hover:bg-primary/5">Explore Checking</Button>
                        </Card>

                        <Card className="p-8 border-border hover:shadow-2xl transition-all">
                            <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-6 text-secondary">
                                <PiggyBank className="w-6 h-6" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Fortis High-Yield Savings</h3>
                            <p className="text-muted-foreground mb-6">Industry-leading APY that keeps your dormant capital working as hard as you do.</p>
                            <div className="bg-muted p-6 rounded-xl mb-6">
                                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Standard APY</span>
                                <div className="text-4xl font-black text-secondary">4.85% <span className="text-sm font-bold opacity-60">Variable</span></div>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center gap-3 text-sm text-foreground font-medium"><CheckCircle2 className="w-5 h-5 text-success" /> Automated sweeping protocols</li>
                                <li className="flex items-center gap-3 text-sm text-foreground font-medium"><CheckCircle2 className="w-5 h-5 text-success" /> Compounded daily, paid monthly</li>
                            </ul>
                            <Button variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary/5">Open Savings</Button>
                        </Card>
                    </div>
                </div>
            </section>

            {/* 3. Mobile Banking Section */}
            <section className="py-20 bg-foreground text-primary-foreground overflow-hidden">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-8">
                            <h2 className="text-4xl font-bold italic tracking-tighter">Your Bank. <br />In your <span className="text-primary not-italic">Palm</span>.</h2>
                            <p className="text-lg opacity-70">
                                The Fortis One App provides instantaneous control over your entire financial ecosystem. Lock cards, send wires, and manage investments with a single touch.
                            </p>
                            <div className="grid grid-cols-2 gap-8 pt-4">
                                <div className="space-y-2">
                                    <Smartphone className="w-8 h-8 text-primary" />
                                    <h4 className="font-bold">Biometric Auth</h4>
                                    <p className="text-xs opacity-60">Face and fingerprint security for instant, secure access.</p>
                                </div>
                                <div className="space-y-2">
                                    <Zap className="w-8 h-8 text-primary" />
                                    <h4 className="font-bold">Instant Notifications</h4>
                                    <p className="text-xs opacity-60">Real-time alerts for every transaction on your account.</p>
                                </div>
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/20 rounded-full blur-[80px]" />
                            <div className="relative bg-card rounded-[3rem] border-8 border-muted p-4 shadow-2xl max-w-[320px] mx-auto">
                                <div className="bg-background rounded-[2rem] h-[600px] overflow-hidden p-6 space-y-6">
                                    <div className="h-6 w-1/2 bg-muted rounded animate-pulse" />
                                    <div className="h-32 w-full bg-primary/10 rounded-2xl flex items-center justify-center">
                                        <p className="text-primary font-bold">Total Balance</p>
                                    </div>
                                    <div className="space-y-4 pt-4 text-background-foreground">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="flex gap-3 items-center">
                                                <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                                                <div className="space-y-1 flex-1">
                                                    <div className="h-3 w-3/4 bg-muted rounded" />
                                                    <div className="h-2 w-1/2 bg-muted rounded opacity-50" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Security Infrastructure */}
            <section className="py-24 bg-muted/30">
                <div className="container text-center">
                    <div className="max-w-3xl mx-auto space-y-6 mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/10 text-success text-[10px] font-bold uppercase tracking-widest border border-success/20">
                            <ShieldCheck className="w-3 h-3" />
                            Fortis Guard Protection
                        </div>
                        <h2 className="text-3xl font-bold">Safeguarding your Assets.</h2>
                        <p className="text-muted-foreground">Every dollar at Fortis Global Bank is protected by multiple layers of institutional-grade security and global insurance protocols.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { title: 'Zero Liability', desc: 'You are never responsible for unauthorized charges.' },
                            { title: 'FDIC Equivalent', desc: 'Standardized global coverage up to $2.5M per account.' },
                            { title: '2FA Mandatory', desc: 'Every high-value action requires biometric confirmation.' },
                            { title: 'Vault Cold Storage', desc: 'Digital assets kept in multi-sig cold storage environments.' },
                        ].map((item, i) => (
                            <div key={i} className="p-6 bg-card border border-border rounded-2xl space-y-3">
                                <h4 className="font-bold text-foreground">{item.title}</h4>
                                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Rewards & Elite Status */}
            <section className="py-24 bg-background relative overflow-hidden">
                <div className="container">
                    <div className="bg-foreground rounded-3xl p-12 relative overflow-hidden text-primary-foreground grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6 relative z-10">
                            <h2 className="text-4xl font-bold">Unrivaled Rewards.</h2>
                            <p className="text-primary-foreground/70">Our Elite cardholders enjoy 4% cash back on all global travel and luxury dining, plus unlimited access to 1,200+ airport lounges worldwide.</p>
                            <ul className="space-y-4">
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> No Foreign Transaction Fees</li>
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> 24/7 Lifestyle Concierge</li>
                                <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> Premium Global Insurance Coverage</li>
                            </ul>
                            <Button size="lg">Review Card Benefits</Button>
                        </div>
                        <div className="relative z-10">
                            <img src="https://images.unsplash.com/photo-1544256718-3bcf237f3974?q=80&w=2071&auto=format&fit=crop" className="rounded-2xl shadow-2xl grayscale" alt="Lifestyle" />
                        </div>
                        {/* Decorative */}
                        <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-l from-primary/10 to-transparent" />
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-primary text-white text-center">
                <div className="container space-y-6">
                    <h2 className="text-4xl font-black">Elevate your Standard.</h2>
                    <p className="text-white/80 max-w-lg mx-auto">Join the ranks of high-performance bankers. Open your Fortis account in as little as 5 minutes.</p>
                    <div className="flex justify-center gap-4">
                        <Button size="lg" className="bg-white text-primary hover:bg-neutral-100 font-bold px-12 h-14 text-lg">Open Account Now</Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
};

export default BankingPage;
