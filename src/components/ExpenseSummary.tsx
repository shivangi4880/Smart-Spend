import { View, Text, StyleSheet } from 'react-native';

interface Props {
  totalExpense: number;
  totalIncome: number;
}

export const ExpenseSummary = ({ totalExpense, totalIncome }: Props) => {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.label}>Expense</Text>
        <Text style={[styles.value, { color: '#E53935' }]}>
          ₹{totalExpense.toFixed(2)}
        </Text>
      </View>

      <View>
        <Text style={styles.label}>Income</Text>
        <Text style={[styles.value, { color: '#43A047' }]}>
          ₹{totalIncome.toFixed(2)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 16,
  },
  label: { color: '#777' },
  value: { fontSize: 18, fontWeight: 'bold' },
});
