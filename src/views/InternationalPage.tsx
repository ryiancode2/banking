'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Globe2,
    ArrowLeftRight,
    Coins,
    Ship,
    ShieldCheck,
    Zap,
    Network,
    Plane,
    Languages,
    CheckCircle,
    Gem
} from 'lucide-react';
import Link from 'next/link';

const intlSpecs = [
    {
        title: 'Global Wire Transfer',
        val: 'Instant Settlements',
        desc: 'Bypass legacy banking delays. Send capital across borders in seconds, not days.',
        icon: Zap
    },
    {
        title: 'Precision Forex',
        val: 'Mid-Market Rates',
        desc: 'Access institutional currency exchange with zero spread markups for elite clients.',
        icon: Coins
    },
    {
        title: 'Trade Finance',
        val: 'Global Logistics',
        desc: 'Structured letters of credit and documentary collections for international commerce.',
        icon: Ship
    },
    {
        title: 'Global Presence',
        val: '35+ Jurisdictions',
        desc: 'Local expertise and regulatory compliance in every major financial market.',
        icon: Globe2
    }
];

const InternationalPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="bg-gradient-to-br from-secondary via-secondary to-boa-blue-dark text-secondary-foreground py-24 relative overflow-hidden">
                <div className="absolute inset-0">
                    <Globe2 className="absolute -bottom-1/4 -right-1/4 w-[800px] h-[800px] text-primary/10 animate-pulse-slow" />
                </div>
                <div className="container relative z-10">
                    <div className="max-w-3xl space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-primary/20 text-primary text-[10px] font-bold tracking-[.3em] uppercase">
                            <Network className="w-4 h-4" />
                            Borderless Infrastructure
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter">The World is your <br /><span className="text-primary not-italic">Local</span> Branch.</h1>
                        <p className="text-xl text-secondary-foreground/70 max-w-xl">
                            Fortis Global Bank removes the friction of distance. Move capital, secure assets, and manage wealth across 35 countries through a single, unified interface.
                        </p>
                        <div className="flex gap-4 pt-4">
                            <Button size="lg" className="h-14 px-10 font-bold text-lg">Send International Wire</Button>
                            <Button size="lg" variant="outline" className="h-14 px-10 border-white/20 text-white hover:bg-white/5 font-bold text-lg">View Forex Rates</Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Global Services Mosaic */}
            <section className="py-24 bg-background border-b border-border">
                <div className="container">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {intlSpecs.map((spec, i) => (
                            <div key={i} className="group space-y-4 p-8 bg-card border border-border rounded-3xl hover:border-primary transition-all hover:shadow-2xl">
                                <div className="w-12 h-12 rounded-xl bg-muted group-hover:bg-primary/10 group-layer:text-primary flex items-center justify-center transition-colors">
                                    <spec.icon className="w-6 h-6 text-primary" />
                                </div>
                                <h4 className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest leading-none">{spec.val}</h4>
                                <h3 className="text-xl font-bold text-foreground">{spec.title}</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">{spec.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Real-time FX Dashboard Mockup */}
            <section className="py-24 bg-foreground group text-primary-foreground overflow-hidden">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="space-y-8">
                            <h2 className="text-4xl font-bold uppercase tracking-tight">Precision FX.</h2>
                            <p className="text-lg opacity-70">
                                Stop losing profit to currency spreads. Our DirectMarket platform gives you raw institutional pricing usually reserved for hedge funds and central banks.
                            </p>
                            <div className="space-y-4">
                                {[
                                    { pair: 'EUR / USD', rate: '1.0842', change: '+0.12%' },
                                    { pair: 'GBP / USD', rate: '1.2654', change: '+0.08%' },
                                    { pair: 'USD / JPY', rate: '149.23', change: '-0.15%' },
                                    { pair: 'USD / CHF', rate: '0.8812', change: '+0.04%' },
                                ].map((fx, i) => (
                                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all cursor-default">
                                        <span className="font-bold text-primary">{fx.pair}</span>
                                        <div className="flex items-baseline gap-4">
                                            <span className="font-mono text-xl">{fx.rate}</span>
                                            <span className={`text-[10px] font-bold ${fx.change.startsWith('+') ? 'text-success' : 'text-destructive'}`}>{fx.change}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-0 bg-primary/20 rounded-full blur-[100px] opacity-30" />
                            <Card className="relative bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-xl space-y-8">
                                <div className="flex justify-between items-center text-sm opacity-60 uppercase font-bold tracking-widest">
                                    <span>Instant Exchange</span>
                                    <Coins className="w-4 h-4" />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-xs opacity-60 font-bold uppercase">Sell</span>
                                        <span className="text-xs opacity-60">Balance: $1,250,000.00</span>
                                    </div>
                                    <div className="bg-foreground border border-white/10 p-6 rounded-2xl flex justify-between items-center">
                                        <span className="text-4xl font-mono">10,000.00</span>
                                        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20 font-black">
                                            <div className="w-5 h-5 rounded-full bg-blue-500" />
                                            USD
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-center -my-4 relative z-10">
                                    <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center border-4 border-foreground shadow-xl">
                                        <ArrowLeftRight className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-xs opacity-60 font-bold uppercase">Buy (Estimate)</span>
                                        <span className="text-xs opacity-60">Rate: 1.1023</span>
                                    </div>
                                    <div className="bg-foreground border border-white/10 p-6 rounded-2xl flex justify-between items-center">
                                        <span className="text-4xl font-mono text-primary">9,072.00</span>
                                        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/20 font-black">
                                            <div className="w-5 h-5 rounded-full bg-yellow-500" />
                                            EUR
                                        </div>
                                    </div>
                                </div>
                                <Button className="w-full h-14 bg-primary text-white font-black text-lg h-16 shadow-[0_0_50px_rgba(255,0,0,0.4)]">
                                    Execute Zero-Fee Exchange
                                </Button>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Global Network Section */}
            <section className="py-24 bg-background border-b border-border">
                <div className="container overflow-hidden">
                    <div className="flex flex-col md:flex-row gap-20 items-center">
                        <div className="flex-1 space-y-8">
                            <h2 className="text-4xl font-bold italic tracking-tighter">Your Assets. <br /><span className="text-primary not-italic">Always Within Reach</span>.</h2>
                            <p className="text-lg text-muted-foreground leading-relaxed">
                                Fortis Global Bank operates one of the world&apos;s most dense private fiber-link networks. This allows for instantaneous data propagation across our global vaults, ensuring your transactions are processed with millisecond latency.
                            </p>
                            <div className="grid sm:grid-cols-2 gap-6">
                                {[
                                    { title: 'SWIFT & SEPA Native', desc: 'Direct integration with every major global clearinghouse.' },
                                    { title: 'VAT Compliance', desc: 'Automated tax reporting for international jurisdictions.' },
                                ].map((box, i) => (
                                    <div key={i} className="p-5 border border-border rounded-xl bg-card">
                                        <h4 className="font-bold flex items-center gap-2 mb-1">
                                            <CheckCircle className="w-4 h-4 text-primary" />
                                            {box.title}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">{box.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex-1 relative">
                            <div className="absolute -inset-4 bg-primary/10 rounded-full blur-[60px]" />
                            <img src="https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=2070&auto=format&fit=crop" className="relative rounded-3xl shadow-2xl grayscale" alt="Network" />
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Concierge & Lifestyle */}
            <section className="py-24 bg-muted/40">
                <div className="container">
                    <div className="max-w-3xl mx-auto text-center space-y-6 mb-16">
                        <h2 className="text-3xl font-black uppercase tracking-tight">The Global Concierge.</h2>
                        <p className="text-muted-foreground">International banking isn&apos;t just about money—it&apos;s about access. Our global team provides lifestyle support for elite clients across every major city.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { title: 'Global VIP Lounges', icon: Plane, desc: 'Unlimited access to 1,200+ airport lounges worldwide with your Fortis Elite card.' },
                            { title: 'Multilingual Support', icon: Languages, desc: 'Dedicated advisors fluent in 20+ languages to handle complex cross-border needs.' },
                            { title: 'Asset Protection', icon: ShieldCheck, desc: 'Offshore trust and estate planning tailored to international regulatory frameworks.' },
                        ].map((item, i) => (
                            <div key={i} className="p-8 bg-card border border-border rounded-2xl text-center space-y-4 shadow-sm hover:shadow-md transition-shadow">
                                <div className="w-14 h-14 bg-primary/10 rounded-full mx-auto flex items-center justify-center text-primary">
                                    <item.icon className="w-7 h-7" />
                                </div>
                                <h4 className="font-bold text-lg">{item.title}</h4>
                                <p className="text-sm text-muted-foreground">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-16 bg-primary text-white text-center">
                <div className="container max-w-2xl space-y-6">
                    <Gem className="w-12 h-12 mx-auto mb-4 opacity-40" />
                    <h2 className="text-4xl font-black italic tracking-tighter italic">Capital without Borders.</h2>
                    <p className="text-white/80">Experience the world-standard of international wealth management. Join Fortis Global Bank today.</p>
                    <Button size="lg" className="h-16 px-14 bg-white text-primary hover:bg-neutral-100 font-black text-xl shadow-2xl">Start Global Journey</Button>
                </div>
            </section>
        </PublicLayout>
    );
};

export default InternationalPage;
