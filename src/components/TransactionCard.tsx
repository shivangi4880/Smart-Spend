import { View, Text, StyleSheet } from 'react-native';
import { StoredTransaction, TransactionType } from '../types';

interface Props {
  transaction: StoredTransaction;
}

export const TransactionCard = ({ transaction }: Props) => {
  const isDebit = transaction.transactionType === TransactionType.DEBIT;

  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.merchant}>
          {transaction.merchant || 'Unknown Merchant'}
        </Text>
        <Text style={styles.date}>
          {transaction.date.toDateString()}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          { color: isDebit ? '#E53935' : '#43A047' },
        ]}
      >
        {isDebit ? '-' : '+'}₹{transaction.amount.toFixed(2)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    elevation: 2,
  },
  merchant: { fontSize: 16, fontWeight: '600' },
  date: { fontSize: 12, color: '#666' },
  amount: { fontSize: 16, fontWeight: 'bold' },
});
