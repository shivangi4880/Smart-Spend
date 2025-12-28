import { View, Text, Button } from 'react-native';
import { useSmsPermission } from '../hooks/useSmsPermission';

export const PermissionPrompt = () => {
  const {
    hasPermission,
    requestPermission,
    getPermissionMessage,
    isPlatformSupported,
  } = useSmsPermission();

  if (!isPlatformSupported || hasPermission) return null;

  return (
    <View style={{ padding: 16, backgroundColor: '#FFF3CD' }}>
      <Text>{getPermissionMessage()}</Text>
      <Button title="Grant Permission" onPress={requestPermission} />
    </View>
  );
};
