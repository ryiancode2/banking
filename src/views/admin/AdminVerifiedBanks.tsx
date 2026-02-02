'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Building2, CheckCircle, XCircle } from 'lucide-react';
import { getAllVerifiedBanks, createVerifiedBank, updateVerifiedBank, deleteVerifiedBank } from '@/app/actions/verified-banks';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';

interface VerifiedBank {
    id: string;
    bankName: string;
    bankCode: string;
    country: string;
    accountNumber: string;
    accountName?: string | null;
    verified: boolean;
    active: boolean;
    notes?: string | null;
}

const AdminVerifiedBanks: React.FC = () => {
    const router = useRouter();
    const [banks, setBanks] = useState<VerifiedBank[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBank, setEditingBank] = useState<VerifiedBank | null>(null);
    const [formData, setFormData] = useState({
        bankName: '',
        bankCode: '',
        country: 'US',
        accountNumber: '',
        accountName: '',
        notes: '',
        verified: false,
        active: true,
    });

    useEffect(() => {
        loadBanks();
    }, []);

    const loadBanks = async () => {
        try {
            setLoading(true);
            const data = await getAllVerifiedBanks();
            setBanks(data as VerifiedBank[]);
        } catch (error) {
            console.error('Failed to load verified banks:', error);
            toast({
                title: 'Error',
                description: 'Failed to load verified banks',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            if (editingBank) {
                await updateVerifiedBank(editingBank.id, formData);
                toast({
                    title: 'Success',
                    description: 'Verified bank updated successfully',
                });
            } else {
                await createVerifiedBank(formData);
                toast({
                    title: 'Success',
                    description: 'Verified bank created successfully',
                });
            }
            setShowModal(false);
            setEditingBank(null);
            resetForm();
            router.refresh();
            await loadBanks();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to save verified bank',
                variant: 'destructive',
            });
        }
    };

    const handleEdit = (bank: VerifiedBank) => {
        setEditingBank(bank);
        setFormData({
            bankName: bank.bankName,
            bankCode: bank.bankCode,
            country: bank.country,
            accountNumber: bank.accountNumber,
            accountName: bank.accountName || '',
            notes: bank.notes || '',
            verified: bank.verified,
            active: bank.active,
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this verified bank?')) return;

        try {
            await deleteVerifiedBank(id);
            toast({
                title: 'Success',
                description: 'Verified bank deleted successfully',
            });
            router.refresh();
            await loadBanks();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to delete verified bank',
                variant: 'destructive',
            });
        }
    };

    const resetForm = () => {
        setFormData({
            bankName: '',
            bankCode: '',
            country: 'US',
            accountNumber: '',
            accountName: '',
            notes: '',
            verified: false,
            active: true,
        });
    };

    const countries = ['US', 'UK', 'CA', 'AU'];

    if (loading) {
        return <div className="text-center py-12 text-muted-foreground">Loading verified banks...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Verified Banks Management</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage verified bank accounts that clients can transfer to. Account numbers will be verified during transfer.
                    </p>
                </div>
                <Button onClick={() => {
                    setEditingBank(null);
                    resetForm();
                    setShowModal(true);
                }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Verified Bank
                </Button>
            </div>

            <Card className="border-border">
                <CardHeader>
                    <CardTitle>Verified Banks</CardTitle>
                    <CardDescription>
                        Banks and accounts that can be verified when clients make transfers
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {banks.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No verified banks found</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {banks.map((bank) => (
                                <div
                                    key={bank.id}
                                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors gap-4"
                                >
                                    <div className="flex items-start sm:items-center gap-4 flex-1 w-full text-left">
                                        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                            <Building2 className="w-6 h-6 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-foreground truncate">{bank.bankName}</h3>
                                                <span className="text-[10px] px-2 py-0.5 bg-muted rounded font-medium">{bank.country}</span>
                                                {bank.verified ? (
                                                    <Badge className="bg-success/20 text-success border-success/30 text-[10px] h-5 px-1.5 font-medium">
                                                        <CheckCircle className="w-2.5 h-2.5 mr-1" />
                                                        Verified
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-warning/20 text-warning border-warning/30 text-[10px] h-5 px-1.5 font-medium">
                                                        <XCircle className="w-2.5 h-2.5 mr-1" />
                                                        Unverified
                                                    </Badge>
                                                )}
                                                {!bank.active && (
                                                    <Badge variant="destructive" className="text-[10px] h-5 px-1.5 font-medium">Inactive</Badge>
                                                )}
                                            </div>
                                            <div className="mt-1 space-y-0.5">
                                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                    Code: <span className="font-mono text-foreground">{bank.bankCode}</span>
                                                </p>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    ACC: <span className="font-mono text-foreground">••••{bank.accountNumber.slice(-4)}</span>
                                                    {bank.accountName && ` (${bank.accountName})`}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEdit(bank)}
                                            className="flex-1 sm:flex-none"
                                        >
                                            <Edit className="w-4 h-4 mr-2 sm:mr-0" />
                                            <span className="sm:hidden">Edit</span>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(bank.id)}
                                            className="flex-1 sm:flex-none"
                                        >
                                            <Trash2 className="w-4 h-4 mr-2 sm:mr-0" />
                                            <span className="sm:hidden">Delete</span>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create/Edit Modal */}
            <Dialog open={showModal} onOpenChange={(open) => {
                setShowModal(open);
                if (!open) {
                    setEditingBank(null);
                    resetForm();
                }
            }}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingBank ? 'Edit Verified Bank' : 'Add Verified Bank'}</DialogTitle>
                        <DialogDescription>
                            {editingBank ? 'Update verified bank information' : 'Add a bank account that can be verified during transfers'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="bankName">Bank Name *</Label>
                                <Input
                                    id="bankName"
                                    value={formData.bankName}
                                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                    placeholder="Fortis Global Bank, etc."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="country">Country *</Label>
                                <Select value={formData.country} onValueChange={(value) => setFormData({ ...formData, country: value })}>
                                    <SelectTrigger id="country">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {countries.map((country) => (
                                            <SelectItem key={country} value={country}>
                                                {country}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="bankCode">Bank Code / Routing Number *</Label>
                                <Input
                                    id="bankCode"
                                    value={formData.bankCode}
                                    onChange={(e) => setFormData({ ...formData, bankCode: e.target.value })}
                                    placeholder="Routing number or sort code"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="accountNumber">Account Number *</Label>
                                <Input
                                    id="accountNumber"
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                    placeholder="Account number to verify"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="accountName">Account Name</Label>
                            <Input
                                id="accountName"
                                value={formData.accountName}
                                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                                placeholder="Optional account holder name"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="notes">Notes</Label>
                            <Textarea
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Optional notes"
                                rows={3}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="verified">Verified</Label>
                            <Switch
                                id="verified"
                                checked={formData.verified}
                                onCheckedChange={(checked) => setFormData({ ...formData, verified: checked })}
                            />
                        </div>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="active">Active</Label>
                            <Switch
                                id="active"
                                checked={formData.active}
                                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setShowModal(false);
                            setEditingBank(null);
                            resetForm();
                        }}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={!formData.bankName || !formData.bankCode || !formData.accountNumber}>
                            {editingBank ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminVerifiedBanks;

