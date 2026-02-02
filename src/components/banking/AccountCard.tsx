import React from 'react';
import { Account } from '@/types/banking';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Building2, PiggyBank, Landmark } from 'lucide-react';

interface AccountCardProps {
  account: Account;
}

const getAccountIcon = (type: Account['type']) => {
  switch (type) {
    case 'checking':
      return Building2;
    case 'savings':
      return PiggyBank;
    case 'money_market':
      return Landmark;
    default:
      return Building2;
  }
};

const AccountCard: React.FC<AccountCardProps> = ({ account }) => {
  const Icon = getAccountIcon(account.type);
  const maskedNumber = `...${account.accountNumber.slice(-4)}`;
  const availableBalance = typeof account.availableBalance === 'string' 
    ? parseFloat(account.availableBalance) 
    : account.availableBalance;

  return (
    <Card className="border-border hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded bg-accent flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-secondary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground text-sm">{account.name}</h3>
              <p className="text-xs text-muted-foreground">{maskedNumber}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Available Balance</p>
              <p className="text-xl font-bold text-foreground">
                ${availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountCard;
