import { ScrollView, Text } from 'react-native';
import { useCategoryStats } from '../hooks/useCategoryStats';

export const CategoriesScreen = () => {
  const { categoryBreakdown } = useCategoryStats();

  return (
    <ScrollView style={{ padding: 16 }}>
      {categoryBreakdown.map((c) => (
        <Text key={c.category}>
          {c.category}: ₹{c.total.toFixed(2)} ({c.count})
        </Text>
      ))}
    </ScrollView>
  );
};
