'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeftRight, Search, Filter, Download } from 'lucide-react';
import { getAllTransactionsForAdmin } from '@/app/actions/transactions';

interface AdminTransactionsProps {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        role: string;
    };
}

interface Transaction {
    id: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    description: string;
    referenceId: string;
    date: Date;
    createdAt: Date;
    user: {
        firstName: string;
        lastName: string;
        email: string;
    };
    account: {
        accountNumber: string;
        name: string;
    };
}

const AdminTransactions: React.FC<AdminTransactionsProps> = ({ user }) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    useEffect(() => {
        loadTransactions();
    }, []);

    const loadTransactions = async () => {
        try {
            setLoading(true);
            const data = await getAllTransactionsForAdmin();
            // Convert Decimal to number and format properly
            const formattedData = data.map((t: {
                id: string;
                type: string;
                status: string;
                amount: { toString(): string } | number;
                currency: string;
                description: string;
                referenceId: string;
                date: Date | string;
                createdAt: Date | string;
                user: { firstName: string; lastName: string; email: string };
                account: { accountNumber: string; name: string };
            }) => ({
                ...t,
                amount: typeof t.amount === 'object' ? Number(t.amount.toString()) : t.amount,
                date: new Date(t.date),
                createdAt: new Date(t.createdAt),
            }));
            setTransactions(formattedData as Transaction[]);
        } catch (error) {
            console.error('Failed to load transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(t => {
        const matchesSearch = searchTerm === '' ||
            t.referenceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.user.lastName.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
        const matchesType = typeFilter === 'all' || t.type === typeFilter;

        const matchesDate = (!dateFrom || new Date(t.date) >= new Date(dateFrom)) &&
            (!dateTo || new Date(t.date) <= new Date(dateTo));

        return matchesSearch && matchesStatus && matchesType && matchesDate;
    });

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency || 'USD',
        }).format(amount);
    };

    const formatDate = (date: Date | string) => {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date(date));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-foreground">Transaction Management</h1>
                <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                </Button>
            </div>

            {/* Filters */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Filter className="w-5 h-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label>Search</Label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Reference ID, Name, Email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="failed">Failed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="credit">Credit</SelectItem>
                                    <SelectItem value="debit">Debit</SelectItem>
                                    <SelectItem value="transfer">Transfer</SelectItem>
                                    <SelectItem value="wire">Wire</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Date From</Label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Date To</Label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Transactions Table */}
            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <ArrowLeftRight className="w-5 h-5" />
                        Transactions ({filteredTransactions.length})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-12 text-muted-foreground">Loading transactions...</div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">No transactions found</div>
                    ) : (
                        <div className="overflow-x-auto no-scrollbar">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Reference ID</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead>Account</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Description</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredTransactions.map((transaction) => (
                                        <TableRow key={transaction.id}>
                                            <TableCell className="font-mono text-sm">
                                                {formatDate(transaction.date)}
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">
                                                {transaction.referenceId}
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {transaction.user.firstName} {transaction.user.lastName}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">
                                                        {transaction.user.email}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium text-sm">
                                                        {transaction.account.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground font-mono">
                                                        ...{transaction.account.accountNumber.slice(-4)}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="capitalize">{transaction.type}</span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`font-semibold ${transaction.type === 'credit'
                                                    ? 'text-success'
                                                    : 'text-foreground'
                                                    }`}>
                                                    {transaction.type === 'credit' ? '+' : '-'}
                                                    {formatCurrency(transaction.amount, transaction.currency)}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${transaction.status === 'completed'
                                                    ? 'bg-success/10 text-success'
                                                    : transaction.status === 'pending'
                                                        ? 'bg-warning/10 text-warning'
                                                        : 'bg-destructive/10 text-destructive'
                                                    }`}>
                                                    {transaction.status}
                                                </span>
                                            </TableCell>
                                            <TableCell className="max-w-xs truncate">
                                                {transaction.description}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminTransactions;

