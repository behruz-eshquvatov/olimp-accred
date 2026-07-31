import React, { useState, useContext } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Lock, ArrowRight } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { SyncService } from '../services/SyncService';
import { Colors } from '../theme/colors';

export const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    const user = username.trim().toLowerCase();
    const pass = password.trim();

    if (!user || !pass) {
      Alert.alert('Error', 'Please enter username and password.');
      return;
    }

    setIsSubmitting(true);

    // 1. Offline Development/Demo Bypass Mode
    if (user === 'test' && pass === 'test') {
      try {
        // Login immediately, seed offline data in background
        await login('demo-token', {
          id: 'test-operator-id',
          username: 'test',
          fullName: 'Test Operator (Offline Mode)',
          role: 'SUPER_ADMIN'
        });
        // Seed offline package after entering app (non-blocking)
        SyncService.downloadOfflinePackage('demo-token').catch(() => {});
      } catch (err: any) {
        Alert.alert('Offline Seeding Error', err.message || 'Failed to initialize local database.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // 2. Regular API Authenticated Login
    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL;
      if (!apiUrl || apiUrl.startsWith('undefined')) {
        throw new Error(
          'EXPO_PUBLIC_API_URL environment variable is not configured. ' +
          'Standalone builds do not include local .env files automatically. ' +
          'Please set it in your EAS build settings, or log in with the default credentials (test/test) to run offline.'
        );
      }

      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
          clientType: 'MOBILE',
        }),
      });

      if (!response.ok) throw new Error('Invalid credentials');
      
      const data = await response.json();
      if (data.access_token) {
        // ✅ Login immediately — user enters the app right away
        await login(data.access_token, data.user);
        // 🔄 Sync database in background (non-blocking)
        SyncService.syncAll(data.access_token).catch(() => {});
      } else {
        throw new Error('No token returned');
      }
    } catch (e: any) {
      Alert.alert('Login Failed', e.message || 'Check network connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Decorative Gradient Ellipses */}
      <LinearGradient
        colors={['rgba(41, 114, 148, 0.45)', 'rgba(41, 114, 148, 0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.ellipseTopLeft}
      />
      <LinearGradient
        colors={['rgba(59, 130, 246, 0.35)', 'rgba(15, 23, 42, 0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.ellipseBottomRight}
      />
      <LinearGradient
        colors={['rgba(41, 114, 148, 0.25)', 'transparent']}
        start={{ x: 0.5, y: 0.5 }}
        end={{ x: 1, y: 1 }}
        style={styles.ellipseCenterRight}
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.formContainer}>
          <View style={styles.headerContainer}>
            <Image 
              source={require('../../assets/logo.png')} 
              style={styles.logoImage} 
            />
          </View>

          <View style={styles.inputGroup}>
            <User size={16} color="#64748B" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#94A3B8"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Lock size={16} color="#64748B" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, isSubmitting && styles.buttonDisabled]} 
            onPress={handleLogin}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <View style={styles.buttonRow}>
                <Text style={styles.buttonText}>Sign in</Text>
                <ArrowRight size={14} color="#FFFFFF" style={{ marginLeft: 6 }} />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // Slightly lighter slate dark background
    position: 'relative',
    overflow: 'hidden',
  },
  ellipseTopLeft: {
    position: 'absolute',
    top: -70,
    left: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  ellipseBottomRight: {
    position: 'absolute',
    bottom: -90,
    right: -70,
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  ellipseCenterRight: {
    position: 'absolute',
    top: '35%',
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    zIndex: 10,
  },
  formContainer: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 8,
  },
  logoImage: {
    width: 200,
    height: 55,
    resizeMode: 'contain',
  },
  inputGroup: {
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '400',
  },
  button: {
    marginTop: 8,
    height: 44,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
