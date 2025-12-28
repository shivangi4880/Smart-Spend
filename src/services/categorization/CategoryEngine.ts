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
import { Transaction } from "../parser/TransactionParser";
interface CategoryRule {
  category: ExpenseCategory;
  keywords: string[];
  patterns?: RegExp[];
  priority: number; // Higher priority rules checked first
}

export class CategoryEngine {
  private static readonly CATEGORY_RULES: CategoryRule[] = [
    // Food & Dining
    {
      category: ExpenseCategory.FOOD_DINING,
      keywords: [
        'zomato', 'swiggy', 'uber eats', 'dunzo', 'restaurant', 
        'cafe', 'coffee', 'dominos', 'pizza', 'mcdonald', 'kfc',
        'burger', 'biryani', 'food', 'dining', 'starbucks'
      ],
      priority: 10,
    },
    
    // Groceries
    {
      category: ExpenseCategory.GROCERIES,
      keywords: [
        'bigbasket', 'grofers', 'blinkit', 'dunzo', 'jiomart',
        'dmart', 'reliance fresh', 'more', 'supermarket', 'grocery'
      ],
      priority: 9,
    },
    
    // Transport
    {
      category: ExpenseCategory.TRANSPORT,
      keywords: [
        'uber', 'ola', 'rapido', 'metro', 'petrol', 'diesel',
        'fuel', 'parking', 'toll', 'fastag', 'cab', 'taxi',
        'bus', 'train', 'flight', 'makemytrip', 'goibibo'
      ],
      priority: 9,
    },
    
    // Utilities
    {
      category: ExpenseCategory.UTILITIES,
      keywords: [
        'electricity', 'water', 'gas', 'lpg', 'cylinder',
        'internet', 'broadband', 'wifi', 'cable', 'dth'
      ],
      priority: 8,
    },
    
    // Bills & Recharges
    {
      category: ExpenseCategory.BILLS_RECHARGES,
      keywords: [
        'recharge', 'mobile', 'prepaid', 'postpaid', 'bill payment',
        'airtel', 'jio', 'vodafone', 'bsnl', 'tata sky'
      ],
      priority: 8,
    },
    
    // Shopping
    {
      category: ExpenseCategory.SHOPPING,
      keywords: [
        'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa',
        'shopping', 'store', 'mall', 'retail', 'fashion',
        'clothing', 'shoes', 'accessories'
      ],
      priority: 7,
    },
    
    // Entertainment
    {
      category: ExpenseCategory.ENTERTAINMENT,
      keywords: [
        'netflix', 'amazon prime', 'hotstar', 'spotify', 'youtube',
        'movie', 'cinema', 'pvr', 'inox', 'bookmyshow',
        'concert', 'event', 'game', 'gaming'
      ],
      priority: 7,
    },
    
    // Healthcare
    {
      category: ExpenseCategory.HEALTHCARE,
      keywords: [
        'hospital', 'clinic', 'doctor', 'medical', 'pharmacy',
        'medicine', 'apollo', 'practo', '1mg', 'netmeds',
        'health', 'lab', 'diagnostic'
      ],
      priority: 8,
    },
    
    // Education
    {
      category: ExpenseCategory.EDUCATION,
      keywords: [
        'school', 'college', 'university', 'course', 'tuition',
        'books', 'stationery', 'udemy', 'coursera', 'byju'
      ],
      priority: 7,
    },
    
    // Investment
    {
      category: ExpenseCategory.INVESTMENT,
      keywords: [
        'mutual fund', 'sip', 'stock', 'zerodha', 'groww',
        'upstox', 'investment', 'trading', 'demat'
      ],
      priority: 9,
    },
    
    // Transfer
    {
      category: ExpenseCategory.TRANSFER,
      keywords: [
        'transferred', 'transfer to', 'sent to', 'paid to',
        'upi', 'imps', 'neft', 'rtgs'
      ],
      patterns: [/(?:sent|transferred)\s+to\s+\d{10}/i], // Phone number pattern
      priority: 6,
    },
  ];

  static categorizeTransaction(transaction: Transaction): ExpenseCategory {
    const searchText = `${transaction.merchant || ''} ${transaction.rawMessage}`.toLowerCase();
    
    // Sort rules by priority
    const sortedRules = [...this.CATEGORY_RULES].sort((a, b) => b.priority - a.priority);
    
    for (const rule of sortedRules) {
      // Check keywords
      const keywordMatch = rule.keywords.some(keyword => 
        searchText.includes(keyword.toLowerCase())
      );
      
      // Check patterns
      const patternMatch = rule.patterns?.some(pattern => 
        pattern.test(searchText)
      ) || false;
      
      if (keywordMatch || patternMatch) {
        return rule.category;
      }
    }
    
    return ExpenseCategory.OTHER;
  }

  static getCategoryMetadata(category: ExpenseCategory) {
    const metadata: Record<ExpenseCategory, { label: string; icon: string; color: string }> = {
      [ExpenseCategory.FOOD_DINING]: { 
        label: 'Food & Dining', 
        icon: 'food', 
        color: '#FF6B6B' 
      },
      [ExpenseCategory.GROCERIES]: { 
        label: 'Groceries', 
        icon: 'cart', 
        color: '#4ECDC4' 
      },
      [ExpenseCategory.TRANSPORT]: { 
        label: 'Transport', 
        icon: 'car', 
        color: '#45B7D1' 
      },
      [ExpenseCategory.UTILITIES]: { 
        label: 'Utilities', 
        icon: 'lightbulb', 
        color: '#FFA07A' 
      },
      [ExpenseCategory.SHOPPING]: { 
        label: 'Shopping', 
        icon: 'shopping-bag', 
        color: '#98D8C8' 
      },
      [ExpenseCategory.ENTERTAINMENT]: { 
        label: 'Entertainment', 
        icon: 'film', 
        color: '#F7DC6F' 
      },
      [ExpenseCategory.HEALTHCARE]: { 
        label: 'Healthcare', 
        icon: 'heart', 
        color: '#EC7063' 
      },
      [ExpenseCategory.EDUCATION]: { 
        label: 'Education', 
        icon: 'book', 
        color: '#5DADE2' 
      },
      [ExpenseCategory.BILLS_RECHARGES]: { 
        label: 'Bills & Recharges', 
        icon: 'smartphone', 
        color: '#BB8FCE' 
      },
      [ExpenseCategory.TRANSFER]: { 
        label: 'Transfer', 
        icon: 'arrow-right', 
        color: '#85929E' 
      },
      [ExpenseCategory.INVESTMENT]: { 
        label: 'Investment', 
        icon: 'trending-up', 
        color: '#52BE80' 
      },
      [ExpenseCategory.OTHER]: { 
        label: 'Other', 
        icon: 'more-horizontal', 
        color: '#95A5A6' 
      },
    };
    
    return metadata[category];
  }
}