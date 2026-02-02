import React from 'react';
import { DebitCard } from '@/types/banking';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Wifi, Lock, Eye } from 'lucide-react';

interface DebitCardDisplayProps {
  card: DebitCard;
  onToggleLock?: () => void;
}

const DebitCardDisplay: React.FC<DebitCardDisplayProps> = ({ card, onToggleLock }) => {
  const isLocked = card.status === 'locked';

  const formatCardNumber = (num: string) => {
    return `•••• •••• •••• ${num.slice(-4)}`;
  };

  return (
    <div className="space-y-3">
      {/* Card Visual */}
      <div className={`card-gradient rounded-lg p-5 text-white relative overflow-hidden ${isLocked ? 'opacity-60' : ''}`}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/20 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/20 translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-sm font-semibold">Fortis Global Bank</span>
              {card.cardType && (
                <span className="ml-2 text-xs opacity-80 uppercase">{card.cardType}</span>
              )}
            </div>
            <Wifi className="w-5 h-5 rotate-90" />
          </div>

          <div className="mb-6">
            <p className="text-lg tracking-widest font-mono">
              {formatCardNumber(card.cardNumber)}
            </p>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs opacity-80 mb-1">Expires</p>
              <p className="text-sm font-medium">
                {(() => {
                  // Parse expiry date (format: MM/YY)
                  if (card.expiryDate && card.expiryDate.includes('/')) {
                    const [month, year] = card.expiryDate.split('/');
                    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                    const monthName = monthNames[parseInt(month) - 1] || month;
                    return `${monthName} ${year}`;
                  }
                  return card.expiryDate || 'N/A';
                })()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isLocked && <Lock className="w-4 h-4" />}
              <span className="text-sm font-semibold">{card.status === 'locked' ? 'LOCKED' : 'ACTIVE'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Controls */}
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Lock className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Card Lock</p>
                <p className="text-xs text-muted-foreground">
                  {isLocked ? 'Temporarily disable your card' : 'Enable card lock protection'}
                </p>
              </div>
            </div>
            <Switch
              checked={isLocked}
              onCheckedChange={onToggleLock}
              disabled={!onToggleLock}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DebitCardDisplay;
