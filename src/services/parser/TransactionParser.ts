import { z } from 'zod';

export enum TransactionType {
  DEBIT = 'debit',
  CREDIT = 'credit',
  REFUND = 'refund',
  FAILED = 'failed',
}
import { SmsMessage } from '../sms/SmsReaderServices';

export const TransactionSchema = z.object({
  id: z.string(),
  amount: z.number(),
  merchant: z.string().optional(),
  transactionType: z.nativeEnum(TransactionType),
  date: z.date(),
  rawMessage: z.string(),
  source: z.string(), // Sender address
  transactionId: z.string().optional(),
  balance: z.number().optional(),
  category: z.string().optional(),
});

export type Transaction = z.infer<typeof TransactionSchema>;

export class TransactionParser {
  // Pattern for Paytm transactions
  private static readonly PAYTM_PATTERNS = {
    debit: /(?:paid|debited|sent)\s+(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
    credit: /(?:received|credited)\s+(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
    merchant: /(?:to|at|from)\s+([A-Za-z0-9\s&.'-]+?)(?:\s+on|\s+for|\s+via|\.|$)/i,
    transactionId: /(?:txn|transaction|ref|utr|id)[:\s#]+([A-Z0-9]+)/i,
    balance: /(?:balance|bal)[:\s]+(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
    failed: /(?:failed|unsuccessful|declined|rejected)/i,
    refund: /refund/i,
  };

  static parsePaytmSms(smsMessage: SmsMessage): Transaction | null {
    const body = smsMessage.body;
    
    try {
      // Check for failed transaction first
      if (this.PAYTM_PATTERNS.failed.test(body)) {
        return null; // Skip failed transactions
      }

      // Determine transaction type
      const isRefund = this.PAYTM_PATTERNS.refund.test(body);
      const isCredit = this.PAYTM_PATTERNS.credit.test(body);
      const isDebit = this.PAYTM_PATTERNS.debit.test(body);

      let transactionType: TransactionType;
      let amountMatch: RegExpMatchArray | null;

      if (isRefund) {
        transactionType = TransactionType.REFUND;
        amountMatch = body.match(this.PAYTM_PATTERNS.credit) || 
                      body.match(this.PAYTM_PATTERNS.debit);
      } else if (isCredit) {
        transactionType = TransactionType.CREDIT;
        amountMatch = body.match(this.PAYTM_PATTERNS.credit);
      } else if (isDebit) {
        transactionType = TransactionType.DEBIT;
        amountMatch = body.match(this.PAYTM_PATTERNS.debit);
      } else {
        return null; // No transaction type identified
      }

      if (!amountMatch || !amountMatch[1]) {
        return null;
      }

      // Extract amount (remove commas and parse)
      const amount = parseFloat(amountMatch[1].replace(/,/g, ''));

      // Extract merchant name
      const merchantMatch = body.match(this.PAYTM_PATTERNS.merchant);
      const merchant = merchantMatch?.[1]?.trim() || 'Unknown';

      // Extract transaction ID
      const txnIdMatch = body.match(this.PAYTM_PATTERNS.transactionId);
      const transactionId = txnIdMatch?.[1];

      // Extract balance
      const balanceMatch = body.match(this.PAYTM_PATTERNS.balance);
      const balance = balanceMatch?.[1] 
        ? parseFloat(balanceMatch[1].replace(/,/g, ''))
        : undefined;

      const transaction: Transaction = {
        id: `${smsMessage._id}-${smsMessage.date}`,
        amount,
        merchant,
        transactionType,
        date: new Date(smsMessage.date),
        rawMessage: body,
        source: smsMessage.address,
        transactionId,
        balance,
      };

      return TransactionSchema.parse(transaction);
    } catch (error) {
      console.error('Error parsing transaction:', error);
      return null;
    }
  }

  static parseGenericFinancialSms(smsMessage: SmsMessage): Transaction | null {
    // Generic parser for other financial apps
    // Similar pattern matching logic
    // This can be extended for PhonePe, GPay, etc.
    
    const body = smsMessage.body;
    
    // Basic amount extraction
    const amountPattern = /(?:rs\.?|inr|₹)\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i;
    const amountMatch = body.match(amountPattern);
    
    if (!amountMatch) return null;

    const amount = parseFloat(amountMatch[1].replace(/,/g, ''));
    const isDebit = /(?:paid|debited|sent)/i.test(body);
    
    return {
      id: `${smsMessage._id}-${smsMessage.date}`,
      amount,
      transactionType: isDebit ? TransactionType.DEBIT : TransactionType.CREDIT,
      date: new Date(smsMessage.date),
      rawMessage: body,
      source: smsMessage.address,
    };
  }
}