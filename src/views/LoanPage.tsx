'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Home,
    Car,
    CreditCard,
    GraduationCap,
    Briefcase,
    ArrowRight,
    Percent,
    Calculator,
    FileCheck,
    Zap
} from 'lucide-react';
import Link from 'next/link';

const loanPacks = [
    {
        title: 'Precision Mortgage',
        rate: 'From 5.25% APR',
        icon: Home,
        features: ['Fixed & Variable Rates', 'Zero Hidden Fees', '90-Day Rate Lock']
    },
    {
        title: 'Velocity Auto',
        rate: 'From 4.49% APR',
        icon: Car,
        features: ['Instant Approval', 'Direct-to-Dealer Funding', 'Flexible Terms']
    },
    {
        title: 'Elite Capital',
        rate: 'From 7.99% APR',
        icon: Briefcase,
        features: ['Business Expansion', 'Line of Credit Access', 'Consolidated Monthly Payments']
    }
];

const LoanPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="bg-gradient-to-br from-primary via-primary/90 to-boa-red-dark text-primary-foreground py-20">
                <div className="container">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
                                Capital that<br />Moves with You.
                            </h1>
                            <p className="text-xl text-primary-foreground/80 max-w-md">
                                Fuel your ambitions with Fortis Global Bank&apos;s flexible lending solutions. Low rates, fast approvals, and zero complexity.
                            </p>
                            <div className="flex gap-4">
                                <Button size="lg" className="bg-white text-primary hover:bg-neutral-100 font-bold px-8 shadow-xl">
                                    Check Your Rate
                                </Button>
                                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                                    Loan Options
                                </Button>
                            </div>
                        </div>
                        <div className="hidden md:block relative animate-float">
                            <div className="absolute -inset-8 bg-white/10 rounded-full blur-3xl" />
                            <div className="relative bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl space-y-4">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                    <span className="text-sm font-medium opacity-70 uppercase tracking-widest">Master Credit Shield</span>
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-xs opacity-60">Available Limit</p>
                                    <p className="text-4xl font-bold">$250,000.00</p>
                                </div>
                                <div className="pt-4 flex items-center gap-2">
                                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-white w-3/4 rounded-full" />
                                    </div>
                                    <span className="text-xs font-bold whitespace-nowrap">75% Used</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Fast Facts bar */}
            <div className="bg-muted/50 border-b border-border py-8">
                <div className="container grid grid-cols-2 md:grid-cols-4 gap-8">
                    {[
                        { label: 'Instant Decisions', value: 'Under 10 mins', icon: Zap },
                        { label: 'Max Loan Amount', value: '$2,500,000+', icon: CreditCard },
                        { label: 'Lowest Market Rate', value: '4.49% APR', icon: Percent },
                        { label: 'Approval Success', value: '94.2%', icon: FileCheck },
                    ].map((item, i) => (
                        <div key={i} className="flex flex-col items-center md:items-start space-y-1">
                            <div className="flex items-center gap-2 text-primary font-bold mb-1">
                                <item.icon className="w-4 h-4" />
                                <span className="text-xs uppercase tracking-widest opacity-60">{item.label}</span>
                            </div>
                            <p className="text-xl font-bold text-foreground">{item.value}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Loan Products Grid */}
            <section className="py-20 bg-background">
                <div className="container">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4">Lending Solutions for Every Stage</h2>
                        <p className="text-muted-foreground max-w-xl mx-auto">Whether it&apos;s a new home, a luxury car, or global business expansion, we provide the octane for your journey.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {loanPacks.map((loan, idx) => {
                            const Icon = loan.icon;
                            return (
                                <div key={idx} className="group relative bg-card border border-border p-8 rounded-2xl hover:border-primary/50 transition-all hover:shadow-2xl flex flex-col h-full">
                                    <div className="w-14 h-14 bg-accent/50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                                        <Icon className="w-7 h-7" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{loan.title}</h3>
                                    <p className="text-2xl font-black text-primary mb-6">{loan.rate}</p>
                                    <ul className="space-y-3 mb-8 flex-1">
                                        {loan.features.map((f, i) => (
                                            <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <CheckCircle className="w-4 h-4 text-success" />
                                                {f}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button className="w-full">
                                        Apply Now
                                        <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 4. The Calculator Mockup Section */}
            <section className="py-20 bg-foreground text-primary-foreground overflow-hidden">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        <div className="space-y-6">
                            <div className="flex items-center gap-3 text-primary uppercase text-xs font-bold tracking-[.3em]">
                                <Calculator className="w-4 h-4" />
                                Loan Intelligence
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold">Calculate your Power.</h2>
                            <p className="text-primary-foreground/70 text-lg">
                                Use our proprietary analytics tools to simulate monthly payments, interest cycles, and tax deductions in real-time. Transparent lending, powered by data.
                            </p>
                            <div className="space-y-8 pt-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm font-medium">
                                        <span>Loan Amount</span>
                                        <span>$50,000</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/10 rounded-full">
                                        <div className="h-full bg-primary w-2/3 rounded-full relative">
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-primary" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-sm font-medium">
                                        <span>Loan Term (Months)</span>
                                        <span>48 Months</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-white/10 rounded-full">
                                        <div className="h-full bg-primary w-1/3 rounded-full relative">
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-primary" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/5 border border-white/10 p-10 rounded-3xl backdrop-blur-xl space-y-6 text-center">
                            <p className="text-sm font-medium opacity-60 uppercase tracking-widest">Estimated Monthly Payment</p>
                            <p className="text-6xl font-black text-white">$1,142.02</p>
                            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                                <div className="text-left">
                                    <p className="text-[10px] opacity-60 uppercase">Total Interest</p>
                                    <p className="text-xl font-bold">$4,817.00</p>
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] opacity-60 uppercase">Base APR</p>
                                    <p className="text-xl font-bold text-success">4.49%</p>
                                </div>
                            </div>
                            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 mt-4 shadow-[0_0_40px_rgba(255,0,0,0.3)]">
                                Activate this Rate
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* 5. Process Roadmap */}
            <section className="py-20 bg-background border-t border-border">
                <div className="container">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold">Approval in 3 Simple Steps</h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-12 text-center relative">
                        <div className="hidden md:block absolute top-10 left-[15%] right-[15%] h-0.5 bg-border border-dashed border-t-2" />

                        {[
                            { num: '01', title: 'Choose your Pack', desc: 'Select the loan type that fits your current mission.' },
                            { num: '02', title: 'Verify Identity', desc: 'Securely upload your documentation via our encrypted portal.' },
                            { num: '03', title: 'Get Funded', desc: 'Funds are typically dispersed within 24-48 hours of approval.' },
                        ].map((step, i) => (
                            <div key={i} className="relative space-y-4">
                                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-black mx-auto shadow-xl ring-8 ring-background">
                                    {step.num}
                                </div>
                                <h3 className="font-bold text-xl">{step.title}</h3>
                                <p className="text-sm text-muted-foreground px-4">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-16 bg-muted border-y border-border">
                <div className="container text-center max-w-2xl">
                    <h2 className="text-3xl font-bold text-foreground mb-6">Experience High-Octane Lending.</h2>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" className="h-14 px-10 text-lg font-bold">Apply Now</Button>
                        <Button size="lg" variant="outline" className="h-14 px-10 text-lg font-bold">Talk to an Advisor</Button>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
};

// Internal icons needed
const ShieldCheck = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const CheckCircle = ({ className }: { className?: string }) => (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

export default LoanPage;
