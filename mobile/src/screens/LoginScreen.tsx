import React, { useState, useContext, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
<<<<<<< HEAD
  Animated,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Chip,
  Surface,
  useTheme,
} from 'react-native-paper';
import { User, Lock, ArrowRight, QrCode, Sparkles, ShieldCheck } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { SyncService } from '../services/SyncService';
import { Colors } from '../theme/colors';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const showAlert = (title: string, message: string) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
};
=======
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User, Lock, ArrowRight } from 'lucide-react-native';
import { AuthContext } from '../context/AuthContext';
import { SyncService } from '../services/SyncService';
import { Colors } from '../theme/colors';
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49

export const LoginScreen = () => {
  const theme = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [focusedInput, setFocusedInput] = useState<'user' | 'pass' | null>(null);

  const { login } = useContext(AuthContext);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 25,
        bounciness: 8,
      }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(btnScale, {
      toValue: 0.94,
      useNativeDriver: true,
      speed: 60,
      bounciness: 12,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(btnScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 60,
      bounciness: 10,
    }).start();
  };

  const handleLogin = async () => {
<<<<<<< HEAD
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
      const message = 'Iltimos, login va parol ni kiriting.';
      setErrorMessage(message);
      showAlert('Xatolik', message);
=======
    const user = username.trim().toLowerCase();
    const pass = password.trim();

    if (!user || !pass) {
      Alert.alert('Error', 'Please enter username and password.');
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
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
<<<<<<< HEAD
      let token: string;

      if (username.trim() === 'test' && password.trim() === 'test') {
        await new Promise(resolve => setTimeout(resolve, 600));
        token = 'mock.developer.token.12345';
=======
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
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
      } else {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: username.trim(),
            password: password.trim(),
          }),
        });

        if (!response.ok) throw new Error('Invalid credentials');

        const data = await response.json();
        if (!data.access_token) throw new Error('No token returned');
        token = data.access_token;
      }
<<<<<<< HEAD

      await login(token);
      SyncService.syncAll(token).catch((error) => {
        console.warn('Background sync failed after login:', error);
      });
    } catch (error) {
      const message = 'Login, parol noto\'g\'ri yoki server bilan aloqa yo\'q.';
      setErrorMessage(message);
      showAlert('Kirishda xatolik', message);
=======
    } catch (e: any) {
      Alert.alert('Login Failed', e.message || 'Check network connection and try again.');
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
<<<<<<< HEAD
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Card mode="elevated" style={styles.card}>
            <Card.Content>
              <View style={styles.headerContainer}>
                <Surface style={styles.primaryBadge} elevation={1}>
                  <QrCode size={36} color={theme.colors.primary} />
                </Surface>

                <Chip
                  icon={() => <Sparkles size={13} color={theme.colors.primary} />}
                  style={styles.chip}
                  textStyle={styles.chipText}
                >
                  MD3 ACCREDITATION 2026
                </Chip>

                <Text variant="headlineMedium" style={styles.title}>
                  PRESIDENT OLIMP
                </Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  Access & Control Operator Station
                </Text>
              </View>

              <Text
                variant="bodyMedium"
                style={[styles.instruction, { color: theme.colors.onSurfaceVariant }]}
              >
                Tizimga kirish uchun ma'lumotlarni kiriting
              </Text>

              <TextInput
                mode="outlined"
                label="Foydalanuvchi nomi"
                value={username}
                onChangeText={setUsername}
                onFocus={() => setFocusedInput('user')}
                onBlur={() => setFocusedInput(null)}
                autoCapitalize="none"
                autoCorrect={false}
                left={<TextInput.Icon icon={() => (
                  <User
                    size={20}
                    color={focusedInput === 'user' ? theme.colors.primary : theme.colors.onSurfaceVariant}
                  />
                )} />}
                style={styles.textInput}
                outlineColor={theme.colors.outlineVariant}
                activeOutlineColor={theme.colors.primary}
              />

              <TextInput
                mode="outlined"
                label="Parol"
                value={password}
                onChangeText={setPassword}
                onFocus={() => setFocusedInput('pass')}
                onBlur={() => setFocusedInput(null)}
                secureTextEntry
                left={<TextInput.Icon icon={() => (
                  <Lock
                    size={20}
                    color={focusedInput === 'pass' ? theme.colors.primary : theme.colors.onSurfaceVariant}
                  />
                )} />}
                style={styles.textInput}
                outlineColor={theme.colors.outlineVariant}
                activeOutlineColor={theme.colors.primary}
              />

              {errorMessage ? (
                <Surface style={styles.errorBanner} elevation={0}>
                  <Text variant="bodySmall" style={styles.errorText}>
                    {errorMessage}
                  </Text>
                </Surface>
              ) : null}

              <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                <Button
                  mode="contained"
                  onPress={handleLogin}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  contentStyle={styles.buttonContent}
                  style={styles.button}
                  icon={() => !isSubmitting ? <ArrowRight size={18} color={theme.colors.onPrimary} /> : undefined}
                >
                  TIZIMGA KIRISH
                </Button>
              </Animated.View>

              <View style={styles.securityFooter}>
                <ShieldCheck size={14} color={theme.colors.onSurfaceVariant} />
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginLeft: 6 }}>
                  Material Design 3 • Secure DB Sync
                </Text>
              </View>
            </Card.Content>
          </Card>
        </Animated.View>
=======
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
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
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
  cardWrapper: {
    width: '100%',
<<<<<<< HEAD
    maxWidth: 420,
  },
  card: {
    borderRadius: 28,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  primaryBadge: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: Colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  chip: {
    marginBottom: 10,
    backgroundColor: Colors.secondaryContainer,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: Colors.onSecondaryContainer,
  },
  title: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  instruction: {
    marginBottom: 20,
    textAlign: 'center',
    fontWeight: '500',
  },
  textInput: {
    marginBottom: 16,
  },
  errorBanner: {
    backgroundColor: Colors.status.denied.container,
    borderWidth: 1,
    borderColor: Colors.status.denied.accent,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorText: {
    color: Colors.status.denied.onContainer,
    fontWeight: '700',
    textAlign: 'center',
  },
  button: {
    borderRadius: 28,
    marginTop: 8,
  },
  buttonContent: {
    height: 56,
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
=======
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
>>>>>>> 5b19dfca4071d5e273a511fe9d0bd8353ff98a49
  },
});
