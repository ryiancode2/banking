'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Home,
    Key,
    ShieldCheck,
    Search,
    Gem,
    ArrowRight,
    TrendingDown,
    GlobeIcon,
    Scaling,
    Landmark
} from 'lucide-react';
import Link from 'next/link';

const mortgageOptions = [
    {
        type: 'Elite Fixed-Rate',
        term: '15, 20, or 30 Years',
        description: 'Predictable monthly payments with a rate that never changes.',
        benefit: 'Safest for long-term ownership'
    },
    {
        type: 'Dynamic Adjustable (ARM)',
        term: '5/1 or 7/1 ARM',
        description: 'Lower initial rates for those planning to move or refinance.',
        benefit: 'Maximum initial liquidity'
    },
    {
        type: 'Jumbo Premium',
        term: 'Up to $5M+',
        description: 'Custom financing for high-value luxury real estate.',
        benefit: 'Global asset integration'
    }
];

const MortgagePage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="relative py-24 bg-foreground overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2073&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/80 to-transparent" />
                <div className="container relative z-10">
                    <div className="max-w-3xl space-y-8">
                        <div className="flex gap-2 items-center text-primary font-bold tracking-widest uppercase text-xs">
                            <div className="h-px w-8 bg-primary" />
                            Premier Private Mortgage
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black text-white leading-tight">
                            A Shore for your <br />Global <span className="text-primary">Legacy</span>.
                        </h1>
                        <p className="text-xl text-primary-foreground/70 max-w-xl">
                            From Manhattan penthouses to Zurich villas, Fortis Global Bank provides the sophisticated leverage required for prestigious real estate acquisitions.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-6">
                            <Button size="lg" className="h-14 px-10 bg-primary hover:bg-primary/90 text-white font-bold text-lg">
                                View Rates
                                <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                            </Button>
                            <Button size="lg" variant="outline" className="h-14 px-10 border-white/20 text-white hover:bg-white/5 font-bold text-lg">
                                Talk to a Specialist
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Market Rates Bar */}
            <div className="bg-card border-y border-border py-10 shadow-sm relative z-20 -mt-10 mx-auto container rounded-2xl">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 px-8">
                    <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">30-Year Fixed</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-foreground">6.125%</span>
                            <span className="text-xs text-primary font-bold">APR</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">15-Year Fixed</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-foreground">5.750%</span>
                            <span className="text-xs text-primary font-bold">APR</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">5/1 ARM</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-foreground">5.250%</span>
                            <span className="text-xs text-primary font-bold">APR</span>
                        </div>
                    </div>
                    <div className="space-y-1">
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Custom Jumbo</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-foreground">5.990%</span>
                            <span className="text-xs text-primary font-bold">APR</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Global Mortgage Solutions */}
            <section className="py-24 bg-background">
                <div className="container">
                    <div className="text-center mb-16 max-w-3xl mx-auto space-y-4">
                        <h2 className="text-4xl font-black text-foreground uppercase tracking-tight">Structured for Greatness.</h2>
                        <p className="text-muted-foreground text-lg">Our mortgage instruments are designed for high-net-worth individuals who require speed, privacy, and global asset integration.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-10">
                        {mortgageOptions.map((opt, i) => (
                            <Card key={i} className="border-border hover:border-primary transition-all duration-300 overflow-hidden group">
                                <div className="h-2 bg-muted group-hover:bg-primary transition-colors" />
                                <CardHeader className="pt-8">
                                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2">{opt.term}</div>
                                    <CardTitle className="text-2xl font-black">{opt.type}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6 pb-10">
                                    <p className="text-muted-foreground leading-relaxed">
                                        {opt.description}
                                    </p>
                                    <div className="flex items-center gap-3 bg-muted/30 p-4 rounded-lg">
                                        <Gem className="w-5 h-5 text-primary" />
                                        <span className="text-xs font-bold text-foreground italic">{opt.benefit}</span>
                                    </div>
                                    <Button className="w-full h-12 bg-foreground text-white group-hover:bg-primary transition-colors">Apply with Fortis</Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. Luxury Property Search Section */}
            <section className="py-24 bg-muted/40 overflow-hidden">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <h2 className="text-4xl font-extrabold text-foreground">Global Property Concierge</h2>
                                <p className="text-muted-foreground text-lg max-w-lg">
                                    Access off-market listings and exclusive luxury developments through our global real estate partners. We don&apos;t just fund your home; we help you find it.
                                </p>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { title: 'Global Market Intelligence', icon: GlobeIcon, desc: 'Detailed data on property values in 35+ countries.' },
                                    { title: 'Bespoke Underwriting', icon: Landmark, desc: 'Valuations based on complex asset portfolios.' },
                                    { title: 'Multi-Currency Lending', icon: Scaling, desc: 'Borrow in USD, EUR, CHF, or GBP to optimize cash flow.' },
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4 p-4 rounded-xl hover:bg-background border border-transparent hover:border-border transition-all">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                            <item.icon className="w-6 h-6 text-primary" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-foreground uppercase text-sm tracking-wide">{item.title}</h4>
                                            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-primary/20 rounded-full blur-[120px] opacity-30" />
                            <div className="relative grid grid-cols-2 gap-4">
                                <img src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2070&auto=format&fit=crop" className="rounded-2xl shadow-xl mt-12" alt="House 1" />
                                <img src="https://images.unsplash.com/photo-1600607687940-c52af036999c?q=80&w=2070&auto=format&fit=crop" className="rounded-2xl shadow-xl" alt="House 2" />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Roadmap Section */}
            <section className="py-24 bg-foreground text-primary-foreground">
                <div className="container">
                    <div className="text-center mb-20 space-y-4">
                        <h2 className="text-4xl font-black uppercase tracking-tighter">Your Path to Ownership.</h2>
                        <p className="text-primary-foreground/60">A streamlined process for sophisticated borrowers.</p>
                    </div>
                    <div className="grid md:grid-cols-4 gap-4">
                        {[
                            { step: '01', title: 'Private Briefing', icon: Key, desc: 'Review your portfolio with a dedicated advisor.' },
                            { step: '02', title: 'Asset Evaluation', icon: Search, desc: 'Complex asset review to maximize loan power.' },
                            { step: '03', title: 'Elite Clearance', icon: ShieldCheck, desc: 'Fast-track underwriting in as little as 48 hours.' },
                            { step: '04', title: 'The Closing', icon: Home, desc: 'Seamless global funding to secure your asset.' },
                        ].map((item, i) => (
                            <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-2xl flex flex-col items-center text-center space-y-4 min-h-[280px] hover:bg-white/10 transition-all">
                                <div className="text-4xl font-black text-primary/30 group-hover:text-primary transition-colors">{item.step}</div>
                                <item.icon className="w-10 h-10 text-primary" />
                                <h4 className="font-extrabold text-white text-lg">{item.title}</h4>
                                <p className="text-xs text-primary-foreground/60 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2" />
                <div className="container text-center space-y-8 relative z-10">
                    <h2 className="text-4xl md:text-5xl font-black leading-tight italic max-w-2xl mx-auto">
                        &quot;The finest architecture deserves the most refined capital.&quot;
                    </h2>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" className="h-16 px-12 bg-white text-primary hover:bg-neutral-100 font-black text-xl shadow-2xl">
                            Get Pre-Approved
                        </Button>
                        <Button size="lg" variant="outline" className="h-16 px-12 border-white/40 text-white hover:bg-white/10 font-bold text-xl">
                            Mortgage Calculator
                        </Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
};

export default MortgagePage;
