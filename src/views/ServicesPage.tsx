import React from 'react';
import PublicLayout from '@/components/layouts/PublicLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  Home,
  Car,
  Globe,
  DollarSign,
  Building2,
  ArrowRight,
  Shield,
  Clock,
  Users
} from 'lucide-react';
import Link from 'next/link';

const services = [
  {
    category: 'Savings',
    icon: TrendingUp,
    color: 'text-success',
    bgColor: 'bg-success/10',
    items: [
      {
        name: 'High-Yield Savings',
        description: 'Earn competitive APY rates with our premium savings accounts',
        rate: '4.35% APY'
      },
      {
        name: 'Money Market',
        description: 'Higher yields with check-writing privileges',
        rate: '4.50% APY'
      },
      {
        name: 'Certificate of Deposit',
        description: 'Lock in guaranteed rates for 3-60 months',
        rate: 'Up to 5.00% APY'
      }
    ]
  },
  {
    category: 'Lending',
    icon: Home,
    color: 'text-secondary',
    bgColor: 'bg-secondary/10',
    items: [
      {
        name: 'Mortgage Loans',
        description: 'Fixed and adjustable rate options for home purchases',
        rate: 'From 6.25% APR'
      },
      {
        name: 'Auto Loans',
        description: 'Competitive rates for new and used vehicles',
        rate: 'From 5.99% APR'
      },
      {
        name: 'Personal Loans',
        description: 'Flexible financing for major purchases',
        rate: 'From 7.99% APR'
      }
    ]
  },
  {
    category: 'Operations',
    icon: Globe,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
    items: [
      {
        name: 'Wire Transfers',
        description: 'Send money domestically and internationally',
        rate: 'Same-day processing'
      },
      {
        name: 'Foreign Exchange',
        description: 'Competitive rates for currency exchange',
        rate: '100+ currencies'
      },
      {
        name: 'Trade Finance',
        description: 'Letters of credit and documentary collections',
        rate: 'Global reach'
      }
    ]
  }
];

const ServicesPage: React.FC = () => {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-foreground to-foreground/90 text-primary-foreground py-16">
        <div className="container">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Financial Services for Every Goal
            </h1>
            <p className="text-lg text-primary-foreground/80">
              From everyday banking to complex international transactions, we provide the tools and expertise you need to succeed.
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.category} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className={`w-12 h-12 rounded ${service.bgColor} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${service.color}`} />
                    </div>
                    <h2 className="text-xl font-bold text-foreground">{service.category}</h2>
                  </div>

                  <div className="space-y-4">
                    {service.items.map((item) => (
                      <Card key={item.name} className="border-border hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground mb-1">{item.name}</h3>
                              <p className="text-sm text-muted-foreground mb-2">{item.description}</p>
                              <span className="text-xs font-medium text-secondary">{item.rate}</span>
                            </div>
                            <Button variant="ghost" size="sm" className="shrink-0">
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-card border-t border-border">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-2">Why Choose Fortis Global Bank</h2>
            <p className="text-muted-foreground">Trusted by millions worldwide</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                <Shield className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Secure Banking</h3>
              <p className="text-sm text-muted-foreground">Industry-leading security measures protect your assets</p>
            </div>

            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">24/7 Access</h3>
              <p className="text-sm text-muted-foreground">Bank anytime, anywhere with our digital platforms</p>
            </div>

            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                <Users className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Expert Support</h3>
              <p className="text-sm text-muted-foreground">Dedicated advisors to help you reach your goals</p>
            </div>

            <div className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                <Building2 className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Global Reach</h3>
              <p className="text-sm text-muted-foreground">Operations in 35+ countries worldwide</p>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-20 bg-background overflow-hidden">
        <div className="container">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="flex-1 space-y-6">
              <h2 className="text-3xl font-bold text-foreground">Client Success Stories</h2>
              <div className="space-y-6">
                <blockquote className="border-l-4 border-primary pl-6 py-2 italic text-lg text-muted-foreground">
                  &quot;Switching our commercial accounts to Fortis Global Bank was the best strategic decision we made this year. Their global trade finance expertise is unmatched.&quot;
                  <footer className="mt-4 not-italic font-bold text-foreground">— Marcus Thorne, CEO of Thorne Logistics</footer>
                </blockquote>
                <blockquote className="border-l-4 border-primary pl-6 py-2 italic text-lg text-muted-foreground">
                  &quot;The precision of their mortgage underwriting allowed us to secure our family home in record time. Professionalism at its finest.&quot;
                  <footer className="mt-4 not-italic font-bold text-foreground">— Sarah Jenkins, Private Wealth Client</footer>
                </blockquote>
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="absolute inset-0 bg-primary/10 rounded-3xl blur-2xl" />
              <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1976&auto=format&fit=crop" alt="Client" className="relative rounded-3xl shadow-xl grayscale hover:grayscale-0 transition-all duration-500" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-secondary text-secondary-foreground">
        <div className="container text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-secondary-foreground/80 mb-6 max-w-md mx-auto">
            Open an account today and experience the Fortis Global Bank difference.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/login">
              <Button variant="outline" className="bg-transparent border-secondary-foreground text-secondary-foreground hover:bg-secondary-foreground hover:text-secondary">
                Sign In
              </Button>
            </Link>
            <Button className="bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90">
              Open Account
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default ServicesPage;
