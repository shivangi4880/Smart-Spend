import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { SmsPermissionService } from '../src/services/permissions/SmsPermissionsServices';

export default function HomeScreen() {
  const router = useRouter();
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkPermission();
  }, []);

  const checkPermission = async () => {
    try {
      const granted = await SmsPermissionService.checkSmsPermission();
      setHasPermission(granted);
    } catch (error) {
      console.error('Error checking permission:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermission = async () => {
    try {
      const granted = await SmsPermissionService.requestSmsPermission();
      setHasPermission(granted);
      
      if (granted) {
        Alert.alert('Success', 'SMS permission granted! You can now sync your transactions.');
      } else {
        Alert.alert('Permission Denied', 'SMS permission is required to automatically track expenses.');
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      Alert.alert('Error', 'Failed to request permission');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar style="auto" />
      
      <View style={styles.header}>
        <Text style={styles.title}>Expense Tracker</Text>
        <Text style={styles.subtitle}>Smart SMS-based expense management</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Getting Started</Text>
        <Text style={styles.cardText}>
          This app automatically tracks your expenses by reading transaction SMS from payment apps like Paytm, PhonePe, and Google Pay.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>SMS Permission</Text>
        <Text style={styles.cardText}>
          Status: {hasPermission ? '✅ Granted' : '❌ Not Granted'}
        </Text>
        
        {!hasPermission && (
          <TouchableOpacity 
            style={styles.button}
            onPress={requestPermission}
          >
            <Text style={styles.buttonText}>Grant SMS Permission</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Features</Text>
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>📱 Automatic SMS reading</Text>
          <Text style={styles.featureItem}>💳 Transaction categorization</Text>
          <Text style={styles.featureItem}>📊 Expense analytics</Text>
          <Text style={styles.featureItem}>🔒 Privacy-focused (local storage)</Text>
          <Text style={styles.featureItem}>⚡ Background sync</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Privacy & Security</Text>
        <Text style={styles.cardText}>
          • All data is stored locally on your device{'\n'}
          • Only financial SMS are processed{'\n'}
          • No data is sent to external servers{'\n'}
          • You can delete transactions anytime
        </Text>
      </View>

      {hasPermission && (
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]}
          onPress={() => Alert.alert('Coming Soon', 'Sync functionality will be implemented next')}
        >
          <Text style={styles.buttonText}>Sync Transactions</Text>
        </TouchableOpacity>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🧪 Testing</Text>
        <Text style={styles.cardText}>
          Run comprehensive tests to verify all components are working correctly.
        </Text>
        <TouchableOpacity 
          style={[styles.button, styles.testButton]}
          onPress={() => router.push('/test')}
        >
          <Text style={styles.buttonText}>Open Test Suite</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6200ee',
    padding: 24,
    paddingTop: 60,
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e0e0',
  },
  loadingText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  card: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  cardText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
  },
  featureList: {
    marginTop: 8,
  },
  featureItem: {
    fontSize: 16,
    lineHeight: 28,
    color: '#666',
  },
  button: {
    backgroundColor: '#6200ee',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'center',
  },
  primaryButton: {
    margin: 16,
    marginBottom: 32,
  },
  testButton: {
    backgroundColor: '#03dac6',
    marginTop: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});