import { ExpenseCategory, TransactionType } from '../types';

export class Formatters {
  /**
   * Format currency amount (Indian Rupee)
   */
  static formatCurrency(amount: number, currency: string = 'INR'): string {
    if (currency === 'INR') {
      // Indian number format with commas
      return `₹${this.formatIndianNumber(amount)}`;
    }
    
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Format number in Indian numbering system (lakhs, crores)
   */
  static formatIndianNumber(num: number): string {
    const absNum = Math.abs(num);
    
    if (absNum >= 10000000) { // 1 crore
      return (num / 10000000).toFixed(2) + ' Cr';
    } else if (absNum >= 100000) { // 1 lakh
      return (num / 100000).toFixed(2) + ' L';
    } else if (absNum >= 1000) { // 1 thousand
      return (num / 1000).toFixed(2) + 'K';
    }
    
    return num.toFixed(2);
  }

  /**
   * Format large numbers with K, M suffix
   */
  static formatCompactNumber(num: number): string {
    const absNum = Math.abs(num);
    
    if (absNum >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (absNum >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    
    return num.toString();
  }

  /**
   * Format percentage
   */
  static formatPercentage(value: number, decimals: number = 1): string {
    return `${value.toFixed(decimals)}%`;
  }

  /**
   * Format transaction type to readable string
   */
  static formatTransactionType(type: TransactionType): string {
    const typeMap: Record<TransactionType, string> = {
      [TransactionType.DEBIT]: 'Expense',
      [TransactionType.CREDIT]: 'Income',
      [TransactionType.REFUND]: 'Refund',
      [TransactionType.FAILED]: 'Failed',
    };
    
    return typeMap[type] || type;
  }

  /**
   * Format category name
   */
  static formatCategoryName(category: ExpenseCategory): string {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  /**
   * Truncate text with ellipsis
   */
  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.slice(0, maxLength - 3) + '...';
  }

  /**
   * Format merchant name (capitalize properly)
   */
  static formatMerchantName(name: string): string {
    if (!name) return 'Unknown';
    
    // Remove extra spaces
    name = name.trim().replace(/\s+/g, ' ');
    
    // Capitalize each word
    return name
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Format phone number
   */
  static formatPhoneNumber(phone: string): string {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Format as +91 XXXXX XXXXX for Indian numbers
    if (cleaned.length === 10) {
      return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }
    
    return phone;
  }

  /**
   * Get currency symbol
   */
  static getCurrencySymbol(currency: string = 'INR'): string {
    const symbols: Record<string, string> = {
      INR: '₹',
      USD: '$',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
    };
    
    return symbols[currency] || currency;
  }

  /**
   * Format transaction summary
   */
  static formatTransactionSummary(
    merchant?: string,
    amount?: number,
    type?: TransactionType
  ): string {
    if (!merchant || !amount || !type) {
      return 'Transaction details unavailable';
    }
    
    const action = type === TransactionType.DEBIT ? 'paid to' : 'received from';
    return `${this.formatCurrency(amount)} ${action} ${this.formatMerchantName(merchant)}`;
  }

  /**
   * Clean and format SMS text
   */
  static cleanSmsText(text: string): string {
    // Remove excessive whitespace
    text = text.replace(/\s+/g, ' ').trim();
    
    // Remove common SMS headers/footers
    text = text.replace(/^(Dear Customer|Hi|Hello)[,:]?\s*/i, '');
    text = text.replace(/\s*Thanks,?\s*Team\s+\w+$/i, '');
    
    return text;
  }

  /**
   * Format balance display
   */
  static formatBalance(balance: number): string {
    const formattedAmount = this.formatCurrency(Math.abs(balance));
    return balance >= 0 ? formattedAmount : `-${formattedAmount}`;
  }

  /**
   * Color code for transaction type
   */
  static getTransactionTypeColor(type: TransactionType): string {
    const colorMap: Record<TransactionType, string> = {
      [TransactionType.DEBIT]: '#EF4444', // Red
      [TransactionType.CREDIT]: '#10B981', // Green
      [TransactionType.REFUND]: '#3B82F6', // Blue
      [TransactionType.FAILED]: '#6B7280', // Gray
    };
    
    return colorMap[type] || '#6B7280';
  }

  /**
   * Format duration (e.g., "2 hours ago")
   */
  static formatDuration(seconds: number): string {
    if (seconds < 60) {
      return 'Just now';
    }
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    }
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }
}