'use client';

import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Phone,
    Mail,
    MapPin,
    Clock,
    Globe,
    MessageSquare,
    ShieldCheck,
    Headset,
    Send
} from 'lucide-react';

const contactChannels = [
    {
        title: 'Customer Support',
        detail: '+1 (800) FORTIS-88',
        sub: 'Available 24/7 for account queries',
        icon: Phone
    },
    {
        title: 'Wealth Advisory',
        detail: 'advisory@fortis.global',
        sub: 'For elite investment solutions',
        icon: Mail
    },
    {
        title: 'Corporate HQ',
        detail: 'New York, London, Zurich',
        sub: 'View our Global Centers',
        icon: MapPin
    }
];

const ContactPage: React.FC = () => {
    return (
        <PublicLayout>
            {/* 1. Hero Section */}
            <section className="bg-gradient-to-br from-secondary via-secondary to-boa-blue-dark text-secondary-foreground py-20 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <Globe className="absolute -top-20 -right-20 w-[600px] h-[600px] text-white animate-pulse-slow" />
                </div>
                <div className="container relative z-10">
                    <div className="max-w-2xl space-y-4">
                        <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter">Global Presence.<br /><span className="text-primary not-italic">Personal Connection.</span></h1>
                        <p className="text-lg text-secondary-foreground/70 max-w-lg">
                            Whether you are an institutional partner or a private wealth client, our global team is ready to assist you across every time zone.
                        </p>
                    </div>
                </div>
            </section>

            {/* 2. Fast Contact Channels */}
            <div className="container -mt-10 relative z-20">
                <div className="grid md:grid-cols-3 gap-6">
                    {contactChannels.map((item, i) => (
                        <Card key={i} className="border-border shadow-2xl hover:border-primary/50 transition-all border-t-4 border-t-primary">
                            <CardHeader className="flex flex-row items-center gap-4">
                                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                    <item.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <CardTitle className="text-sm font-bold uppercase tracking-widest opacity-60">{item.title}</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xl font-black text-foreground mb-1">{item.detail}</p>
                                <p className="text-xs text-muted-foreground">{item.sub}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* 3. The Contact Form Section */}
            <section className="py-24 bg-background">
                <div className="container">
                    <div className="grid lg:grid-cols-2 gap-20 items-start">
                        <div className="space-y-8">
                            <div className="space-y-4">
                                <h2 className="text-4xl font-bold text-foreground">Write to Us</h2>
                                <p className="text-muted-foreground text-lg">
                                    Send us a secure message and one of our dedicated associates will respond within 4 business hours.
                                </p>
                            </div>
                            <div className="space-y-6">
                                <div className="flex gap-4 p-5 rounded-2xl bg-muted/30 border border-border">
                                    <ShieldCheck className="w-8 h-8 text-success" />
                                    <div>
                                        <h4 className="font-bold">AES-256 Encrypted Communication</h4>
                                        <p className="text-xs text-muted-foreground mt-1">Your data is secured using military-grade encryption protocols before transmission.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4 p-5 rounded-2xl bg-muted/30 border border-border">
                                    <Headset className="w-8 h-8 text-primary" />
                                    <div>
                                        <h4 className="font-bold">Dedicated Account Specialists</h4>
                                        <p className="text-xs text-muted-foreground mt-1">Direct access to specialists who understand your specific regional requirements.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <Card className="border-border p-8 shadow-xl">
                            <form className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">First Name</Label>
                                        <Input id="firstName" placeholder="John" className="h-11" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Last Name</Label>
                                        <Input id="lastName" placeholder="Doe" className="h-11" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Work Email</Label>
                                    <Input id="email" type="email" placeholder="john.doe@company.com" className="h-11" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" placeholder="Select inquiry type" className="h-11" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea id="message" placeholder="How can we assist your financial goals?" className="min-h-[120px]" />
                                </div>
                                <Button className="w-full h-12 text-lg font-bold group">
                                    Send Secure Message
                                    <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </Button>
                            </form>
                        </Card>
                    </div>
                </div>
            </section>

            {/* 4. Global Offices Map Mockup */}
            <section className="py-24 bg-foreground group text-primary-foreground relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="container relative z-10 text-center space-y-12">
                    <div className="space-y-4">
                        <h2 className="text-4xl font-black tracking-tight italic">Our Reach is <span className="text-primary">Borderless</span>.</h2>
                        <p className="text-primary-foreground/60 text-lg max-w-2xl mx-auto italic">Strategic hubs in the world&apos;s most influential financial centers.</p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {[
                            { city: 'New York', region: 'Americas', address: '1211 Avenue of the Americas' },
                            { city: 'London', region: 'Europe', address: '100 Bishopsgate' },
                            { city: 'Zurich', region: 'Europe', address: 'Bahnhofstrasse 45' },
                            { city: 'Singapore', region: 'Asia Pacific', address: '8 Marina View' },
                            { city: 'Dubai', region: 'Middle East', address: 'DIFC Gateway' },
                        ].map((office, idx) => (
                            <div key={idx} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all text-left">
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                                    <MapPin className="w-4 h-4 text-primary" />
                                </div>
                                <h4 className="font-black text-xl text-white">{office.city}</h4>
                                <p className="text-[10px] text-primary font-bold uppercase tracking-widest mb-3">{office.region}</p>
                                <p className="text-xs text-primary-foreground/50">{office.address}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Support FAQ / Help Center Link */}
            <section className="py-24 bg-background border-t border-border">
                <div className="container max-w-4xl mx-auto space-y-12">
                    <div className="text-center space-y-4">
                        <h2 className="text-3xl font-bold text-foreground">Quick Support Solutions</h2>
                        <p className="text-muted-foreground">Find fast answers to common high-priority inquiries.</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        {[
                            { q: 'How do I activate my new World Elite Debit card?', a: 'Log in to your Online ID, go to Cards, and click "Activate Instance".' },
                            { q: 'Is 2FA mandatory for all accounts?', a: 'Yes, for your security, Fortis requires 2FA for all administrative actions.' },
                            { q: 'What are the international transfer hours?', a: 'The Fortis Global Network processes transfers 24/7/365.' },
                            { q: 'How do I reach my dedicated Advisor?', a: 'Elite clients can find their advisor contact in the Private Portal settings.' },
                        ].map((faq, i) => (
                            <div key={i} className="p-6 rounded-2xl border border-border hover:border-primary/30 transition-all bg-card">
                                <h4 className="font-bold flex items-center gap-2 mb-2 italic">
                                    <MessageSquare className="w-4 h-4 text-primary" />
                                    {faq.q}
                                </h4>
                                <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                    <div className="text-center pt-8">
                        <Button variant="link" className="text-primary font-bold text-lg">Explore full Help Documentation →</Button>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-12 bg-primary text-white text-center">
                <div className="container">
                    <p className="text-sm font-bold uppercase tracking-[.4em] opacity-80 mb-4">Fortis Global Bank Security Center</p>
                    <h2 className="text-2xl font-bold">In case of emergency, report lost or stolen cards immediately at 1-888-FORTIS-SOS</h2>
                </div>
            </section>
        </PublicLayout>
    );
};

export default ContactPage;
