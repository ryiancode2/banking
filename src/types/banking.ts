// Core Banking Types

export type UserRole = 'client' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type AccountType = 'checking' | 'savings' | 'money_market';
export type TransactionType = 'credit' | 'debit' | 'transfer' | 'wire';
export type TransactionStatus = 'completed' | 'pending' | 'failed';
export type CardStatus = 'active' | 'locked' | 'expired';

export interface Account {
  id: string;
  accountNumber: string;
  type: AccountType | any;
  name: string;
  balance: number | any;
  availableBalance: number | any;
  currency: string;
  createdAt: string | any;
}

export interface DebitCard {
  id: string;
  cardNumber: string;
  expiryDate: string;
  cardType?: string;
  status: CardStatus | any;
  linkedAccountId: string;
  createdAt?: string | any;
  account?: {
    accountNumber: string;
    name: string;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus | any;
  accounts: Account[];
  cards: DebitCard[];
  twoFactorEnabled?: boolean;
  twoFactorSecret?: string | null;
  transferVerificationMethod?: any;
  createdAt: string | any;
}



export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  type: TransactionType | any;
  status: TransactionStatus | any;
  amount: number | any;
  currency: string;
  description: string;
  merchantName?: string;
  merchantAddress?: string;
  recipientName?: string;
  recipientBank?: string;
  swiftCode?: string;
  iban?: string;
  referenceId: string;
  date: string | any;
  createdAt: string | any;
}

export interface SavedPayee {
  id: string;
  userId: string;
  name: string;
  bankName: string;
  iban: string;
  swiftCode: string;
  country: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface WireTransferRequest {
  sourceAccountId: string;
  beneficiaryName: string;
  bankName: string;
  iban: string;
  swiftCode: string;
  amount: number;
  currency: string;
}

export interface LoginCredentials {
  userId: string;
  password: string;
}
