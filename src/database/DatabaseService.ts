import * as SQLite from 'expo-sqlite';
import { Transaction, TransactionType } from '../services/parser/TransactionParser';
import { ExpenseCategory } from '../services/categorization/CategoryEngine';
import { CREATE_TABLES_SQL } from './schema';

export interface StoredTransaction extends Transaction {
  category: ExpenseCategory;
  isSynced: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class DatabaseService {
  private db: SQLite.SQLiteDatabase;
  private static instance: DatabaseService;

  private constructor() {
    this.db = SQLite.openDatabaseSync('expenses.db');
    this.initialize();
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  private async initialize() {
    try {
      await this.db.execAsync(CREATE_TABLES_SQL);
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  async insertTransaction(
    transaction: Transaction,
    category: ExpenseCategory
  ): Promise<void> {
    const sql = `
      INSERT OR REPLACE INTO transactions (
        id, amount, merchant, transaction_type, category,
        date, raw_message, source, transaction_id, balance
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    try {
      await this.db.runAsync(sql, [
        transaction.id,
        transaction.amount,
        transaction.merchant || null,
        transaction.transactionType,
        category,
        transaction.date.getTime(),
        transaction.rawMessage,
        transaction.source,
        transaction.transactionId || null,
        transaction.balance || null,
      ]);
    } catch (error) {
      console.error('Error inserting transaction:', error);
      throw error;
    }
  }

  async getTransactions(
    startDate?: Date,
    endDate?: Date,
    category?: ExpenseCategory
  ): Promise<StoredTransaction[]> {
    let sql = 'SELECT * FROM transactions WHERE 1=1';
    const params: any[] = [];

    if (startDate) {
      sql += ' AND date >= ?';
      params.push(startDate.getTime());
    }

    if (endDate) {
      sql += ' AND date <= ?';
      params.push(endDate.getTime());
    }

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY date DESC';

    try {
      const result = await this.db.getAllAsync(sql, params);
      return result.map(this.mapRowToTransaction);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  }

  async getTransactionsByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<StoredTransaction[]> {
    return this.getTransactions(startDate, endDate);
  }

  async getCategoryTotals(
    startDate: Date,
    endDate: Date
  ): Promise<Array<{ category: ExpenseCategory; total: number }>> {
    const sql = `
      SELECT category, SUM(amount) as total
      FROM transactions
      WHERE date >= ? AND date <= ?
      AND transaction_type = ?
      GROUP BY category
      ORDER BY total DESC
    `;

    try {
      const result = await this.db.getAllAsync(sql, [
        startDate.getTime(),
        endDate.getTime(),
        TransactionType.DEBIT,
      ]);

      return result.map((row: any) => ({
        category: row.category as ExpenseCategory,
        total: row.total,
      }));
    } catch (error) {
      console.error('Error fetching category totals:', error);
      throw error;
    }
  }

  async markSmsAsProcessed(smsId: string, success: boolean, errorMessage?: string): Promise<void> {
    const sql = `
      INSERT OR REPLACE INTO sms_processing_log (sms_id, processed_at, success, error_message)
      VALUES (?, ?, ?, ?)
    `;

    try {
      await this.db.runAsync(sql, [
        smsId,
        Date.now(),
        success ? 1 : 0,
        errorMessage || null,
      ]);
    } catch (error) {
      console.error('Error marking SMS as processed:', error);
    }
  }

  async isSmsProcessed(smsId: string): Promise<boolean> {
    const sql = 'SELECT 1 FROM sms_processing_log WHERE sms_id = ? LIMIT 1';
    
    try {
      const result = await this.db.getFirstAsync(sql, [smsId]);
      return result !== null;
    } catch (error) {
      console.error('Error checking SMS processing status:', error);
      return false;
    }
  }

  private mapRowToTransaction(row: any): StoredTransaction {
    return {
      id: row.id,
      amount: row.amount,
      merchant: row.merchant,
      transactionType: row.transaction_type as TransactionType,
      category: row.category as ExpenseCategory,
      date: new Date(row.date),
      rawMessage: row.raw_message,
      source: row.source,
      transactionId: row.transaction_id,
      balance: row.balance,
      isSynced: row.is_synced === 1,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async deleteTransaction(id: string): Promise<void> {
    const sql = 'DELETE FROM transactions WHERE id = ?';
    
    try {
      await this.db.runAsync(sql, [id]);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  async updateTransactionCategory(id: string, category: ExpenseCategory): Promise<void> {
    const sql = 'UPDATE transactions SET category = ?, updated_at = ? WHERE id = ?';
    
    try {
      await this.db.runAsync(sql, [category, Date.now(), id]);
    } catch (error) {
      console.error('Error updating transaction category:', error);
      throw error;
    }
  }
}