import { FlatList } from 'react-native';
import { useTransactions } from '../hooks/useTransactions';
import { TransactionCard } from '../components/TransactionCard';

export const TransactionsScreen = () => {
  const { transactions } = useTransactions();

  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={transactions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TransactionCard transaction={item} />
      )}
    />
  );
};
