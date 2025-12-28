import SmsAndroid from 'react-native-get-sms-android';
import { Platform } from 'react-native';

export interface SmsMessage {
  _id: string;
  address: string;
  body: string;
  date: number;
  read: number;
}

export class SmsReaderService {
  // Financial app identifiers
  private static readonly FINANCIAL_SENDERS = [
    'PAYTM',
    'PHONEPE',
    'GPAY',
    'AMAZONPAY',
    'MOBIKWIK',
    'BHARPE',
    'FREECHARGE',
    'BHIM',
    'IMPS',
    'NEFT',
    'UPI',
    'HDFC',
    'ICICI',
    'SBI',
    'AXIS',
  ];

  static async readRecentSms(
    maxCount: number = 100,
    daysBack: number = 30
  ): Promise<SmsMessage[]> {
    if (Platform.OS !== 'android') {
      throw new Error('SMS reading is only supported on Android');
    }

    return new Promise((resolve, reject) => {
      const minDate = Date.now() - daysBack * 24 * 60 * 60 * 1000;

      const filter = {
        box: 'inbox',
        maxCount,
        minDate,
      };

      SmsAndroid.list(
        JSON.stringify(filter),
        (fail) => {
          reject(new Error(`Failed to read SMS: ${fail}`));
        },
        (count, smsList) => {
          const messages: SmsMessage[] = JSON.parse(smsList);
          resolve(messages);
        }
      );
    });
  }

  static filterFinancialSms(messages: SmsMessage[]): SmsMessage[] {
    return messages.filter(msg => {
      const sender = msg.address.toUpperCase();
      const body = msg.body.toUpperCase();
      
      // Check if sender matches financial app patterns
      const isFinancialSender = this.FINANCIAL_SENDERS.some(
        pattern => sender.includes(pattern)
      );
      
      // Check for transaction keywords in message body
      const hasTransactionKeywords = /\b(PAID|DEBITED|CREDITED|RECEIVED|SENT|TRANSFERRED|RS\.?|INR|₹)\b/i.test(body);
      
      return isFinancialSender && hasTransactionKeywords;
    });
  }

  static async getFinancialTransactions(
    daysBack: number = 30
  ): Promise<SmsMessage[]> {
    const allMessages = await this.readRecentSms(200, daysBack);
    return this.filterFinancialSms(allMessages);
  }
}