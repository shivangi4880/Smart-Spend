import { View, Text, Button } from 'react-native';
import { useSmsPermission } from '../hooks/useSmsPermission';

export const OnboardingScreen = () => {
  const { requestPermission } = useSmsPermission();

  return (
    <View style={{ padding: 24, justifyContent: 'center', flex: 1 }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 12 }}>
        Welcome to Expense Tracker
      </Text>
      <Text style={{ marginBottom: 20 }}>
        We automatically track expenses from payment SMS messages.
      </Text>
      <Button title="Enable SMS Tracking" onPress={requestPermission} />
    </View>
  );
};
