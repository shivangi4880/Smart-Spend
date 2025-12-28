import { View, Button, Text } from 'react-native';
import { useAppStore } from '../store/appStore';

export const MonthSelector = () => {
  const { selectedMonth, setSelectedMonth } = useAppStore();

  const prevMonth = () => {
    setSelectedMonth({
      year: selectedMonth.month === 0 ? selectedMonth.year - 1 : selectedMonth.year,
      month: (selectedMonth.month + 11) % 12,
    });
  };

  const nextMonth = () => {
    setSelectedMonth({
      year: selectedMonth.month === 11 ? selectedMonth.year + 1 : selectedMonth.year,
      month: (selectedMonth.month + 1) % 12,
    });
  };

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <Button title="◀" onPress={prevMonth} />
      <Text>
        {selectedMonth.month + 1}/{selectedMonth.year}
      </Text>
      <Button title="▶" onPress={nextMonth} />
    </View>
  );
};
