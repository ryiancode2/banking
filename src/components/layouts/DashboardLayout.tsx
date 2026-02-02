'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  CreditCard,
  ArrowLeftRight,
  FileText,
  HelpCircle,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Settings,
  Shield
} from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import { getNotifications, markNotificationReadAction } from '@/app/actions/notifications';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

const navItems = [
  { path: '/dashboard', label: 'Accounts', icon: Home },
  { path: '/dashboard/cards', label: 'Cards', icon: CreditCard },
  { path: '/dashboard/transfer', label: 'Transfer', icon: ArrowLeftRight },
  { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  { path: '/dashboard/help', label: 'Help & Support', icon: HelpCircle },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children, user }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
  }>>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  React.useEffect(() => {
    async function loadNotifications() {
      try {
        const notifs = await getNotifications();
        setNotifications(notifs);
        setUnreadCount(notifs.filter(n => !n.read).length);
      } catch (error) {
        console.error('Failed to load notifications:', error);
      }
    }
    loadNotifications();
  }, []);

  const handleLogout = async () => {
    await logoutAction();
  };

  const handleMarkRead = async (notifId: string) => {
    try {
      await markNotificationReadAction(notifId);
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to mark notification as read',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
      {/* Top Header Bar - Sticky for both */}
      <header className="header-gradient text-primary-foreground sticky top-0 z-50 shadow-md">
        <div className="container flex items-center justify-between py-2.5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-foreground rounded-sm flex items-center justify-center shadow-inner">
              <span className="text-primary font-bold text-lg">F</span>
            </div>
            <span className="font-bold text-base tracking-tight hidden sm:block">Fortis Global Bank</span>
            <span className="font-bold text-base tracking-tight sm:hidden">Fortis</span>
          </Link>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Notifications */}
            <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative text-primary-foreground hover:bg-white/10 rounded-full h-9 w-9">
                  <Bell className="w-4.5 h-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-yellow-400 text-black text-[10px] rounded-full flex items-center justify-center font-black animate-pulse border-2 border-[hsl(var(--boa-red))]">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 mt-1">
                <div className="px-3 py-2 border-b border-border bg-muted/30">
                  <h4 className="font-bold text-sm">Alerts & Notifications</h4>
                </div>
                <div className="max-h-[70vh] overflow-y-auto no-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="px-6 py-10 text-center text-muted-foreground">
                      <Bell className="w-10 h-10 mx-auto mb-3 opacity-20" />
                      <p className="text-sm">No new notifications</p>
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <DropdownMenuItem
                        key={notif.id}
                        className="flex flex-col items-start gap-1 p-3 cursor-pointer border-b border-border last:border-0"
                        onClick={() => handleMarkRead(notif.id)}
                      >
                        <div className="flex items-center gap-2 w-full">
                          <span className={`font-semibold text-sm ${!notif.read ? 'text-foreground' : 'text-muted-foreground'}`}>{notif.title}</span>
                          {!notif.read && (
                            <div className="w-2 h-2 rounded-full bg-primary" />
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground line-clamp-2">{notif.message}</span>
                        <span className="text-[10px] text-muted-foreground/60 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</span>
                      </DropdownMenuItem>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-primary-foreground hover:bg-white/10 gap-2 rounded-full pl-1.5 pr-3 h-9">
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-medium hidden xs:block">{user.firstName}</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 mt-1">
                <div className="p-3 bg-muted/30 border-b border-border mb-1">
                  <p className="text-sm font-bold">{user.firstName} {user.lastName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings" className="cursor-pointer">
                    <Settings className="w-4 h-4 mr-2" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Shield className="w-4 h-4 mr-2" />
                  Security Center
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive font-medium cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Desktop Navigation Bar - Sticky below main header */}
      <nav className="hidden md:block bg-card border-b border-border shadow-sm sticky top-[53px] z-40 transition-all">
        <div className="container px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {navItems.filter(item => item.path !== '/dashboard/help').map(item => {
                const isActive = pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all relative ${isActive
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {isActive && (
                      <div className="absolute bottom-[-2px] left-0 right-0 h-[2px] bg-primary animate-in fade-in slide-in-from-bottom-1 duration-300" />
                    )}
                  </Link>
                );
              })}
            </div>
            {/* Help & Support aligned to the right */}
            {(() => {
              const helpItem = navItems.find(item => item.path === '/dashboard/help');
              if (!helpItem) return null;
              const isActive = pathname === helpItem.path;
              const Icon = helpItem.icon;
              return (
                <Link
                  href={helpItem.path}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all relative ${isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {helpItem.label}
                  {isActive && (
                    <div className="absolute bottom-[-2px] left-0 right-0 h-[2px] bg-primary animate-in fade-in slide-in-from-bottom-1 duration-300" />
                  )}
                </Link>
              );
            })()}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-xl border-t border-border shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-around h-16">
          {navItems.map(item => {
            const isActive = pathname === item.path;
            const Icon = item.icon;
            // Shorten labels for mobile bottom nav
            const label = item.label === 'Help & Support' ? 'Help' : item.label === 'Accounts' ? 'Home' : item.label;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-all ${isActive
                  ? 'text-primary'
                  : 'text-muted-foreground active:scale-95'
                  }`}
              >
                <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-primary/10' : ''}`}>
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[2px]'}`} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-tighter tabular-nums">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 py-4 md:py-8">
        <div className="container px-4 md:px-6">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-6 mb-[74px] md:mb-0">
        <div className="container px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] md:text-xs text-muted-foreground">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-success" />
              <span className="font-bold">Secure Session</span>
            </div>
            <span>FDIC Insured</span>
            <span>Equal Housing Lender</span>
          </div>
          <div className="text-center md:text-right">
            © 2024 Fortis Global Bank Corporation. Member FDIC. <br className="md:hidden" />
            All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;
