import { SmsReaderService, SmsMessage } from './sms/SmsReaderServices';
import { TransactionParser, Transaction } from './parser/TransactionParser';
import { CategoryEngine, ExpenseCategory } from './categorization/CategoryEngine';
import { DatabaseService } from '../database/DatabaseService';

export class TransactionService {
  private dbService: DatabaseService;

  constructor() {
    this.dbService = DatabaseService.getInstance();
  }

  async syncTransactions(daysBack: number = 30): Promise<{
    processed: number;
    successful: number;
    failed: number;
  }> {
    const stats = {
      processed: 0,
      successful: 0,
      failed: 0,
    };

    try {
      // Read financial SMS
      const financialSms = await SmsReaderService.getFinancialTransactions(daysBack);
      
      for (const sms of financialSms) {
        stats.processed++;
        
        // Check if already processed
        const isProcessed = await this.dbService.isSmsProcessed(sms._id);
        if (isProcessed) {
          continue;
        }

        try {
          // Parse transaction
          let transaction: Transaction | null = null;
          
          if (sms.address.toUpperCase().includes('PAYTM')) {
            transaction = TransactionParser.parsePaytmSms(sms);
          } else {
            transaction = TransactionParser.parseGenericFinancialSms(sms);
          }

          if (!transaction) {
            await this.dbService.markSmsAsProcessed(sms._id, false, 'Failed to parse');
            stats.failed++;
            continue;
          }

          // Categorize transaction
          const category = CategoryEngine.categorizeTransaction(transaction);
          transaction.category = category;

          // Store in database
          await this.dbService.insertTransaction(transaction, category);
          await this.dbService.markSmsAsProcessed(sms._id, true);
          
          stats.successful++;
        } catch (error) {
          console.error(`Error processing SMS ${sms._id}:`, error);
          await this.dbService.markSmsAsProcessed(
            sms._id,
            false,
            error instanceof Error ? error.message : 'Unknown error'
          );
          stats.failed++;
        }
      }
    } catch (error) {
      console.error('Error during transaction sync:', error);
      throw error;
    }

    return stats;
  }

  async getRecentTransactions(limit: number = 50) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return this.dbService.getTransactions(thirtyDaysAgo);
  }

  async getMonthlyExpenses(year: number, month: number) {
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);
    
    const transactions = await this.dbService.getTransactions(startDate, endDate);
    const categoryTotals = await this.dbService.getCategoryTotals(startDate, endDate);
    
    const totalExpense = transactions
      .filter(t => t.transactionType === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      transactions,
      categoryTotals,
      totalExpense,
      period: { startDate, endDate },
    };
  }
}