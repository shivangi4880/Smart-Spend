import { create } from 'zustand';
import { 
  StoredTransaction, 
  SyncStats, 
  AppSettings, 
  PermissionState,
  ExpenseCategory,
  DateRange 
} from '../types';

interface AppState {
  // Transactions
  transactions: StoredTransaction[];
  isLoadingTransactions: boolean;
  setTransactions: (transactions: StoredTransaction[]) => void;
  addTransaction: (transaction: StoredTransaction) => void;
  updateTransaction: (id: string, updates: Partial<StoredTransaction>) => void;
  deleteTransaction: (id: string) => void;
  setLoadingTransactions: (loading: boolean) => void;

  // Sync
  syncStats: SyncStats | null;
  isSyncing: boolean;
  setSyncStats: (stats: SyncStats) => void;
  setIsSyncing: (syncing: boolean) => void;

  // Permissions
  permissions: PermissionState;
  setPermissions: (permissions: Partial<PermissionState>) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;

  // Filters
  activeFilters: {
    dateRange?: DateRange;
    category?: ExpenseCategory;
  };
  setActiveFilters: (filters: any) => void;
  clearFilters: () => void;

  // UI State
  selectedMonth: { year: number; month: number };
  setSelectedMonth: (year: number, month: number) => void;

  // Reset
  reset: () => void;
}

const defaultSettings: AppSettings = {
  autoSync: true,
  syncInterval: 60, // 1 hour
  notificationsEnabled: true,
  currency: 'INR',
  dateFormat: 'dd MMM yyyy',
};

const defaultPermissions: PermissionState = {
  smsPermission: false,
  notificationPermission: false,
  hasRequestedPermission: false,
};

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  transactions: [],
  isLoadingTransactions: false,
  syncStats: null,
  isSyncing: false,
  permissions: defaultPermissions,
  settings: defaultSettings,
  activeFilters: {},
  selectedMonth: {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
  },

  // Transaction actions
  setTransactions: (transactions) => set({ transactions }),
  
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),
  
  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),
  
  deleteTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),
  
  setLoadingTransactions: (loading) =>
    set({ isLoadingTransactions: loading }),

  // Sync actions
  setSyncStats: (stats) => set({ syncStats: stats }),
  
  setIsSyncing: (syncing) => set({ isSyncing: syncing }),

  // Permission actions
  setPermissions: (permissions) =>
    set((state) => ({
      permissions: { ...state.permissions, ...permissions },
    })),

  // Settings actions
  updateSettings: (settings) =>
    set((state) => ({
      settings: { ...state.settings, ...settings },
    })),

  // Filter actions
  setActiveFilters: (filters) =>
    set((state) => ({
      activeFilters: { ...state.activeFilters, ...filters },
    })),
  
  clearFilters: () => set({ activeFilters: {} }),

  // Month selection
  setSelectedMonth: (year, month) =>
    set({ selectedMonth: { year, month } }),

  // Reset all state
  reset: () =>
    set({
      transactions: [],
      isLoadingTransactions: false,
      syncStats: null,
      isSyncing: false,
      permissions: defaultPermissions,
      settings: defaultSettings,
      activeFilters: {},
      selectedMonth: {
        year: new Date().getFullYear(),
        month: new Date().getMonth(),
      },
    }),
}));