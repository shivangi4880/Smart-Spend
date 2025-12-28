import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import { TransactionService } from '../services/TransactionService';
import { DatabaseService } from '../database/DatabaseService';
import { ExpenseCategory, StoredTransaction, TransactionType } from '../types';
import { DateHelpers } from '../utils/dateHelpers';

export const useTransactions = () => {
  const transactionService = new TransactionService();
  const dbService = DatabaseService.getInstance();
  
  const {
    transactions,
    isLoadingTransactions,
    setTransactions,
    addTransaction,
    updateTransaction: updateStoreTransaction,
    deleteTransaction: deleteStoreTransaction,
    setLoadingTransactions,
    selectedMonth,
  } = useAppStore();

  const [error, setError] = useState<string | null>(null);

  /**
   * Load transactions for selected month
   */
  const loadTransactions = useCallback(async () => {
    setLoadingTransactions(true);
    setError(null);

    try {
      const { startDate, endDate } = DateHelpers.getMonthRange(
        selectedMonth.year,
        selectedMonth.month
      );

      const loadedTransactions = await dbService.getTransactions(startDate, endDate);
      setTransactions(loadedTransactions);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load transactions';
      setError(message);
      console.error('Error loading transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  }, [selectedMonth, dbService, setTransactions, setLoadingTransactions]);

  /**
   * Load recent transactions (last 30 days)
   */
  const loadRecentTransactions = useCallback(async (days: number = 30) => {
    setLoadingTransactions(true);
    setError(null);

    try {
      const { startDate, endDate } = DateHelpers.getLastNDaysRange(days);
      const loadedTransactions = await dbService.getTransactions(startDate, endDate);
      setTransactions(loadedTransactions);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load transactions';
      setError(message);
      console.error('Error loading recent transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  }, [dbService, setTransactions, setLoadingTransactions]);

  /**
   * Update transaction category
   */
  const updateTransactionCategory = useCallback(
    async (transactionId: string, category: ExpenseCategory) => {
      try {
        await dbService.updateTransactionCategory(transactionId, category);
        updateStoreTransaction(transactionId, { category });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update category';
        setError(message);
        console.error('Error updating transaction category:', err);
        throw err;
      }
    },
    [dbService, updateStoreTransaction]
  );

  /**
   * Delete transaction
   */
  const deleteTransaction = useCallback(
    async (transactionId: string) => {
      try {
        await dbService.deleteTransaction(transactionId);
        deleteStoreTransaction(transactionId);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to delete transaction';
        setError(message);
        console.error('Error deleting transaction:', err);
        throw err;
      }
    },
    [dbService, deleteStoreTransaction]
  );

  /**
   * Get filtered transactions
   */
  const getFilteredTransactions = useCallback(
    (filters: {
      category?: ExpenseCategory;
      type?: TransactionType;
      searchQuery?: string;
    }) => {
      let filtered = [...transactions];

      if (filters.category) {
        filtered = filtered.filter((t) => t.category === filters.category);
      }

      if (filters.type) {
        filtered = filtered.filter((t) => t.transactionType === filters.type);
      }

      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (t) =>
            t.merchant?.toLowerCase().includes(query) ||
            t.rawMessage.toLowerCase().includes(query)
        );
      }

      return filtered;
    },
    [transactions]
  );

  /**
   * Get total expense for current period
   */
  const getTotalExpense = useCallback(() => {
    return transactions
      .filter((t) => t.transactionType === TransactionType.DEBIT)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  /**
   * Get total income for current period
   */
  const getTotalIncome = useCallback(() => {
    return transactions
      .filter((t) => t.transactionType === TransactionType.CREDIT)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  /**
   * Refresh transactions
   */
  const refresh = useCallback(async () => {
    await loadTransactions();
  }, [loadTransactions]);

  // Auto-load transactions when month changes
  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  return {
    transactions,
    isLoading: isLoadingTransactions,
    error,
    loadTransactions,
    loadRecentTransactions,
    updateTransactionCategory,
    deleteTransaction,
    getFilteredTransactions,
    getTotalExpense,
    getTotalIncome,
    refresh,
  };
};