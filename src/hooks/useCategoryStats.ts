import { useMemo, useCallback } from 'react';
import { useAppStore } from '../store/appStore';
import { ExpenseCategory, TransactionType, CategoryStats } from '../types';
import { CategoryEngine } from '../services/categorization/CategoryEngine';

export const useCategoryStats = () => {
  const { transactions } = useAppStore();

  /**
   * Get category breakdown with totals and percentages
   */
  const categoryBreakdown = useMemo((): CategoryStats[] => {
    // Filter only debit transactions (expenses)
    const expenses = transactions.filter(
      (t) => t.transactionType === TransactionType.DEBIT
    );

    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

    // Group by category
    const categoryMap = new Map<ExpenseCategory, { total: number; count: number }>();

    expenses.forEach((transaction) => {
      const existing = categoryMap.get(transaction.category);
      if (existing) {
        existing.total += transaction.amount;
        existing.count += 1;
      } else {
        categoryMap.set(transaction.category, {
          total: transaction.amount,
          count: 1,
        });
      }
    });

    // Convert to array and calculate percentages
    const stats: CategoryStats[] = Array.from(categoryMap.entries()).map(
      ([category, { total, count }]) => ({
        category,
        total,
        count,
        percentage: totalExpense > 0 ? (total / totalExpense) * 100 : 0,
      })
    );

    // Sort by total (descending)
    return stats.sort((a, b) => b.total - a.total);
  }, [transactions]);

  /**
   * Get top N categories by spending
   */
  const getTopCategories = useCallback(
    (limit: number = 5): CategoryStats[] => {
      return categoryBreakdown.slice(0, limit);
    },
    [categoryBreakdown]
  );

  /**
   * Get total for specific category
   */
  const getCategoryTotal = useCallback(
    (category: ExpenseCategory): number => {
      const stat = categoryBreakdown.find((s) => s.category === category);
      return stat?.total || 0;
    },
    [categoryBreakdown]
  );

  /**
   * Get category with highest spending
   */
  const getHighestSpendingCategory = useCallback((): CategoryStats | null => {
    return categoryBreakdown[0] || null;
  }, [categoryBreakdown]);

  /**
   * Get category metadata with stats
   */
  const getCategoryWithMetadata = useCallback(
    (category: ExpenseCategory) => {
      const stats = categoryBreakdown.find((s) => s.category === category);
      const metadata = CategoryEngine.getCategoryMetadata(category);

      return {
        ...metadata,
        stats: stats || { total: 0, count: 0, percentage: 0 },
      };
    },
    [categoryBreakdown]
  );

  /**
   * Get all categories with metadata for display
   */
  const allCategoriesWithMetadata = useMemo(() => {
    return Object.values(ExpenseCategory).map((category) => {
      const stats = categoryBreakdown.find((s) => s.category === category);
      const metadata = CategoryEngine.getCategoryMetadata(category);

      return {
        category,
        ...metadata,
        stats: stats || { category, total: 0, count: 0, percentage: 0 },
      };
    });
  }, [categoryBreakdown]);

  /**
   * Check if category has transactions
   */
  const hasTransactionsInCategory = useCallback(
    (category: ExpenseCategory): boolean => {
      return categoryBreakdown.some((s) => s.category === category && s.count > 0);
    },
    [categoryBreakdown]
  );

  /**
   * Get expense distribution (for pie chart)
   */
  const getExpenseDistribution = useCallback(() => {
    return categoryBreakdown.map((stat) => {
      const metadata = CategoryEngine.getCategoryMetadata(stat.category);
      return {
        name: metadata.label,
        value: stat.total,
        percentage: stat.percentage,
        color: metadata.color,
        count: stat.count,
      };
    });
  }, [categoryBreakdown]);

  return {
    categoryBreakdown,
    getTopCategories,
    getCategoryTotal,
    getHighestSpendingCategory,
    getCategoryWithMetadata,
    allCategoriesWithMetadata,
    hasTransactionsInCategory,
    getExpenseDistribution,
  };
};