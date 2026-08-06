import React, { useContext, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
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
import { appTheme } from './src/theme/paperTheme';

const Stack = createNativeStackNavigator();

const RootNavigator = () => {
  const { userToken, isLoading } = useContext(AuthContext);

  // Offline Sync Daemon: Run background check every 30 seconds when logged in
  useEffect(() => {
    if (!userToken) return;

    // Run initial counter check on mount
    SyncService.updatePendingLogsCount();

    const interval = setInterval(async () => {
      try {
        await SyncService.uploadLogs(userToken);
        await SyncService.updatePendingLogsCount();
      } catch (e) {
        // Ignore network errors during silent background sync
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [userToken]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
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
