"use client";
import React, { useState } from 'react';
import { Transaction } from '@/types/banking';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Printer, X, ArrowUpRight, ArrowDownRight, Globe } from 'lucide-react';

interface TransactionTableProps {
  transactions: Transaction[];
  compact?: boolean;
}

const TransactionTable: React.FC<TransactionTableProps> = ({ transactions, compact = false }) => {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const formatAmount = (transaction: Transaction) => {
    const amount = transaction.amount.toLocaleString('en-US', { minimumFractionDigits: 2 });
    if (transaction.type === 'credit') {
      return `+$${amount}`;
    }
    return `-$${amount}`;
  };

  const getAmountClass = (transaction: Transaction) => {
    if (transaction.status === 'pending') return 'amount-pending';
    if (transaction.type === 'credit') return 'amount-credit';
    return 'amount-debit';
  };

  const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'credit':
        return <ArrowDownRight className="w-3 h-3 text-success" />;
      case 'wire':
        return <Globe className="w-3 h-3 text-secondary" />;
      default:
        return <ArrowUpRight className="w-3 h-3 text-muted-foreground" />;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Card className="border-border overflow-hidden">
        <CardContent className="p-0">
          {/* Mobile List View */}
          <div className="block md:hidden">
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No transactions found
              </div>
            ) : (
              <div className="divide-y divide-border">
                {transactions.map(transaction => (
                  <div
                    key={transaction.id}
                    className="p-4 hover:bg-muted/30 cursor-pointer active:bg-muted transition-colors flex items-center justify-between gap-3"
                    onClick={() => setSelectedTransaction(transaction)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${transaction.type === 'credit' ? 'bg-success/10' :
                        transaction.type === 'wire' ? 'bg-secondary/10' : 'bg-muted'
                        }`}>
                        {getTypeIcon(transaction.type)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate max-w-[150px] xs:max-w-[180px] sm:max-w-none">
                          {transaction.description}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {new Date(transaction.date).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                          <span className={`inline-flex items-center px-1.5 py-0 rounded-[4px] text-[8px] font-bold uppercase tracking-wider ${transaction.status === 'completed'
                            ? 'bg-success/10 text-success'
                            : transaction.status === 'pending'
                              ? 'bg-warning/10 text-warning'
                              : 'bg-destructive/10 text-destructive'
                            }`}>
                            {transaction.status}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`text-sm font-bold ${getAmountClass(transaction)}`}>
                        {formatAmount(transaction)}
                      </p>
                      <p className="text-[10px] text-muted-foreground capitalize">
                        {transaction.type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto no-scrollbar">
            <table className="w-full banking-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  transactions.map(transaction => (
                    <tr
                      key={transaction.id}
                      className="hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => setSelectedTransaction(transaction)}
                    >
                      <td className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(transaction.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td>
                        <div className="max-w-xs truncate text-sm text-foreground">
                          {transaction.description}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          {getTypeIcon(transaction.type)}
                          <span className="text-xs capitalize text-muted-foreground">
                            {transaction.type}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium ${transaction.status === 'completed'
                          ? 'bg-success/10 text-success'
                          : transaction.status === 'pending'
                            ? 'bg-warning/10 text-warning'
                            : 'bg-destructive/10 text-destructive'
                          }`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className={`text-right whitespace-nowrap ${getAmountClass(transaction)}`}>
                        {formatAmount(transaction)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Details Modal */}
      <Dialog open={!!selectedTransaction} onOpenChange={() => setSelectedTransaction(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              Transaction Details
            </DialogTitle>
          </DialogHeader>

          {selectedTransaction && (
            <div className="space-y-4">
              <div className="text-center py-4 border-b border-border">
                <p className={`text-3xl font-bold ${getAmountClass(selectedTransaction)}`}>
                  {formatAmount(selectedTransaction)}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedTransaction.description}
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs">{selectedTransaction.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Reference</span>
                  <span className="font-mono text-xs">{selectedTransaction.referenceId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span>{new Date(selectedTransaction.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type</span>
                  <span className="capitalize">{selectedTransaction.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className={`capitalize ${selectedTransaction.status === 'completed' ? 'text-success' :
                    selectedTransaction.status === 'pending' ? 'text-warning' : 'text-destructive'
                    }`}>
                    {selectedTransaction.status}
                  </span>
                </div>

                {selectedTransaction.merchantName && (
                  <>
                    <div className="border-t border-border pt-3">
                      <p className="text-muted-foreground mb-1">Merchant</p>
                      <p className="font-medium">{selectedTransaction.merchantName}</p>
                      {selectedTransaction.merchantAddress && (
                        <p className="text-xs text-muted-foreground">{selectedTransaction.merchantAddress}</p>
                      )}
                    </div>
                  </>
                )}

                {selectedTransaction.type === 'wire' && (
                  <div className="border-t border-border pt-3 space-y-2">
                    <p className="text-muted-foreground mb-1">Wire Details</p>
                    {selectedTransaction.recipientName && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-xs">Recipient</span>
                        <span className="text-sm">{selectedTransaction.recipientName}</span>
                      </div>
                    )}
                    {selectedTransaction.recipientBank && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-xs">Bank</span>
                        <span className="text-sm">{selectedTransaction.recipientBank}</span>
                      </div>
                    )}
                    {selectedTransaction.swiftCode && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-xs">SWIFT</span>
                        <span className="font-mono text-xs">{selectedTransaction.swiftCode}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <Button variant="outline" size="sm" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TransactionTable;
