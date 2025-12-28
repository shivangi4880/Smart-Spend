import { View, Text } from 'react-native';
import { PermissionPrompt } from '../components/PermissionPrompt';

export const SettingsScreen = () => {
  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>
        Settings
      </Text>
      <PermissionPrompt />
    </View>
  );
};
