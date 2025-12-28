import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths, addMonths, isToday, isYesterday, isSameDay, differenceInDays } from 'date-fns';

export class DateHelpers {
  /**
   * Format date to readable string
   */
  static formatDate(date: Date, formatStr: string = 'dd MMM yyyy'): string {
    return format(date, formatStr);
  }

  /**
   * Format date and time
   */
  static formatDateTime(date: Date): string {
    return format(date, 'dd MMM yyyy, hh:mm a');
  }

  /**
   * Format time only
   */
  static formatTime(date: Date): string {
    return format(date, 'hh:mm a');
  }

  /**
   * Get relative date string (Today, Yesterday, or date)
   */
  static getRelativeDateString(date: Date): string {
    if (isToday(date)) {
      return 'Today';
    }
    if (isYesterday(date)) {
      return 'Yesterday';
    }
    
    const daysAgo = differenceInDays(new Date(), date);
    if (daysAgo < 7) {
      return `${daysAgo} days ago`;
    }
    
    return this.formatDate(date);
  }

  /**
   * Get month name
   */
  static getMonthName(date: Date): string {
    return format(date, 'MMMM yyyy');
  }

  /**
   * Get current month start and end dates
   */
  static getCurrentMonthRange(): { startDate: Date; endDate: Date } {
    const now = new Date();
    return {
      startDate: startOfMonth(now),
      endDate: endOfMonth(now),
    };
  }

  /**
   * Get previous month range
   */
  static getPreviousMonthRange(): { startDate: Date; endDate: Date } {
    const previousMonth = subMonths(new Date(), 1);
    return {
      startDate: startOfMonth(previousMonth),
      endDate: endOfMonth(previousMonth),
    };
  }

  /**
   * Get month range for specific month/year
   */
  static getMonthRange(year: number, month: number): { startDate: Date; endDate: Date } {
    const date = new Date(year, month, 1);
    return {
      startDate: startOfMonth(date),
      endDate: endOfMonth(date),
    };
  }

  /**
   * Get current week range
   */
  static getCurrentWeekRange(): { startDate: Date; endDate: Date } {
    const now = new Date();
    return {
      startDate: startOfWeek(now, { weekStartsOn: 1 }), // Monday
      endDate: endOfWeek(now, { weekStartsOn: 1 }),
    };
  }

  /**
   * Get last N days range
   */
  static getLastNDaysRange(days: number): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);
    
    return { startDate, endDate };
  }

  /**
   * Check if two dates are the same day
   */
  static isSameDay(date1: Date, date2: Date): boolean {
    return isSameDay(date1, date2);
  }

  /**
   * Get array of months for picker
   */
  static getMonthsArray(count: number = 12): Array<{ label: string; year: number; month: number }> {
    const months: Array<{ label: string; year: number; month: number }> = [];
    const now = new Date();
    
    for (let i = 0; i < count; i++) {
      const date = subMonths(now, i);
      months.push({
        label: format(date, 'MMMM yyyy'),
        year: date.getFullYear(),
        month: date.getMonth(),
      });
    }
    
    return months;
  }

  /**
   * Check if date is in range
   */
  static isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
    return date >= startDate && date <= endDate;
  }

  /**
   * Get financial year range (April to March for India)
   */
  static getFinancialYearRange(year?: number): { startDate: Date; endDate: Date } {
    const currentYear = year || new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    
    // If current month is Jan-Mar, financial year started in previous calendar year
    const fyStartYear = currentMonth < 3 ? currentYear - 1 : currentYear;
    
    return {
      startDate: new Date(fyStartYear, 3, 1), // April 1st
      endDate: new Date(fyStartYear + 1, 2, 31), // March 31st
    };
  }

  /**
   * Format date for database storage (timestamp)
   */
  static toTimestamp(date: Date): number {
    return date.getTime();
  }

  /**
   * Convert timestamp to Date
   */
  static fromTimestamp(timestamp: number): Date {
    return new Date(timestamp);
  }
}