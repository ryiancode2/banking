'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    TrendingUp,
    PieChart,
    BarChart4,
    Briefcase,
    Globe2,
    ShieldCheck,
    ArrowUpRight,
    Gem,
    LineChart
} from 'lucide-react';
import Link from 'next/link';

const portfolios = [
    {
        name: 'Conservative Growth',
        risk: 'Low',
        return: '4-6%',
        description: 'Focused on capital preservation with steady income through high-grade bonds.',
        icon: ShieldCheck
    },
    {
        name: 'Balanced Global',
        risk: 'Medium',
        riskColor: 'text-orange-500',
        return: '8-12%',
        description: 'A diversified mix of international stocks and corporate bonds for growth.',
        icon: Globe2
    },
    {
        name: 'Aggressive Equity',
        risk: 'High',
        riskColor: 'text-destructive',
        return: '15-22%',
        description: 'Maximizing returns through emerging markets and technology sector focus.',
        icon: LineChart
    }
];

const InvestmentPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="relative py-20 bg-secondary overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_30%,rgba(60,161,160,0.3),transparent_50%)]" />
                </div>
                <div className="container relative z-10">
                    <div className="max-w-3xl space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                            <Gem className="w-3 h-3" />
                            Wealth Management
                        </div>
                        <h1 className="text-4xl md:text-6xl font-bold text-secondary-foreground leading-tight">
                            Invest in your <span className="text-primary italic">Future</span> with Precision.
                        </h1>
                        <p className="text-lg text-secondary-foreground/70 max-w-xl">
                            From institutional-grade assets to personalized wealth strategies, Fortis Global Bank empowers you to build lasting generational wealth.
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[160px]">
                                Start Investing
                            </Button>
                            <Button size="lg" variant="outline" className="border-secondary-foreground/20 hover:bg-secondary-foreground/5 text-secondary-foreground">
                                View Market Data
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Market Flash (Ticker Section) */}
            <div className="bg-card border-y border-border py-4 overflow-hidden relative">
                <div className="animate-marquee flex gap-12 items-center">
                    {[
                        { tag: 'S&P 500', val: '5,024.23', change: '+1.2%', up: true },
                        { tag: 'NASDAQ', val: '15,990.66', change: '+0.8%', up: true },
                        { tag: 'GOLD', val: '2,024.10', change: '-0.3%', up: false },
                        { tag: 'FTSE 100', val: '7,682.49', change: '+0.4%', up: true },
                        { tag: 'BTC', val: '52,144.02', change: '+4.5%', up: true },
                        { tag: 'FORTIS INDEX', val: '1,244.12', change: '+2.1%', up: true },
                        // Repeated for infinite effect
                        { tag: 'S&P 500', val: '5,024.23', change: '+1.2%', up: true },
                        { tag: 'NASDAQ', val: '15,990.66', change: '+0.8%', up: true },
                        { tag: 'GOLD', val: '2,024.10', change: '-0.3%', up: false },
                        { tag: 'FTSE 100', val: '7,682.49', change: '+0.4%', up: true },
                        { tag: 'BTC', val: '52,144.02', change: '+4.5%', up: true },
                        { tag: 'FORTIS INDEX', val: '1,244.12', change: '+2.1%', up: true },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 whitespace-nowrap">
                            <span className="font-bold text-sm text-foreground shrink-0">{item.tag}</span>
                            <span className="text-sm font-mono shrink-0">{item.val}</span>
                            <span className={`text-xs font-bold shrink-0 ${item.up ? 'text-success' : 'text-destructive'}`}>
                                {item.up ? '▲' : '▼'} {item.change}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Investment Portfolios */}
            <section className="py-20 bg-background">
                <div className="container">
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <h2 className="text-3xl font-bold text-foreground mb-4">Tailored Portfolio Management</h2>
                        <p className="text-muted-foreground">Choose a strategy that aligns with your risk tolerance and financial aspirations.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {portfolios.map((item) => {
                            const Icon = item.icon;
                            return (
                                <Card key={item.name} className="border-border hover:border-primary/50 transition-all hover:shadow-xl group">
                                    <CardHeader>
                                        <div className="w-12 h-12 rounded bg-muted flex items-center justify-center mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <CardTitle className="text-xl">{item.name}</CardTitle>
                                        <div className="flex items-center justify-between text-xs font-bold py-2 border-b border-border">
                                            <span className="text-muted-foreground uppercase tracking-widest">Risk Level</span>
                                            <span className={item.riskColor || 'text-success'}>{item.risk}</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <p className="text-sm text-muted-foreground leading-relaxed">
                                            {item.description}
                                        </p>
                                        <div className="bg-muted/30 p-4 rounded-lg">
                                            <span className="text-[10px] text-muted-foreground uppercase block mb-1">Target Annual Return</span>
                                            <span className="text-2xl font-bold text-primary">{item.return}</span>
                                        </div>
                                        <Button variant="ghost" className="w-full group">
                                            Review Full Prospectus
                                            <ArrowUpRight className="ml-2 w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 4. Global Advisory Section */}
            <section className="py-20 bg-muted/30">
                <div className="container">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="relative">
                            <div className="absolute -inset-4 bg-primary/20 rounded-2xl blur-2xl opacity-50" />
                            <img
                                src="https://images.unsplash.com/photo-1551836022-d5d9176f01fe?q=80&w=2070&auto=format&fit=crop"
                                alt="Advisory"
                                className="relative rounded-2xl shadow-2xl grayscale hover:grayscale-0 transition-all duration-700"
                            />
                        </div>
                        <div className="space-y-6">
                            <h2 className="text-3xl font-bold text-foreground">Elite Advisory Network</h2>
                            <p className="text-muted-foreground">
                                Our advisors aren&apos;t just bankers—they are strategists, market analysts, and global experts dedicated to protecting your legacy in a volatile world.
                            </p>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 font-bold text-primary">
                                        <Briefcase className="w-4 h-4" />
                                        Custom Trusts
                                    </div>
                                    <p className="text-xs text-muted-foreground">Sophisticated estate and trust planning for multi-generational security.</p>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 font-bold text-primary">
                                        <PieChart className="w-4 h-4" />
                                        Tax Optimization
                                    </div>
                                    <p className="text-xs text-muted-foreground">Minimizing liabilities through intelligent offshore and domestic structuring.</p>
                                </div>
                            </div>
                            <Button className="w-full sm:w-auto">Schedule a Private Consultation</Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Security & Technology */}
            <section className="py-20 bg-foreground text-primary-foreground overflow-hidden">
                <div className="container">
                    <div className="max-w-3xl mb-12">
                        <h2 className="text-3xl font-bold mb-4">Institutional-Grade Security</h2>
                        <p className="text-primary-foreground/70">
                            Fortis Global Bank utilizes quantum-resistant encryption and multi-sig biometric authorization to ensure your investments remain impenetrable.
                        </p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { label: 'Asset Protection', desc: 'SIPC and FDIC equivalent global coverage protocols.', icon: ShieldCheck },
                            { label: 'Real-time Analytics', desc: 'Direct neural-link API access to global market feeds.', icon: BarChart4 },
                            { label: 'Smart Execution', desc: 'AI-driven trade execution to capture micro-fluctuations.', icon: TrendingUp },
                            { label: '24/7 Monitoring', desc: 'Continuous surveillance by our global security centers.', icon: Globe2 },
                        ].map((feature, idx) => (
                            <div key={idx} className="space-y-3">
                                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                    <feature.icon className="w-5 h-5 text-primary" />
                                </div>
                                <h3 className="font-bold text-lg">{feature.label}</h3>
                                <p className="text-sm text-primary-foreground/60">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 bg-primary text-primary-foreground text-center">
                <div className="container">
                    <h2 className="text-2xl md:text-3xl font-extrabold mb-4">Ready to Amplify your Capital?</h2>
                    <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
                        Experience the standard of global investment banking. Join the elite circle of Fortis wealth holders.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link href="/enroll">
                            <Button size="lg" className="bg-white text-primary hover:bg-neutral-100 font-bold px-8">
                                Open Investment Account
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
};

export default InvestmentPage;
