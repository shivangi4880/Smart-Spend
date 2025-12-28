// Transaction Types
export enum TransactionType {
  DEBIT = 'debit',
  CREDIT = 'credit',
  REFUND = 'refund',
  FAILED = 'failed',
}

// Expense Categories
export enum ExpenseCategory {
  FOOD_DINING = 'food_dining',
  GROCERIES = 'groceries',
  TRANSPORT = 'transport',
  UTILITIES = 'utilities',
  SHOPPING = 'shopping',
  ENTERTAINMENT = 'entertainment',
  HEALTHCARE = 'healthcare',
  EDUCATION = 'education',
  BILLS_RECHARGES = 'bills_recharges',
  TRANSFER = 'transfer',
  INVESTMENT = 'investment',
  OTHER = 'other',
}

// Base Transaction Interface
export interface Transaction {
  id: string;
  amount: number;
  merchant?: string;
  transactionType: TransactionType;
  date: Date;
  rawMessage: string;
  source: string;
  transactionId?: string;
  balance?: number;
  category?: ExpenseCategory;
}

// Stored Transaction (with database fields)
export interface StoredTransaction extends Transaction {
  category: ExpenseCategory;
  isSynced: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// SMS Message Interface
export interface SmsMessage {
  _id: string;
  address: string;
  body: string;
  date: number;
  read: number;
}

// Category Stats
export interface CategoryStats {
  category: ExpenseCategory;
  total: number;
  count: number;
  percentage: number;
}

// Monthly Summary
export interface MonthlySummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  transactionCount: number;
  categoryBreakdown: CategoryStats[];
}

// Date Range
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

// Sync Stats
export interface SyncStats {
  processed: number;
  successful: number;
  failed: number;
  lastSyncTime?: Date;
}

// Category Metadata
export interface CategoryMetadata {
  label: string;
  icon: string;
  color: string;
}

// Filter Options
export interface TransactionFilters {
  startDate?: Date;
  endDate?: Date;
  category?: ExpenseCategory;
  transactionType?: TransactionType;
  minAmount?: number;
  maxAmount?: number;
  searchQuery?: string;
}

// App Settings
export interface AppSettings {
  autoSync: boolean;
  syncInterval: number; // in minutes
  notificationsEnabled: boolean;
  currency: string;
  dateFormat: string;
}

// Permission State
export interface PermissionState {
  smsPermission: boolean;
  notificationPermission: boolean;
  hasRequestedPermission: boolean;
}