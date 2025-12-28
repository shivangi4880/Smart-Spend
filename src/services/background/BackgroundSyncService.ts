import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { TransactionService } from '../TransactionService';

const BACKGROUND_SYNC_TASK = 'background-sms-sync';

TaskManager.defineTask(BACKGROUND_SYNC_TASK, async () => {
  try {
    const transactionService = new TransactionService();
    const result = await transactionService.syncTransactions(7); // Last 7 days
    
    console.log('Background sync completed:', result);
    
    return result.successful > 0 
      ? BackgroundFetch.BackgroundFetchResult.NewData
      : BackgroundFetch.BackgroundFetchResult.NoData;
  } catch (error) {
    console.error('Background sync error:', error);
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export class BackgroundSyncService {
  static async registerBackgroundSync() {
    try {
      await BackgroundFetch.registerTaskAsync(BACKGROUND_SYNC_TASK, {
        minimumInterval: 60 * 60, // 1 hour
        stopOnTerminate: false,
        startOnBoot: true,
      });
      
      console.log('Background sync registered');
    } catch (error) {
      console.error('Failed to register background sync:', error);
    }
  }

  static async unregisterBackgroundSync() {
    try {
      await BackgroundFetch.unregisterTaskAsync(BACKGROUND_SYNC_TASK);
      console.log('Background sync unregistered');
    } catch (error) {
      console.error('Failed to unregister background sync:', error);
    }
  }

  static async checkBackgroundSyncStatus() {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_SYNC_TASK);
    return isRegistered;
  }
}
