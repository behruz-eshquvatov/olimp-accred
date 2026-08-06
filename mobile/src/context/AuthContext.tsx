import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { Platform, Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useAppStore } from '../store/useAppStore';
import { database } from '../database';

interface AuthContextType {
  userToken: string | null;
  isLoading: boolean;
  login: (token: string, user?: any) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  userToken: null,
  isLoading: true,
  login: async () => {},
  logout: async () => {},
});

const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'user_info';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userToken, setUserToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [unsyncedLogsWarning, setUnsyncedLogsWarning] = useState(false);

  // Helper for cross-platform secure storage
  const setStorageItemAsync = async (key: string, value: string) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.error('Local storage is unavailable:', e);
      }
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  };

  const getStorageItemAsync = async (key: string) => {
    if (Platform.OS === 'web') {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        console.error('Local storage is unavailable:', e);
        return null;
      }
    } else {
      return await SecureStore.getItemAsync(key);
    }
  };

  const deleteStorageItemAsync = async (key: string) => {
    if (Platform.OS === 'web') {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error('Local storage is unavailable:', e);
      }
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  };

  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await getStorageItemAsync(TOKEN_KEY);
        const userStr = await getStorageItemAsync(USER_KEY);
        if (userStr) {
          try {
            const userObj = JSON.parse(userStr);
            useAppStore.getState().setUserInfo(userObj);
          } catch (e) {}
        }
        if (token) {
          setUserToken(token);
        }
      } catch (error) {
        console.error('Failed to load token:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadToken();
  }, []);

  const login = async (token: string, user?: any) => {
    try {
      await setStorageItemAsync(TOKEN_KEY, token);
      if (user) {
        await setStorageItemAsync(USER_KEY, JSON.stringify(user));
        useAppStore.getState().setUserInfo(user);
      }
      setUserToken(token);
    } catch (error) {
      console.error('Failed to save token:', error);
    }
  };

  const doActualLogout = async () => {
    try {
      await deleteStorageItemAsync(TOKEN_KEY);
      await deleteStorageItemAsync(USER_KEY);
      useAppStore.getState().resetState();
      await database.write(async () => {
        await database.unsafeResetDatabase();
      });
      setUserToken(null);
    } catch (error) {
      console.error('Failed to process logout:', error);
    }
  };

  const logout = async () => {
    const pendingLogsCount = useAppStore.getState().pendingLogsCount;
    setUnsyncedLogsWarning(pendingLogsCount > 0);
    setLogoutModalVisible(true);
  };

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await doActualLogout();
  };

  const handleCancelLogout = () => {
    setLogoutModalVisible(false);
  };

  return (
    <AuthContext.Provider value={{ userToken, isLoading, login, logout }}>
      {children}
      <Modal
        visible={logoutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelLogout}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {unsyncedLogsWarning && (
              <Text style={styles.modalTitle}>
                Unsynced Logs Warning
              </Text>
            )}
            <Text style={styles.modalMessage}>
              {unsyncedLogsWarning 
                ? `You have ${useAppStore.getState().pendingLogsCount} offline scan logs that haven't been synced to the server. Logging out now will permanently delete them.\n\nPlease tap the Sync button first.`
                : 'Are you sure you want to log out?'}
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelLogout} activeOpacity={0.8}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.destructiveBtn} onPress={handleConfirmLogout} activeOpacity={0.8}>
                <Text style={styles.destructiveBtnText}>
                  {unsyncedLogsWarning ? 'Logout anyway' : 'Log Out'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </AuthContext.Provider>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '85%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    fontWeight: '500',
    color: '#334155',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  destructiveBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    alignItems: 'center',
  },
  destructiveBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
