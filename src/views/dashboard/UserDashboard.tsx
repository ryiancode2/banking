import React from 'react';
import AccountCard from '@/components/banking/AccountCard';
import TransactionTable from '@/components/banking/TransactionTable';
import DebitCardDisplay from '@/components/banking/DebitCardDisplay';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, TrendingUp, ArrowUpRight, ArrowDownRight, CreditCard, ArrowLeftRight, Settings } from 'lucide-react';
import { getTransactionsByUserId, getUserTransactionStats } from '@/app/actions/transactions';

import { User, Account, DebitCard } from '@/types/banking';

interface UserDashboardProps {
  user: User;
}

const UserDashboard: React.FC<UserDashboardProps> = async ({ user }) => {
  const [transactions, stats] = await Promise.all([
    getTransactionsByUserId(user.id),
    getUserTransactionStats(user.id)
  ]);
  const recentTransactions = transactions.slice(0, 5);

  // Calculate totals
  const totalBalance = user.accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
  const totalAvailable = user.accounts.reduce((sum, acc) => sum + Number(acc.availableBalance), 0);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user.firstName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s your account overview for today
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-4 md:overflow-visible md:mx-0 md:px-0 md:pb-0">
        <div className="flex md:grid md:grid-cols-3 gap-4 w-max md:w-full">
          <Card className="border-border w-[280px] md:w-auto shrink-0 transition-all hover:shadow-md">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Total Balance</p>
                  <p className="text-2xl font-bold text-foreground">${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="w-10 h-10 rounded bg-accent flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-secondary" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Available: ${totalAvailable.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card className="border-border w-[280px] md:w-auto shrink-0 transition-all hover:shadow-md">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Money In (30d)</p>
                  <p className="text-2xl font-bold text-success">${stats.totalCredits.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="w-10 h-10 rounded bg-success/10 flex items-center justify-center">
                  <ArrowDownRight className="w-5 h-5 text-success" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {transactions.filter(t => t.type === 'credit').length} deposits
              </p>
            </CardContent>
          </Card>

          <Card className="border-border w-[280px] md:w-auto shrink-0 transition-all hover:shadow-md">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">Money Out (30d)</p>
                  <p className="text-2xl font-bold text-foreground">${stats.totalDebits.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                </div>
                <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {transactions.filter(t => {
                  const internalTransferPattern = /transfer (to|from)/i;
                  const isInternal = t.type === 'transfer' ||
                    (t.type === 'debit' && internalTransferPattern.test(t.description || ''));
                  return t.type !== 'credit' && !isInternal;
                }).length} transactions
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Accounts Section */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Your Accounts</h2>
          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-2 md:overflow-visible md:mx-0 md:px-0 md:pb-0">
            <div className="flex md:block gap-3 w-max md:w-full">
              {user.accounts.map(account => (
                <div key={account.id} className="w-[300px] md:w-auto shrink-0 md:mb-3">
                  <AccountCard account={account} />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
              <button className="text-sm font-medium text-secondary hover:underline transition-all">
                View All
              </button>
            </div>
            <TransactionTable transactions={recentTransactions.map(t => ({
              ...t,
              amount: Number(t.amount),
              date: t.date.toISOString(),
              createdAt: t.createdAt.toISOString(),
              merchantName: t.merchantName || undefined,
              merchantAddress: t.merchantAddress || undefined,
              recipientName: t.recipientName || undefined,
              recipientBank: t.recipientBank || undefined,
              swiftCode: t.swiftCode || undefined,
              iban: t.iban || undefined,
            }))} compact />
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4">
          {/* Debit Card */}
          <h2 className="text-lg font-semibold text-foreground">Your Cards</h2>
          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 md:overflow-visible md:mx-0 md:px-0">
            <div className="flex md:block gap-4 w-max md:w-full pb-2 md:pb-0">
              {user.cards.length > 0 ? (
                user.cards.map(card => (
                  <div key={card.id} className="w-[300px] md:w-auto shrink-0 md:shrink-1 md:mb-4">
                    <DebitCardDisplay card={card} />
                  </div>
                ))
              ) : (
                <Card className="border-border w-[300px] md:w-full shrink-0">
                  <CardContent className="py-8 text-center">
                    <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No cards linked</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <Card className="border-border mt-4 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="p-4 pt-0">
                <div className="flex flex-col gap-2 w-full">
                  <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium bg-secondary/5 text-secondary hover:bg-secondary/10 rounded-lg transition-all border border-secondary/10 w-full text-left">
                    <CreditCard className="w-4 h-4" />
                    Pay Bills
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium bg-secondary/5 text-secondary hover:bg-secondary/10 rounded-lg transition-all border border-secondary/10 w-full text-left">
                    <ArrowLeftRight className="w-4 h-4" />
                    Transfer Money
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium bg-secondary/5 text-secondary hover:bg-secondary/10 rounded-lg transition-all border border-secondary/10 w-full text-left">
                    <TrendingUp className="w-4 h-4" />
                    Mobile Deposit
                  </button>
                  <button className="flex items-center gap-3 px-4 py-3 text-sm font-medium bg-secondary/5 text-secondary hover:bg-secondary/10 rounded-lg transition-all border border-secondary/10 w-full text-left">
                    <Settings className="w-4 h-4" />
                    Order Checks
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
