import React, { useContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
<<<<<<< HEAD
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
=======
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { createNavigationContainerRef, NavigationContainer } from '@react-navigation/native';
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PaperProvider, ActivityIndicator } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, AuthContext } from './src/context/AuthContext';
import { LoginScreen } from './src/screens/LoginScreen';
import { ZoneSelectionScreen } from './src/screens/ZoneSelectionScreen';
import { CameraScannerScreen } from './src/screens/CameraScannerScreen';
import { ScanHistoryScreen } from './src/screens/ScanHistoryScreen';
import { DeviceSettingsScreen } from './src/screens/DeviceSettingsScreen';
import { SyncService } from './src/services/SyncService';
<<<<<<< HEAD
import { appTheme } from './src/theme/paperTheme';
=======
import { useAppStore } from './src/store/useAppStore';

import { BottomNav } from './src/components/BottomNav';

export const navigationRef = createNavigationContainerRef();
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  const { userToken, isLoading } = useContext(AuthContext);

  // Offline Sync & Presence Heartbeat Daemons
  useEffect(() => {
    if (!userToken) return;

    SyncService.updatePendingLogsCount();

    // 1. Dedicated 6s Presence Heartbeat
    const pingHeartbeat = () => {
      const currentZone = useAppStore.getState().activeZone;
      SyncService.pingPresence(userToken, currentZone?.id);
    };
    pingHeartbeat();
    const pingInterval = setInterval(pingHeartbeat, 6000);

    // 2. Background Sync Logs Timer (15s)
    const syncInterval = setInterval(async () => {
      try {
        await SyncService.uploadLogs(userToken);
        await SyncService.updatePendingLogsCount();
      } catch (e) {
        // Ignore network errors during silent background sync
      }
    }, 15000);

    return () => {
      clearInterval(pingInterval);
      clearInterval(syncInterval);
    };
  }, [userToken]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <View style={{ flex: 1 }}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
          {userToken == null ? (
            <Stack.Screen name="Login" component={LoginScreen} />
          ) : (
            <>
              <Stack.Screen name="Home" component={ZoneSelectionScreen} />
              <Stack.Screen name="Scanner" component={CameraScannerScreen} />
              <Stack.Screen name="History" component={ScanHistoryScreen} />
              <Stack.Screen name="Settings" component={DeviceSettingsScreen} />
            </>
          )}
        </Stack.Navigator>
        {userToken != null && <BottomNav />}
      </View>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={appTheme}>
        <AuthProvider>
          <RootNavigator />
          <StatusBar style="dark" />
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
