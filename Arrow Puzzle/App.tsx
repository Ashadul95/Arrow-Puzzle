import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSettingsStore } from './src/store';
import { HomeScreen, GameScreen } from './src/components';

const Stack = createNativeStackNavigator();

export default function App() {
  const isDarkMode = useSettingsStore((state) => state.darkMode);

  useEffect(() => {
    // Initialize settings on app start
    useSettingsStore.getState();
  }, []);

  return (
    <NavigationContainer
      theme={
        isDarkMode
          ? {
              dark: true,
              colors: {
                primary: '#6366f1',
                background: '#111827',
                card: '#1f2937',
                text: '#ffffff',
                border: '#374151',
                notification: '#ef4444',
              },
            }
          : {
              dark: false,
              colors: {
                primary: '#6366f1',
                background: '#ffffff',
                card: '#f3f4f6',
                text: '#000000',
                border: '#e5e7eb',
                notification: '#ef4444',
              },
            }
      }
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: isDarkMode ? '#111827' : '#ffffff',
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            animationTypeForReplace: 'push',
          }}
        />
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
