'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CreditCard, CheckCircle, XCircle, Info, DollarSign } from 'lucide-react';
import { getAllCardTypes, updateCardTypeAvailability } from '@/app/actions/card-types';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface AdminCardTypesProps {
    user: {
        id: string;
        firstName: string;
        lastName: string;
        role: string;
    };
}

interface CardTypeAvailability {
    id: string;
    cardType: string;
    available: boolean;
    minimumBalance: number;
    createdAt: Date;
    updatedAt: Date;
}

const AdminCardTypes: React.FC<AdminCardTypesProps> = ({ user }) => {
    const router = useRouter();
    const [cardTypes, setCardTypes] = useState<CardTypeAvailability[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [editingBalance, setEditingBalance] = useState<string | null>(null);
    const [balanceValues, setBalanceValues] = useState<Record<string, number>>({});

    useEffect(() => {
        loadCardTypes();
    }, []);

    const loadCardTypes = async () => {
        try {
            setLoading(true);
            const data = await getAllCardTypes();
            const types = data as CardTypeAvailability[];
            setCardTypes(types);
            // Initialize balance values
            const initialBalances: Record<string, number> = {};
            types.forEach((type) => {
                initialBalances[type.cardType] = Number(type.minimumBalance || 0);
            });
            setBalanceValues(initialBalances);
        } catch (error) {
            console.error('Failed to load card types:', error);
            toast({
                title: 'Error',
                description: 'Failed to load card types',
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleToggleAvailability = async (cardType: string, currentAvailable: boolean) => {
        try {
            setUpdating(cardType);
            const minimumBalance = balanceValues[cardType] || 0;
            await updateCardTypeAvailability(cardType as any, !currentAvailable, minimumBalance);
            toast({
                title: 'Success',
                description: `${cardType.charAt(0).toUpperCase() + cardType.slice(1)} card type availability updated`,
            });
            router.refresh();
            await loadCardTypes();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update card type availability',
                variant: 'destructive',
            });
        } finally {
            setUpdating(null);
        }
    };

    const handleSaveMinimumBalance = async (cardType: string) => {
        try {
            setUpdating(cardType);
            const minimumBalance = balanceValues[cardType] || 0;
            const cardTypeData = cardTypes.find(ct => ct.cardType === cardType);
            if (!cardTypeData) return;

            await updateCardTypeAvailability(
                cardType as any,
                cardTypeData.available,
                minimumBalance
            );
            toast({
                title: 'Success',
                description: `Minimum balance updated for ${cardType.charAt(0).toUpperCase() + cardType.slice(1)}`,
            });
            setEditingBalance(null);
            router.refresh();
            await loadCardTypes();
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Failed to update minimum balance',
                variant: 'destructive',
            });
        } finally {
            setUpdating(null);
        }
    };

    const cardTypeLabels: Record<string, string> = {
        visa: 'Visa',
        mastercard: 'Mastercard',
        amex: 'American Express',
        discover: 'Discover',
    };

    const cardTypeColors: Record<string, string> = {
        visa: '#1A1F71',
        mastercard: '#EB001B',
        amex: '#006FCF',
        discover: '#FF6000',
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Card Type Management</h1>
                <p className="text-sm text-muted-foreground mt-1">
                    Control which card types are available for client requests
                </p>
            </div>

            <Card className="border-border">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Available Card Types
                    </CardTitle>
                    <CardDescription>
                        Enable or disable card types for client requests. When disabled, clients cannot request that card type.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-12 text-muted-foreground">Loading card types...</div>
                    ) : cardTypes.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">No card types found</div>
                    ) : (
                        <div className="space-y-4">
                            {cardTypes.map((cardType) => (
                                <div
                                    key={cardType.id}
                                    className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors space-y-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div
                                                className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                                                style={{ backgroundColor: cardTypeColors[cardType.cardType] || '#666' }}
                                            >
                                                {cardType.cardType.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Label className="text-base font-semibold">
                                                        {cardTypeLabels[cardType.cardType] || cardType.cardType.charAt(0).toUpperCase() + cardType.cardType.slice(1)}
                                                    </Label>
                                                    {cardType.available ? (
                                                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-success/10 text-success rounded">
                                                            <CheckCircle className="w-3 h-3" />
                                                            Available
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-xs px-2 py-1 bg-destructive/10 text-destructive rounded">
                                                            <XCircle className="w-3 h-3" />
                                                            Unavailable
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    {cardType.available
                                                        ? `Clients can request this card type if they meet the minimum balance requirement`
                                                        : 'Clients cannot request this card type'}
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={cardType.available}
                                            onCheckedChange={() =>
                                                handleToggleAvailability(cardType.cardType, cardType.available)
                                            }
                                            disabled={updating === cardType.cardType}
                                        />
                                    </div>

                                    {cardType.available && (
                                        <div className="flex items-center gap-3 pt-3 border-t border-border">
                                            <div className="flex items-center gap-2 flex-1">
                                                <DollarSign className="w-4 h-4 text-muted-foreground" />
                                                <Label className="text-sm font-medium">Minimum Balance Required:</Label>
                                            </div>
                                            {editingBalance === cardType.cardType ? (
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        type="number"
                                                        value={balanceValues[cardType.cardType] || 0}
                                                        onChange={(e) => setBalanceValues({
                                                            ...balanceValues,
                                                            [cardType.cardType]: parseFloat(e.target.value) || 0
                                                        })}
                                                        className="w-32"
                                                        min={0}
                                                        step={100}
                                                        placeholder="0.00"
                                                    />
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleSaveMinimumBalance(cardType.cardType)}
                                                        disabled={updating === cardType.cardType}
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setEditingBalance(null);
                                                            setBalanceValues({
                                                                ...balanceValues,
                                                                [cardType.cardType]: Number(cardType.minimumBalance || 0)
                                                            });
                                                        }}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-foreground">
                                                        ${Number(cardType.minimumBalance || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </span>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setEditingBalance(cardType.cardType);
                                                            setBalanceValues({
                                                                ...balanceValues,
                                                                [cardType.cardType]: Number(cardType.minimumBalance || 0)
                                                            });
                                                        }}
                                                    >
                                                        Edit
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-border">
                        <div className="flex items-start gap-3">
                            <Info className="w-5 h-5 text-muted-foreground mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-foreground mb-1">Important Notes:</p>
                                <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                                    <li>When a card type is unavailable, clients will not see it in the card request form</li>
                                    <li>Clients can only see card types that are available AND where their total account balance meets the minimum requirement</li>
                                    <li>Minimum balance is checked against the sum of all client accounts</li>
                                    <li>Card types can be toggled on/off at any time</li>
                                    <li>Minimum balance requirements can be updated at any time</li>
                                    <li>Clients will be notified via email when their card request is approved or declined</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminCardTypes;

