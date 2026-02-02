import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Shield } from 'lucide-react';

const PublicHeader: React.FC = () => (
  <header className="header-gradient text-primary-foreground">
    <div className="container flex items-center justify-between py-3">
      <Link href="/" className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <div className="w-8 h-8 bg-primary-foreground rounded-sm flex items-center justify-center">
            <span className="text-primary font-bold text-lg">F</span>
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-sm tracking-tight">Fortis Global Bank</span>
            <span className="text-2xs opacity-80">International Banking</span>
          </div>
        </div>
      </Link>

      <nav className="hidden md:flex items-center gap-6 text-sm">
        <Link href="/investment" className="hover:underline underline-offset-4">Investment</Link>
        <Link href="/loan" className="hover:underline underline-offset-4">Credit Master</Link>
        <Link href="/morgages" className="hover:underline underline-offset-4">Securities</Link>


        <Link href="/services" className="hover:underline underline-offset-4">Services</Link>
        <Link href="/contact" className="hover:underline underline-offset-4">Contact Us</Link>
        <Link
          href="/login"
          className="bg-primary-foreground text-primary px-4 py-1.5 font-medium hover:bg-primary-foreground/90 transition-colors"
        >
          Sign In
        </Link>
      </nav>
    </div>
  </header>
);

const PublicFooter: React.FC = () => (
  <footer className="bg-foreground text-primary-foreground">
    <div className="container py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h4 className="font-semibold mb-3 text-sm">Personal Banking</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/70">
            <li><Link href="/banking" className="hover:text-primary-foreground">Checking Accounts</Link></li>
            <li><Link href="/banking" className="hover:text-primary-foreground">Savings Accounts</Link></li>
            <li><Link href="/banking" className="hover:text-primary-foreground">Credit Cards</Link></li>
            <li><Link href="/morgages" className="hover:text-primary-foreground">Home Loans</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Business Banking</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/70">
            <li><Link href="/business" className="hover:text-primary-foreground">Business Checking</Link></li>
            <li><Link href="/business" className="hover:text-primary-foreground">Merchant Services</Link></li>
            <li><Link href="/business" className="hover:text-primary-foreground">Commercial Lending</Link></li>
            <li><Link href="/business" className="hover:text-primary-foreground">Treasury Solutions</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">International</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/70">
            <li><Link href="/international" className="hover:text-primary-foreground">Wire Transfers</Link></li>
            <li><Link href="/international" className="hover:text-primary-foreground">Foreign Exchange</Link></li>
            <li><Link href="/international" className="hover:text-primary-foreground">Global Banking</Link></li>
            <li><Link href="/international" className="hover:text-primary-foreground">Trade Finance</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm">Contact</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/70">
            <li className="flex items-center gap-2">
              <Phone className="w-3 h-3" />
              1-800-432-1000
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-3 h-3" />
              support@fortis.global
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-3 h-3" />
              New York, London, Zurich
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-primary-foreground/20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-xs">
            <Shield className="w-4 h-4" />
            <span>FDIC Insured</span>
          </div>
          <div className="text-xs">Equal Housing Lender</div>
        </div>
        <div className="text-xs text-primary-foreground/60">
          © 2024 Fortis Global Bank Corporation. All rights reserved. Member FDIC.
        </div>
      </div>
    </div>
  </footer>
);

interface PublicLayoutProps {
  children: React.ReactNode;
}

const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  );
};

export default PublicLayout;
