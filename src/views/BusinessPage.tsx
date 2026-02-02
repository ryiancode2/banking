'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Building2,
    Briefcase,
    BarChart3,
    Globe,
    Laptop,
    ShieldCheck,
    ArrowRight,
    TrendingUp,
    LineChart,
    Users
} from 'lucide-react';
import Link from 'next/link';

const businessSpecs = [
    {
        title: 'Enterprise Checking',
        desc: 'High-volume transaction accounts with automated treasury integration.',
        icon: Building2
    },
    {
        title: 'Global Merchant Services',
        desc: 'Accept payments in 140+ currencies with next-day settlement.',
        icon: Globe
    },
    {
        title: 'Commercial Lending',
        desc: 'Bespoke credit lines and term loans for rapid expansion.',
        icon: BarChart3
    }
];

const BusinessPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="bg-foreground text-primary-foreground py-24 relative overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="container relative z-10">
                    <div className="max-w-3xl space-y-8">
                        <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter leading-tight">
                            Scale without <br /><span className="text-primary not-italic underline decoration-primary/30">Limits.</span>
                        </h1>
                        <p className="text-xl text-primary-foreground/70 max-w-xl">
                            From startups to multinational conglomerates, Fortis Global Bank provides the institutional infrastructure required for global dominance.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Button size="lg" className="h-14 px-10 bg-primary hover:bg-primary/90 text-white font-bold text-lg">
                                Talk to Corporate
                            </Button>
                            <Button size="lg" variant="outline" className="h-14 px-10 border-white/20 text-white hover:bg-white/5 font-bold text-lg">
                                Business Solutions
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Business Specs Grid */}
            <section className="py-24 bg-background border-b border-border">
                <div className="container">
                    <div className="grid md:grid-cols-3 gap-10">
                        {businessSpecs.map((spec, i) => (
                            <div key={i} className="group p-10 rounded-3xl border border-border hover:border-primary transition-all bg-card hover:shadow-2xl">
                                <div className="w-16 h-16 rounded-2xl bg-muted group-hover:bg-primary/10 group-hover:text-primary flex items-center justify-center transition-colors mb-8">
                                    <spec.icon className="w-8 h-8" />
                                </div>
                                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{spec.title}</h3>
                                <p className="text-muted-foreground leading-relaxed mb-8">{spec.desc}</p>
                                <Button variant="link" className="p-0 text-primary font-bold group-hover:translate-x-2 transition-transform h-auto">
                                    View Specifications →
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 3. Treasury Solutions Section */}
            <section className="py-24 bg-muted/30">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-20 items-center">
                        <div className="order-2 lg:order-1 relative">
                            <div className="absolute -inset-10 bg-primary/20 rounded-full blur-[100px] opacity-40 animate-pulse-slow" />
                            <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop" alt="Treasury" className="relative rounded-3xl shadow-2xl grayscale" />
                        </div>
                        <div className="order-1 lg:order-2 space-y-8">
                            <div className="inline-flex items-center gap-2 text-primary font-extrabold uppercase text-xs tracking-[.4em]">
                                <TrendingUp className="w-4 h-4" />
                                Advanced Liquidity
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black text-foreground uppercase tracking-tighter">Treasury Intelligence.</h2>
                            <p className="text-lg text-muted-foreground">
                                Manage your global cash flow with surgical precision. Our treasury management suite integrates directly with your existing ERP to provide real-time liquidity snapshots across all subsidiaries.
                            </p>
                            <div className="grid grid-cols-2 gap-8 pt-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 font-bold text-foreground">
                                        <LineChart className="w-4 h-4 text-primary" />
                                        Auto-Sweep
                                    </div>
                                    <p className="text-xs text-muted-foreground">Automated pooling to maximize internal interest yield across borders.</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 font-bold text-foreground">
                                        <ShieldCheck className="w-4 h-4 text-primary" />
                                        Risk Hedging
                                    </div>
                                    <p className="text-xs text-muted-foreground">Integrated FX hedging to protect your margins from currency volatility.</p>
                                </div>
                            </div>
                            <Button className="h-12 px-8">Schedule a System Demo</Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. Global Merchant Services */}
            <section className="py-24 bg-foreground group text-primary-foreground relative overflow-hidden">
                <div className="container relative z-10">
                    <div className="max-w-3xl space-y-6 mb-20">
                        <h2 className="text-4xl md:text-6xl font-black leading-tight italic">Accept everything, <span className="text-primary not-italic">anywhere</span>.</h2>
                        <p className="text-primary-foreground/60 text-lg">Fortis Merchant Services provides the lowest interchange rates in the industry combined with institutional-grade fraud prevention.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { title: 'Omnichannel', desc: 'Unified processing for web, mobile, and physical locations.', icon: Laptop },
                            { title: '140+ Currencies', desc: 'Localize checkout experiences for customers globally.', icon: Globe },
                            { title: 'Next-Day Funding', desc: 'Accelerate your cash flow with rapid settlement cycles.', icon: Briefcase },
                            { title: '99.99% Uptime', desc: 'Enterprise infrastructure built for critical transaction volumes.', icon: ShieldCheck },
                        ].map((item, i) => (
                            <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-2xl space-y-4 hover:bg-white/10 transition-all group/card">
                                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center text-primary group-hover/card:scale-110 transition-transform">
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <h4 className="font-black text-xl text-white">{item.title}</h4>
                                <p className="text-xs text-primary-foreground/50 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Partnership Section */}
            <section className="py-24 bg-background">
                <div className="container">
                    <div className="flex flex-col md:flex-row gap-20 items-center">
                        <div className="flex-1 space-y-6">
                            <h2 className="text-4xl font-bold italic tracking-tighter">Your Success is <br />our <span className="text-primary not-italic">Mandate</span>.</h2>
                            <p className="text-lg text-muted-foreground">
                                At Fortis Global Bank, we don&apos;t just provide accounts; we provide strategic partnership. Every business client is assigned a dedicated relationship manager with sector-specific expertise.
                            </p>
                            <div className="flex items-center gap-6 pt-4">
                                <div className="flex flex-col">
                                    <span className="text-3xl font-black text-foreground">12,000+</span>
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest leading-none mt-1">Global Partners</span>
                                </div>
                                <div className="w-px h-12 bg-border" />
                                <div className="flex flex-col">
                                    <span className="text-3xl font-black text-foreground">35+</span>
                                    <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest leading-none mt-1">Financial Centers</span>
                                </div>
                            </div>
                            <div className="pt-6">
                                <Button className="h-14 px-10 text-lg font-bold">Contact a Relationship Manager</Button>
                            </div>
                        </div>
                        <div className="flex-1">
                            <Card className="p-8 border-border bg-card shadow-2xl relative overflow-hidden">
                                <Users className="absolute -bottom-10 -right-10 w-48 h-48 opacity-5 text-primary" />
                                <h4 className="text-xl font-bold mb-6">Request Private Consultation</h4>
                                <form className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase opacity-60">Company Name</label>
                                        <input className="w-full bg-muted border-none p-3 rounded" placeholder="Global Logistics Inc." />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase opacity-60">Revenue Tier</label>
                                        <select className="w-full bg-muted border-none p-3 rounded">
                                            <option>$10M - $100M</option>
                                            <option>$100M - $1B</option>
                                            <option>$1B+</option>
                                        </select>
                                    </div>
                                    <Button className="w-full h-12 mt-4 font-bold uppercase tracking-widest">Connect with Advisor</Button>
                                </form>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-primary text-white text-center">
                <div className="container">
                    <h2 className="text-4xl font-black uppercase tracking-tighter mb-6">Build your Empire.</h2>
                    <Button size="lg" className="bg-white text-primary hover:bg-neutral-100 font-black h-16 px-14 text-xl shadow-2xl">Create Business Account</Button>
                </div>
            </section>
        </PublicLayout>
    );
};

export default BusinessPage;
