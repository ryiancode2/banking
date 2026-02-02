'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Users,
  ArrowLeftRight,
  User,
  Settings,
  LogOut,
  LayoutDashboard,
  Shield,
  CreditCard,
  PiggyBankIcon,
  CompassIcon
} from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const adminNavItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/card-requests', label: 'Card Requests', icon: CreditCard },
  { path: '/admin/card-types', label: 'Card Types', icon: CreditCard },
  { path: '/admin/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { path: '/admin/support', label: 'Support', icon: Settings },
  { path: '/admin/utility-payees', label: 'Utility Payees', icon: CompassIcon },
  { path: '/admin/verified-banks', label: 'Verified Banks', icon: PiggyBankIcon },
  { path: '/admin/profile', label: 'Admin Profile', icon: User },
];

interface AdminLayoutProps {
  children: React.ReactNode;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
  };
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, user }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const handleLogout = async () => {
    await logoutAction();
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="h-screen flex bg-background overflow-hidden relative">
      {/* Mobile Toggle Button */}
      <div className="md:hidden fixed top-3 left-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          className="bg-foreground text-primary-foreground hover:bg-foreground/90 h-9 w-9 p-0"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <LogOut className="w-5 h-5 rotate-180" /> : <LayoutDashboard className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-64 bg-card text-card-foreground flex flex-col fixed left-0 top-0 bottom-0 z-50 transition-transform duration-300 md:translate-x-0 border-r border-border
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-bold text-sm">Admin Portal</span>
              <span className="text-2xs opacity-70">Back Office</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="md:hidden text-muted-foreground h-8 w-8 p-0" onClick={() => setIsSidebarOpen(false)}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto no-scrollbar">
          <ul className="space-y-1">
            {adminNavItems.map(item => {
              const isActive = pathname === item.path;
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${isActive
                      ? 'bg-primary text-primary-foreground font-bold shadow-md shadow-primary/20'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 border-t border-border">
          <div className="flex items-center justify-between mb-3 px-3">
            <Link href="/admin/profile" className="flex items-center gap-3 overflow-hidden hover:bg-muted p-1 rounded transition-colors group">
              <div className="overflow-hidden">
                <div className="text-sm font-medium truncate group-hover:text-primary">{user.firstName} {user.lastName}</div>
                <div className="text-2xs text-muted-foreground uppercase tracking-tighter">Administrator</div>
              </div>
            </Link>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-64 overflow-hidden w-full">
        <header className="bg-card border-b border-border pl-14 md:pl-6 pr-6 py-4 flex-shrink-0 flex items-center justify-between shadow-sm">
          <h1 className="text-lg font-bold text-foreground truncate">
            {adminNavItems.find(item => item.path === pathname)?.label || 'Admin Portal'}
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex text-[10px] h-5 px-1.5 border-primary/20 text-primary uppercase font-bold">Secure</Badge>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-y-auto no-scrollbar bg-background/50">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        <footer className="bg-card border-t border-border px-6 py-3 text-[10px] text-muted-foreground flex-shrink-0 flex items-center justify-between">
          <span className="hidden sm:inline">© 2024 Fortis Global Bank Corporation. Internal Use Only.</span>
          <span className="sm:hidden">© 2024 Fortis Admin</span>
          <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Encrypted Session</span>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
