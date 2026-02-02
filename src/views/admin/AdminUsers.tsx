'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/layouts/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, DollarSign, Receipt } from 'lucide-react';
import { getAllUsers, updateUserStatusAction, createUserAction, getAllUsersByAdmin, UserAccounts, getUserDetailsForAdmin } from '@/app/actions/user';
import { adjustBalanceAction } from '@/app/actions/balance';
import { deleteCardAction, deleteUserAccountAction } from '@/app/actions/admin';
import { createExpenseForClient } from '@/app/actions/admin-expenses';
import { getAllUtilityPayees } from '@/app/actions/utility-payees';
import { useRouter } from 'next/navigation';
import { Trash2, CreditCard as CreditCardIcon, Eye, Calendar } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'active' | 'suspended';
  accounts: Array<{
    id: string;
    accountNumber: string;
    balance: string;
  }>;
}

const AdminUsers: React.FC = () => {
  const router = useRouter();
  const [users, setUsers] = useState<UserAccounts[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<{ id: string; accountNumber: string } | null>(null);
  const [adjustAmount, setAdjustAmount] = useState('');
  const [isLoaded, setIsLoaded] = useState(false); // Track if useEffect ran
  const [adjustType, setAdjustType] = useState<'credit' | 'debit'>('credit');
  const [deleteUserDialog, setDeleteUserDialog] = useState<{ open: boolean; userId: string | null; userName: string }>({
    open: false,
    userId: null,
    userName: ''
  });
  const [deleteCardDialog, setDeleteCardDialog] = useState<{ open: boolean; cardId: string | null; cardNumber: string }>({
    open: false,
    cardId: null,
    cardNumber: '',
  });
  const [showClientDetails, setShowClientDetails] = useState(false);
  const [selectedClientDetails, setSelectedClientDetails] = useState<any>(null);
  const [loadingClientDetails, setLoadingClientDetails] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseFormData, setExpenseFormData] = useState({
    accountId: '',
    utilityPayeeId: '',
    amount: '',
    accountNumber: '',
    description: '',
  });
  const [utilityPayees, setUtilityPayees] = useState<Array<{ id: string; name: string; category: string }>>([]);
  const [expenseUser, setExpenseUser] = useState<User | null>(null);

  const [newUser, setNewUser] = useState({
    firstName: '', lastName: '', email: '',
    accountNumber: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
  });





  useEffect(() => {
    async function loadUsers() {
      try {
        console.log('this is all  the users')
        const allUsers = await getAllUsersByAdmin();

        const clients = allUsers.filter(u => u.role === 'client') as UserAccounts[];

        setUsers(clients);
        setIsLoaded(true)
      } catch (error) {
        console.error('Failed to load users:', error);
        toast({
          title: 'Error',
          description: 'Failed to load users',
          variant: 'destructive',
        });
      }
    }
    loadUsers();

    async function loadUtilityPayees() {
      try {
        const payees = await getAllUtilityPayees();
        setUtilityPayees(payees);
      } catch (error) {
        console.error('Failed to load utility payees:', error);
      }
    }
    loadUtilityPayees();
  }, []);

  const handleStatusChange = async (userId: string, newStatus: 'active' | 'suspended') => {
    try {
      await updateUserStatusAction(userId, newStatus);
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, status: newStatus } : u
      ));
      toast({ title: 'Status Updated', description: `User status changed to ${newStatus}` });
      router.refresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  const handleCreateUser = async () => {
    try {
      await createUserAction(newUser);
      // Reload all users to get proper UserAccounts format
      const allUsers = await getAllUsersByAdmin();
      const clients = allUsers.filter(u => u.role === 'client') as UserAccounts[];
      setUsers(clients);
      toast({ title: 'User Created', description: 'New client account has been created' });
      setShowCreateModal(false);
      setNewUser({
        firstName: '',
        lastName: '', email: '',
        accountNumber: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
      });
      router.refresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create user',
        variant: 'destructive',
      });
    }
  };

  const handleAdjustBalance = async () => {
    if (!selectedUser || !selectedAccount || !adjustAmount) return;
    try {
      await adjustBalanceAction(selectedUser.id, selectedAccount.id, parseFloat(adjustAmount), adjustType);
      toast({ title: 'Balance Adjusted', description: `${adjustType === 'credit' ? 'Added' : 'Removed'} $${adjustAmount}` });
      setShowAdjustModal(false);
      setAdjustAmount('');
      router.refresh();
      // Reload users to get updated balances
      const allUsers = await getAllUsersByAdmin();
      const clients = allUsers.filter(u => u.role === 'client') as UserAccounts[];
      setUsers(clients);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to adjust balance',
        variant: 'destructive',
      });
    }
  };

  const clients = users;
  console.log(clients);
  // Log every single render
  console.log("3. Render Cycle - Users Count:", users.length);

  if (!isLoaded) return <div>Loading Component...</div>;
  if (users.length === 0) return <div>No users found in state.</div>;
  console.log("about to display")
  return (
    < >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold">Client Accounts</h2>
          <Button onClick={() => setShowCreateModal(true)} size="sm">
            <Plus className="w-4 h-4 mr-2" /> Create Client
          </Button>
        </div>

        <Card className="border-border">
          <CardContent className="p-0">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full banking-table">
                <thead>
                  <tr>
                    <th className="whitespace-nowrap">Client Name</th>
                    <th className="whitespace-nowrap">Account #</th>
                    <th className="whitespace-nowrap">Balance</th>
                    <th className="whitespace-nowrap">Status</th>
                    <th className="whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(user => (
                    <tr key={user.id}>
                      <td className="font-medium whitespace-nowrap">{user.firstName} {user.lastName}</td>
                      <td className="font-mono text-xs whitespace-nowrap">
                        {user.accounts[0]?.accountNumber ? `...${user.accounts[0].accountNumber.slice(-4)}` : 'N/A'}
                      </td>
                      <td className="font-medium whitespace-nowrap">
                        ${user.accounts.reduce((sum, a) => sum + Number(a.balance), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center">
                          <Switch
                            checked={user.status === 'active'}
                            onCheckedChange={(checked) => handleStatusChange(user.id, checked ? 'active' : 'suspended')}
                          />
                          <span className={`ml-2 text-xs ${user.status === 'active' ? 'text-success' : 'text-destructive'}`}>
                            {user.status}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              setLoadingClientDetails(true);
                              setShowClientDetails(true);
                              try {
                                const details = await getUserDetailsForAdmin(user.id);
                                setSelectedClientDetails(details);
                              } catch (error: any) {
                                toast({
                                  title: 'Error',
                                  description: error.message || 'Failed to load client details',
                                  variant: 'destructive',
                                });
                                setShowClientDetails(false);
                              } finally {
                                setLoadingClientDetails(false);
                              }
                            }}
                          >
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => {
                            setSelectedUser(user);
                            setSelectedAccount(user.accounts[0] || null);
                            setShowAdjustModal(true);
                          }}>
                            <DollarSign className="w-3 h-3 mr-1" /> Adjust
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setExpenseUser(user);
                              setExpenseFormData({
                                accountId: user.accounts[0]?.id || '',
                                utilityPayeeId: '',
                                amount: '',
                                accountNumber: '',
                                description: '',
                              });
                              setShowExpenseModal(true);
                            }}
                          >
                            <Receipt className="w-3 h-3 mr-1" /> Expense
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setDeleteUserDialog({
                                open: true,
                                userId: user.id,
                                userName: `${user.firstName} ${user.lastName}`
                              });
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create User Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Client</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>First Name</Label><Input value={newUser.firstName} onChange={e => setNewUser(p => ({ ...p, firstName: e.target.value }))} /></div>
              <div><Label>Last Name</Label><Input value={newUser.lastName} onChange={e => setNewUser(p => ({ ...p, lastName: e.target.value }))} /></div>
            </div>
            <div><Label>Email</Label><Input type="email" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} /></div>
            <div><Label>Account Number (auto-generated, editable)</Label><Input value={newUser.accountNumber} onChange={e => setNewUser(p => ({ ...p, accountNumber: e.target.value }))} /></div>
          </div>
          <DialogFooter><Button onClick={handleCreateUser}>Create Client</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Adjust Balance Modal */}
      <Dialog open={showAdjustModal} onOpenChange={setShowAdjustModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Adjust Balance - {selectedUser?.firstName} {selectedUser?.lastName}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Type</Label>
              <Select value={adjustType} onValueChange={(v: 'credit' | 'debit') => setAdjustType(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">Credit (Add Money)</SelectItem>
                  <SelectItem value="debit">Debit (Remove Money)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Amount</Label><Input type="number" value={adjustAmount} onChange={e => setAdjustAmount(e.target.value)} placeholder="0.00" /></div>
          </div>
          <DialogFooter><Button onClick={handleAdjustBalance}>Apply Adjustment</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User Dialog */}
      <AlertDialog open={deleteUserDialog.open} onOpenChange={(open) => setDeleteUserDialog({ ...deleteUserDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User Account</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the account for <strong>{deleteUserDialog.userName}</strong>?
              This action cannot be undone and will permanently delete all associated data including accounts, cards, and transactions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteUserDialog.userId) return;
                try {
                  await deleteUserAccountAction(deleteUserDialog.userId);
                  toast({
                    title: 'Success',
                    description: 'User account deleted successfully',
                  });
                  setUsers(prev => prev.filter(u => u.id !== deleteUserDialog.userId));
                  setDeleteUserDialog({ open: false, userId: null, userName: '' });
                  router.refresh();
                } catch (error: any) {
                  toast({
                    title: 'Error',
                    description: error.message || 'Failed to delete user account',
                    variant: 'destructive',
                  });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Card Dialog */}
      <AlertDialog open={deleteCardDialog.open} onOpenChange={(open) => setDeleteCardDialog({ ...deleteCardDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Debit Card</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the card ending in <strong>{deleteCardDialog.cardNumber?.slice(-4)}</strong>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!deleteCardDialog.cardId) return;
                try {
                  await deleteCardAction(deleteCardDialog.cardId);
                  toast({
                    title: 'Success',
                    description: 'Card deleted successfully',
                  });
                  // Reload client details if modal is open
                  if (selectedClientDetails) {
                    const details = await getUserDetailsForAdmin(selectedClientDetails.id);
                    setSelectedClientDetails(details);
                  }
                  setDeleteCardDialog({ open: false, cardId: null, cardNumber: '' });
                  router.refresh();
                } catch (error: any) {
                  toast({
                    title: 'Error',
                    description: error.message || 'Failed to delete card',
                    variant: 'destructive',
                  });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Card
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Expense Modal */}
      <Dialog open={showExpenseModal} onOpenChange={setShowExpenseModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Expense - {expenseUser?.firstName} {expenseUser?.lastName}</DialogTitle>
            <DialogDescription>
              Create a debit transaction using a utility payee
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Account *</Label>
              <Select
                value={expenseFormData.accountId}
                onValueChange={(val) => setExpenseFormData({ ...expenseFormData, accountId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {expenseUser?.accounts.map((account: any) => (
                    <SelectItem key={account.id} value={account.id}>
                      {(account.name || 'Account')} (...{account.accountNumber.slice(-4)}) - ${Number(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Utility Payee *</Label>
              <Select
                value={expenseFormData.utilityPayeeId}
                onValueChange={(val) => setExpenseFormData({ ...expenseFormData, utilityPayeeId: val })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select utility payee" />
                </SelectTrigger>
                <SelectContent>
                  {utilityPayees.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">No utility payees available</div>
                  ) : (
                    utilityPayees.map(payee => (
                      <SelectItem key={payee.id} value={payee.id}>
                        {payee.name} ({payee.category})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account Number / Reference *</Label>
              <Input
                value={expenseFormData.accountNumber}
                onChange={(e) => setExpenseFormData({ ...expenseFormData, accountNumber: e.target.value })}
                placeholder="Enter account number or reference"
              />
            </div>
            <div className="space-y-2">
              <Label>Amount *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={expenseFormData.amount}
                  onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                  placeholder="0.00"
                  className="pl-7"
                  min={0}
                  step={0.01}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description (Optional)</Label>
              <Input
                value={expenseFormData.description}
                onChange={(e) => setExpenseFormData({ ...expenseFormData, description: e.target.value })}
                placeholder="Transaction description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowExpenseModal(false);
              setExpenseFormData({
                accountId: '',
                utilityPayeeId: '',
                amount: '',
                accountNumber: '',
                description: '',
              });
              setExpenseUser(null);
            }}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!expenseUser || !expenseFormData.accountId || !expenseFormData.utilityPayeeId || !expenseFormData.amount || !expenseFormData.accountNumber) {
                  toast({
                    title: 'Error',
                    description: 'Please fill in all required fields',
                    variant: 'destructive',
                  });
                  return;
                }

                try {
                  const result = await createExpenseForClient(
                    expenseUser.id,
                    expenseFormData.accountId,
                    expenseFormData.utilityPayeeId,
                    parseFloat(expenseFormData.amount),
                    expenseFormData.accountNumber,
                    expenseFormData.description || undefined
                  );

                  toast({
                    title: 'Success',
                    description: `Expense created successfully. Reference: ${result.referenceId}`,
                  });

                  setShowExpenseModal(false);
                  setExpenseFormData({
                    accountId: '',
                    utilityPayeeId: '',
                    amount: '',
                    accountNumber: '',
                    description: '',
                  });
                  setExpenseUser(null);
                  router.refresh();

                  // Reload users to update balances
                  const allUsers = await getAllUsersByAdmin();
                  const clients = allUsers.filter(u => u.role === 'client') as UserAccounts[];
                  setUsers(clients);
                } catch (error: any) {
                  toast({
                    title: 'Error',
                    description: error.message || 'Failed to create expense',
                    variant: 'destructive',
                  });
                }
              }}
              disabled={!expenseFormData.accountId || !expenseFormData.utilityPayeeId || !expenseFormData.amount || !expenseFormData.accountNumber}
            >
              Create Expense
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Client Details Modal */}
      <Dialog open={showClientDetails} onOpenChange={setShowClientDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Client Details</DialogTitle>
            <DialogDescription>
              View and manage client account information, cards, and transactions
            </DialogDescription>
          </DialogHeader>

          {loadingClientDetails ? (
            <div className="py-12 text-center text-muted-foreground">Loading client details...</div>
          ) : selectedClientDetails ? (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="accounts">Accounts</TabsTrigger>
                <TabsTrigger value="cards">Cards</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 mt-4">
                <Card className="border-border">
                  <CardContent className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-muted-foreground">Full Name</Label>
                        <p className="font-medium">{selectedClientDetails.firstName} {selectedClientDetails.lastName}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Email</Label>
                        <p className="font-medium">{selectedClientDetails.email}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Status</Label>
                        <Badge className={selectedClientDetails.status === 'active' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}>
                          {selectedClientDetails.status}
                        </Badge>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Member Since</Label>
                        <p className="font-medium">{new Date(selectedClientDetails.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="accounts" className="space-y-4 mt-4">
                <div className="space-y-3">
                  {selectedClientDetails.accounts && selectedClientDetails.accounts.length > 0 ? (
                    selectedClientDetails.accounts.map((account: any) => (
                      <Card key={account.id} className="border-border">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-medium">{account.name}</p>
                              <p className="text-sm text-muted-foreground font-mono">...{account.accountNumber.slice(-4)}</p>
                              <p className="text-xs text-muted-foreground mt-1 capitalize">{account.type}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">${Number(account.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                              <p className="text-xs text-muted-foreground">Available: ${Number(account.availableBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="border-border">
                      <CardContent className="py-8 text-center text-muted-foreground">
                        No accounts found
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="cards" className="space-y-4 mt-4">
                <div className="space-y-3">
                  {selectedClientDetails.cards && selectedClientDetails.cards.length > 0 ? (
                    selectedClientDetails.cards.map((card: any) => (
                      <Card key={card.id} className="border-border">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <CreditCardIcon className="w-4 h-4 text-muted-foreground" />
                                <p className="font-medium font-mono">•••• •••• •••• {card.cardNumber.slice(-4)}</p>
                                {card.cardType && (
                                  <Badge variant="outline" className="text-xs capitalize">
                                    {card.cardType}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  <span>
                                    {(() => {
                                      if (card.expiryDate && card.expiryDate.includes('/')) {
                                        const [month, year] = card.expiryDate.split('/');
                                        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                                        const monthName = monthNames[parseInt(month) - 1] || month;
                                        return `Expires ${monthName} ${year}`;
                                      }
                                      return `Expires ${card.expiryDate || 'N/A'}`;
                                    })()}
                                  </span>
                                </div>
                                {card.account && (
                                  <span className="text-xs">
                                    Account: {card.account.name} (...{card.account.accountNumber.slice(-4)})
                                  </span>
                                )}
                              </div>
                              <div className="mt-2">
                                <Badge className={card.status === 'active' ? 'bg-success/20 text-success' : card.status === 'locked' ? 'bg-warning/20 text-warning' : 'bg-muted text-muted-foreground'}>
                                  {card.status.toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                setDeleteCardDialog({
                                  open: true,
                                  cardId: card.id,
                                  cardNumber: card.cardNumber,
                                });
                              }}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <Card className="border-border">
                      <CardContent className="py-8 text-center text-muted-foreground">
                        No cards found
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminUsers;















