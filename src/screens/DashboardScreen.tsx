import { ScrollView } from 'react-native';
import { useTransactions } from '../hooks/useTransactions';
import { ExpenseSummary } from '../components/ExpenseSummary';
import { CategoryPieChart } from '../components/CategoryPieChart';
import { MonthSelector } from '../components/MonthSelector';

export const DashboardScreen = () => {
  const { getTotalExpense, getTotalIncome } = useTransactions();

  return (
    <ScrollView style={{ padding: 16 }}>
      <MonthSelector />
      <ExpenseSummary
        totalExpense={getTotalExpense()}
        totalIncome={getTotalIncome()}
      />
      <CategoryPieChart />
    </ScrollView>
  );
};
