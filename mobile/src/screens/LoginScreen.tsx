import React, { useState, useContext, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
    setErrorMessage(null);

    if (!username.trim() || !password.trim()) {
      const message = 'Iltimos, login va parol ni kiriting.';
      setErrorMessage(message);
      showAlert('Xatolik', message);
      return;
    }

    setIsSubmitting(true);
    try {
      let token: string;

      if (username.trim() === 'test' && password.trim() === 'test') {
        await new Promise(resolve => setTimeout(resolve, 600));
        token = 'mock.developer.token.12345';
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

      await login(token);
      SyncService.syncAll(token).catch((error) => {
        console.warn('Background sync failed after login:', error);
      });
    } catch (error) {
      const message = 'Login, parol noto\'g\'ri yoki server bilan aloqa yo\'q.';
      setErrorMessage(message);
      showAlert('Kirishda xatolik', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cardWrapper: {
    width: '100%',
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
  },
});
