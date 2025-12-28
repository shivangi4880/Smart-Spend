import { Stack } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#fff' },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{
          title: 'Home',
        }}
      />
      <Stack.Screen 
        name="test" 
        options={{
          title: 'Test Suite',
          presentation: 'card',
        }}
      />
    </Stack>
  );
}