import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CategoryEngine, ExpenseCategory } from '../src/services/categorization/CategoryEngine';
import { DatabaseService } from '../src/database/DatabaseService';
import { Formatters } from '../src/utils/formatters';
import { DateHelpers } from '../src/utils/dateHelpers';
import { TransactionParser } from '../src/services/parser/TransactionParser';

export default function WebTestScreen() {
  const [logs, setLogs] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${timestamp}] ${emoji} ${message}`, ...prev]);
  };

  const clearLogs = () => setLogs([]);

  // Test 1: Categorization
  const testCategorization = () => {
    addLog('Testing categorization engine...');

    const testCases = [
      { merchant: 'Zomato', expected: ExpenseCategory.FOOD_DINING },
      { merchant: 'BigBasket', expected: ExpenseCategory.GROCERIES },
      { merchant: 'Uber', expected: ExpenseCategory.TRANSPORT },
      { merchant: 'Amazon', expected: ExpenseCategory.SHOPPING },
      { merchant: 'Netflix', expected: ExpenseCategory.ENTERTAINMENT },
      { merchant: 'Apollo Hospital', expected: ExpenseCategory.HEALTHCARE },
      { merchant: 'Airtel', expected: ExpenseCategory.BILLS_RECHARGES },
    ];

    let passedTests = 0;

    testCases.forEach(({ merchant, expected }) => {
      const mockTransaction: any = {
        merchant,
        rawMessage: `Paid to ${merchant}`,
      };

      const category = CategoryEngine.categorizeTransaction(mockTransaction);
      const metadata = CategoryEngine.getCategoryMetadata(category);

      if (category === expected) {
        addLog(`✓ ${merchant} → ${metadata.label}`, 'success');
        passedTests++;
      } else {
        addLog(`✗ ${merchant} → ${metadata.label} (expected ${expected})`, 'error');
      }
    });

    addLog(`Categorization: ${passedTests}/${testCases.length} tests passed`, 
           passedTests === testCases.length ? 'success' : 'error');
  };

  // Test 2: Database
  const testDatabase = async () => {
    setIsLoading(true);
    addLog('Testing database operations...');

    try {
      const dbService = DatabaseService.getInstance();
      
      // Test inserting a transaction
      const mockTransaction: any = {
        id: `test-${Date.now()}`,
        amount: 500,
        merchant: 'Test Merchant',
        transactionType: 'debit',
        date: new Date(),
        rawMessage: 'Test transaction',
        source: 'TEST',
      };

      await dbService.insertTransaction(mockTransaction, ExpenseCategory.OTHER);
      addLog('✓ Inserted test transaction', 'success');

      // Test retrieving transactions
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const transactions = await dbService.getTransactions(thirtyDaysAgo, new Date());
      addLog(`✓ Retrieved ${transactions.length} transactions`, 'success');

      // Test category totals
      const categoryTotals = await dbService.getCategoryTotals(thirtyDaysAgo, new Date());
      addLog(`✓ Calculated totals for ${categoryTotals.length} categories`, 'success');

      // Clean up test transaction
      await dbService.deleteTransaction(mockTransaction.id);
      addLog('✓ Deleted test transaction', 'success');

      addLog('Database tests completed successfully', 'success');
    } catch (error) {
      addLog(`Database error: ${error}`, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Test 3: Utilities
  const testUtilities = () => {
    addLog('Testing utility functions...');

    // Test formatters
    const amount = 1234.56;
    addLog(`Format Currency: ${Formatters.formatCurrency(amount)}`);
    addLog(`Format Indian Number: ${Formatters.formatIndianNumber(100000)}`);
    addLog(`Format Percentage: ${Formatters.formatPercentage(45.67)}`);
    addLog(`Format Merchant: ${Formatters.formatMerchantName('test merchant')}`);

    // Test date helpers
    const today = new Date();
    addLog(`Today: ${DateHelpers.formatDate(today)}`);
    addLog(`Relative: ${DateHelpers.getRelativeDateString(today)}`);
    addLog(`Month: ${DateHelpers.getMonthName(today)}`);

    const monthRange = DateHelpers.getCurrentMonthRange();
    addLog(`Month Range: ${DateHelpers.formatDate(monthRange.startDate)} to ${DateHelpers.formatDate(monthRange.endDate)}`);

    addLog('Utility tests completed', 'success');
  };

  // Test 4: SMS Parser (Mock Data)
  const testParser = () => {
    addLog('Testing transaction parser with mock SMS...');

    const mockSMS = [
      {
        _id: '1',
        address: 'PAYTM',
        body: 'Rs.500 paid to Zomato on 28-Dec-24. Your Paytm balance is Rs.2500. Txn ID: 123456',
        date: Date.now(),
        read: 1,
      },
      {
        _id: '2',
        address: 'PHONEPE',
        body: 'You paid Rs.1000 to Amazon on PhonePe. UPI Ref: 987654',
        date: Date.now(),
        read: 1,
      },
    ];

    let parsed = 0;

    mockSMS.forEach(sms => {
      const transaction = TransactionParser.parsePaytmSms(sms) || 
                         TransactionParser.parseGenericFinancialSms(sms);
      
      if (transaction) {
        parsed++;
        addLog(`✓ Parsed: ₹${transaction.amount} to ${transaction.merchant}`, 'success');
      }
    });

    addLog(`Successfully parsed ${parsed}/${mockSMS.length} transactions`, 
           parsed === mockSMS.length ? 'success' : 'error');
  };

  // Test 5: Category Metadata
  const testCategoryMetadata = () => {
    addLog('Testing category metadata...');

    const categories = Object.values(ExpenseCategory);
    let success = 0;

    categories.forEach(category => {
      const metadata = CategoryEngine.getCategoryMetadata(category);
      if (metadata.label && metadata.color && metadata.icon) {
        success++;
        addLog(`✓ ${category}: ${metadata.label} (${metadata.color})`);
      } else {
        addLog(`✗ ${category}: Missing metadata`, 'error');
      }
    });

    addLog(`Category metadata: ${success}/${categories.length} complete`, 
           success === categories.length ? 'success' : 'error');
  };

  // Run All Tests
  const runAllTests = async () => {
    clearLogs();
    addLog('=== Starting Web-Compatible Tests ===', 'info');
    
    testCategorization();
    testParser();
    testCategoryMetadata();
    await testDatabase();
    testUtilities();
    
    addLog('=== All Tests Completed ===', 'success');
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Web Test Suite</Text>
        <Text style={styles.subtitle}>Works on all platforms (no native modules)</Text>
      </View>

      <ScrollView style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={runAllTests}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>▶ Run All Tests</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.button}
          onPress={testCategorization}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>1. Test Categorization</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testParser}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>2. Test Parser (Mock)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testCategoryMetadata}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>3. Test Category Metadata</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testDatabase}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>4. Test Database</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={testUtilities}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>5. Test Utilities</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.clearButton]}
          onPress={clearLogs}
        >
          <Text style={styles.buttonText}>Clear Logs</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.logContainer}>
        <View style={styles.logHeader}>
          <Text style={styles.logTitle}>Test Logs</Text>
          {isLoading && <ActivityIndicator size="small" color="#ffffff" />}
        </View>
        
        <ScrollView style={styles.logScroll}>
          {logs.length === 0 ? (
            <Text style={styles.emptyLog}>No logs yet. Run a test to begin.</Text>
          ) : (
            logs.map((log, index) => (
              <Text key={index} style={styles.logText}>
                {log}
              </Text>
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    backgroundColor: '#03dac6',
    padding: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#333333',
  },
  buttonContainer: {
    flex: 1,
    padding: 16,
  },
  button: {
    backgroundColor: '#333333',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#03dac6',
    paddingVertical: 20,
  },
  clearButton: {
    backgroundColor: '#dc3545',
    marginTop: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#444444',
    marginVertical: 16,
  },
  logContainer: {
    backgroundColor: '#000000',
    borderTopWidth: 2,
    borderTopColor: '#333333',
    maxHeight: 300,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  logTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logScroll: {
    padding: 12,
  },
  logText: {
    color: '#00ff00',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  emptyLog: {
    color: '#666666',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
});