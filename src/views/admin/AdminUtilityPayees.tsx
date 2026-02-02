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
import { Plus, Edit, Trash2, Building2, Wifi, ShoppingCart, Zap, Music, Film } from 'lucide-react';
import { getAllUtilityPayees, createUtilityPayee, updateUtilityPayee, deleteUtilityPayee } from '@/app/actions/utility-payees';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface UtilityPayee {
    id: string;
    name: string;
    category: string;
    country: string;
    accountNumber: string;
    description?: string | null;
    active: boolean;
    icon?: string | null;
}

const categoryIcons: Record<string, any> = {
    streaming: Film,
    utilities: Zap,
    shopping: ShoppingCart,
    subscription: Music,
    internet: Wifi,
    default: Building2,
};

const AdminUtilityPayees: React.FC = () => {
    const router = useRouter();
    const [payees, setPayees] = useState<UtilityPayee[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingPayee, setEditingPayee] = useState<UtilityPayee | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        country: 'US',
        accountNumber: '',
        description: '',
        icon: '',
        active: true,
    });

    useEffect(() => {
        loadPayees();
    }, []);

    const loadPayees = async () => {
        try {
            setLoading(true);
            const data = await getAllUtilityPayees();
            setPayees(data as UtilityPayee[]);
        } catch (error) {
            console.error('Failed to load utility payees:', error);
            toast({
                title: 'Error',
                description: 'Failed to load utility payees',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            if (editingPayee) {
                await updateUtilityPayee(editingPayee.id, formData);
                toast({
                    title: 'Success',
                    description: 'Utility payee updated successfully',
                });
            } else {
                await createUtilityPayee(formData);
                toast({
                    title: 'Success',
                    description: 'Utility payee created successfully',
                });
            }
            setShowModal(false);
            setEditingPayee(null);
            resetForm();
            router.refresh();
            await loadPayees();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to save utility payee',
                variant: 'destructive',
            });
        }
    };

    const handleEdit = (payee: UtilityPayee) => {
        setEditingPayee(payee);
        setFormData({
            name: payee.name,
            category: payee.category,
            country: payee.country,
            accountNumber: payee.accountNumber,
            description: payee.description || '',
            icon: payee.icon || '',
            active: payee.active,
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this utility payee?')) return;

        try {
            await deleteUtilityPayee(id);
            toast({
                title: 'Success',
                description: 'Utility payee deleted successfully',
            });
            router.refresh();
            await loadPayees();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to delete utility payee',
                variant: 'destructive',
            });
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            category: '',
            country: 'US',
            accountNumber: '',
            description: '',
            icon: '',
            active: true,
        });
    };

    const categories = ['streaming', 'utilities', 'shopping', 'subscription', 'internet', 'other'];
    const countries = ['US', 'UK', 'CA', 'AU'];

    if (loading) {
        return <div className="text-center py-12 text-muted-foreground">Loading utility payees...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Utility Payees Management</h1>
                    <p className="text-sm text-muted-foreground mt-1">
                        Manage utility services and payees that clients can transact with
                    </p>
                </div>
                <Button onClick={() => {
                    setEditingPayee(null);
                    resetForm();
                    setShowModal(true);
                }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Utility Payee
                </Button>
            </div>

            <Card className="border-border">
                <CardHeader>
                    <CardTitle>Utility Payees</CardTitle>
                    <CardDescription>
                        Companies and services that clients can pay bills to
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {payees.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>No utility payees found</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {payees.map((payee) => {
                                const Icon = categoryIcons[payee.category] || categoryIcons.default;
                                return (
                                    <div
                                        key={payee.id}
                                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors gap-4"
                                    >
                                        <div className="flex items-start sm:items-center gap-4 flex-1 w-full text-left">
                                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                                <Icon className="w-6 h-6 text-primary" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold text-foreground truncate">{payee.name}</h3>
                                                    <span className="text-[10px] px-2 py-0.5 bg-muted rounded capitalize font-medium">{payee.category}</span>
                                                    <span className="text-[10px] px-2 py-0.5 bg-muted rounded font-medium">{payee.country}</span>
                                                    {!payee.active && (
                                                        <span className="text-[10px] px-2 py-0.5 bg-destructive/10 text-destructive rounded font-medium">Inactive</span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1 font-mono">
                                                    ID: {payee.accountNumber}
                                                </p>
                                                {payee.description && (
                                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{payee.description}</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEdit(payee)}
                                                className="flex-1 sm:flex-none"
                                            >
                                                <Edit className="w-4 h-4 mr-2 sm:mr-0" />
                                                <span className="sm:hidden">Edit</span>
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleDelete(payee.id)}
                                                className="flex-1 sm:flex-none"
                                            >
                                                <Trash2 className="w-4 h-4 mr-2 sm:mr-0" />
                                                <span className="sm:hidden">Delete</span>
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create/Edit Modal */}
            <Dialog open={showModal} onOpenChange={(open) => {
                setShowModal(open);
                if (!open) {
                    setEditingPayee(null);
                    resetForm();
                }
            }}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingPayee ? 'Edit Utility Payee' : 'Add Utility Payee'}</DialogTitle>
                        <DialogDescription>
                            {editingPayee ? 'Update utility payee information' : 'Create a new utility payee for clients to transact with'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Netflix, Amazon, etc."
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="category">Category *</Label>
                                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                                    <SelectTrigger id="category">
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                <span className="capitalize">{cat}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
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
                            <div className="space-y-2">
                                <Label htmlFor="accountNumber">Account Number/Format *</Label>
                                <Input
                                    id="accountNumber"
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                    placeholder="e.g., Email or Account ID"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Optional description"
                                rows={3}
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
                            setEditingPayee(null);
                            resetForm();
                        }}>
                            Cancel
                        </Button>
                        <Button onClick={handleSubmit} disabled={!formData.name || !formData.category || !formData.accountNumber}>
                            {editingPayee ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminUtilityPayees;

