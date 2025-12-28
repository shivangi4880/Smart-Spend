import { PermissionsAndroid, Platform } from 'react-native';

export class SmsPermissionService {
  static async requestSmsPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      console.warn('SMS reading is only available on Android');
      return false;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        {
          title: 'SMS Permission Required',
          message: 'This app needs access to your SMS messages to automatically track expenses from payment apps.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.error('Permission error:', err);
      return false;
    }
  }

  static async checkSmsPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    
    const result = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.READ_SMS
    );
    return result;
  }
}