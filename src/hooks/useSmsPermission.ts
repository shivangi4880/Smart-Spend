import { useEffect, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import { useAppStore } from '../store/appStore';
import { SmsPermissionService } from '../services/permissions/SmsPermissionsServices';

export const useSmsPermission = () => {
  const { permissions, setPermissions } = useAppStore();
  const [isChecking, setIsChecking] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  /**
   * Check if SMS permission is granted
   */
  const checkPermission = useCallback(async () => {
    if (Platform.OS !== 'android') {
      setPermissions({
        smsPermission: false,
        hasRequestedPermission: false,
      });
      return false;
    }

    setIsChecking(true);
    try {
      const granted = await SmsPermissionService.checkSmsPermission();
      setPermissions({ smsPermission: granted });
      return granted;
    } catch (error) {
      console.error('Error checking SMS permission:', error);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, [setPermissions]);

  /**
   * Request SMS permission
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      console.warn('SMS permission is only available on Android');
      return false;
    }

    setIsRequesting(true);
    try {
      const granted = await SmsPermissionService.requestSmsPermission();
      setPermissions({
        smsPermission: granted,
        hasRequestedPermission: true,
      });
      return granted;
    } catch (error) {
      console.error('Error requesting SMS permission:', error);
      setPermissions({ hasRequestedPermission: true });
      return false;
    } finally {
      setIsRequesting(false);
    }
  }, [setPermissions]);

  /**
   * Check if platform supports SMS reading
   */
  const isPlatformSupported = useCallback(() => {
    return Platform.OS === 'android';
  }, []);

  /**
   * Get permission status message
   */
  const getPermissionMessage = useCallback(() => {
    if (!isPlatformSupported()) {
      return 'SMS reading is only available on Android devices. Please use manual entry on iOS.';
    }

    if (permissions.smsPermission) {
      return 'SMS permission granted. Transactions will be automatically tracked.';
    }

    if (permissions.hasRequestedPermission) {
      return 'SMS permission denied. Please enable it in Settings to use automatic tracking.';
    }

    return 'SMS permission is required to automatically track your expenses from payment apps.';
  }, [permissions, isPlatformSupported]);

  /**
   * Check permission on mount
   */
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    hasPermission: permissions.smsPermission,
    hasRequested: permissions.hasRequestedPermission,
    isChecking,
    isRequesting,
    isPlatformSupported: isPlatformSupported(),
    checkPermission,
    requestPermission,
    getPermissionMessage,
  };
};