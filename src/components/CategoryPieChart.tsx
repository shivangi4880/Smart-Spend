import { View, Text } from 'react-native';
import { useCategoryStats } from '../hooks/useCategoryStats';

export const CategoryPieChart = () => {
  const { getExpenseDistribution } = useCategoryStats();
  const data = getExpenseDistribution();

  return (
    <View>
      <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
        Category Breakdown
      </Text>

      {data.map((item) => (
        <Text key={item.name}>
          {item.name}: ₹{item.value.toFixed(2)}
        </Text>
      ))}
    </View>
  );
};
