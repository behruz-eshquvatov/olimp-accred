import React, { useContext, useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Home, History, Settings, LogOut } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { Colors } from '../theme/colors';
import { navigationRef } from '../../App';

export const BottomNav = () => {
  const { logout } = useContext(AuthContext);
  const [currentRoute, setCurrentRoute] = useState('Home');

  useEffect(() => {
    const updateRoute = () => {
      if (navigationRef.isReady()) {
        const route = navigationRef.getCurrentRoute() as any;
        if (route) {
          setCurrentRoute(route.name);
        }
      }
    };

    updateRoute();
    const unsubscribe = navigationRef.addListener('state', updateRoute);
    return unsubscribe;
  }, []);

  const navigateTo = (name: string) => {
    if (currentRoute !== name) {
      setCurrentRoute(name);
      if (navigationRef.isReady()) {
        navigationRef.navigate(name as never);
      }
    }
  };

  if (currentRoute === 'Scanner' || currentRoute === 'Login') {
    return null;
  }

  return (
    <View style={styles.bottomNavContainer}>
      <View style={styles.navRow}>
        <TouchableOpacity 
          style={styles.navColumn} 
          activeOpacity={0.8}
          onPress={() => navigateTo('Home')}
        >
          {currentRoute === 'Home' ? (
            <LinearGradient
              colors={[Colors.primary, '#1E4E6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activeSquare}
            >
              <Home size={22} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
          ) : (
            <Home size={22} color="#94A3B8" strokeWidth={1.8} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navColumn} 
          activeOpacity={0.8}
          onPress={() => navigateTo('History')}
        >
          {currentRoute === 'History' ? (
            <LinearGradient
              colors={[Colors.primary, '#1E4E6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activeSquare}
            >
              <History size={22} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
          ) : (
            <History size={22} color="#94A3B8" strokeWidth={1.8} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navColumn} 
          activeOpacity={0.8}
          onPress={() => navigateTo('Settings')}
        >
          {currentRoute === 'Settings' ? (
            <LinearGradient
              colors={[Colors.primary, '#1E4E6B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.activeSquare}
            >
              <Settings size={22} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
          ) : (
            <Settings size={22} color="#94A3B8" strokeWidth={1.8} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.navColumn} 
          activeOpacity={0.8} 
          onPress={logout}
        >
          <LogOut size={22} color="#EF4444" strokeWidth={1.8} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavContainer: {
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    paddingBottom: 20,
    height: 80,
    justifyContent: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 4,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  navColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  activeSquare: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
