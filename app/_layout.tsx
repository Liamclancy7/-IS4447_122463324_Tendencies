import { seedIfEmpty } from '@/db/seed';
import { db } from '@/db/client';
import { users } from '@/db/schema';
import { colours } from '@/constants/theme';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { eq } from 'drizzle-orm';
import { Slot } from 'expo-router';
import { createContext, useContext, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export type User = {
  id: number;
  email: string;
};

type AuthContextType = {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  return useContext(AuthContext);
}

function LoginScreen({ setUser }: { setUser: (u: User | null) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const { theme } = useTheme();
  const t = theme.colours;

  const login = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    const result = await db.select().from(users).where(eq(users.email, email.trim()));
    if (result.length === 0 || result[0].passwordHash !== password) {
      setError('Invalid email or password. Please try again.');
      return;
    }
    setUser({ id: result[0].id, email: result[0].email });
  };

  const register = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await db.insert(users).values({ email: email.trim(), passwordHash: password });
      Alert.alert('Account created!', 'You can now log in.', [
        { text: 'OK', onPress: () => setIsRegister(false) },
      ]);
    } catch (e) {
      setError('An account with that email already exists.');
    }
  };

  if (isRegister) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: t.background }]}>
        <View style={styles.inner}>
          <Text style={[styles.logo, { color: t.primary }]}>Tendencies</Text>
          <Text style={[styles.tagline, { color: t.textSecondary }]}>Build better habits every day</Text>

          {error ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={[styles.fieldLabel, { color: t.textSecondary }]}>Email</Text>
          <TextInput
            style={[styles.input, { backgroundColor: t.inputBackground, borderColor: t.border, color: t.textPrimary }]}
            placeholder="your@email.com"
            placeholderTextColor={t.textSecondary}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            accessibilityLabel="Email address"
          />

          <Text style={[styles.fieldLabel, { color: t.textSecondary }]}>Password</Text>
          <TextInput
            style={[styles.input, { backgroundColor: t.inputBackground, borderColor: t.border, color: t.textPrimary }]}
            placeholder="Password"
            placeholderTextColor={t.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            accessibilityLabel="Password"
          />

          <Text style={[styles.fieldLabel, { color: t.textSecondary }]}>Confirm Password</Text>
          <TextInput
            style={[styles.input, { backgroundColor: t.inputBackground, borderColor: t.border, color: t.textPrimary }]}
            placeholder="Confirm password"
            placeholderTextColor={t.textSecondary}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            accessibilityLabel="Confirm password"
          />

          <View style={styles.buttonWrap}>
            <Button title="Create Account" onPress={register} color={t.primary} />
          </View>

          <Text
            style={[styles.link, { color: t.primary }]}
            onPress={() => { setIsRegister(false); setError(''); }}
            accessibilityRole="button"
          >
            Already have an account? Log in
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: t.background }]}>
      <View style={styles.inner}>
        <Text style={[styles.logo, { color: t.primary }]}>Tendencies</Text>
        <Text style={[styles.tagline, { color: t.textSecondary }]}>Build better habits every day</Text>

        {error ? (
          <View style={styles.errorBox} accessibilityRole="alert">
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={[styles.fieldLabel, { color: t.textSecondary }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: t.inputBackground, borderColor: t.border, color: t.textPrimary }]}
          placeholder="your@email.com"
          placeholderTextColor={t.textSecondary}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          accessibilityLabel="Email address"
        />

        <Text style={[styles.fieldLabel, { color: t.textSecondary }]}>Password</Text>
        <TextInput
          style={[styles.input, { backgroundColor: t.inputBackground, borderColor: t.border, color: t.textPrimary }]}
          placeholder="Password"
          placeholderTextColor={t.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          accessibilityLabel="Password"
        />

        <View style={styles.buttonWrap}>
          <Button title="Log In" onPress={login} color={t.primary} />
        </View>

        <Text
          style={[styles.link, { color: t.primary }]}
          onPress={() => { setIsRegister(true); setError(''); }}
          accessibilityRole="button"
        >
          Don't have an account? Register
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, padding: 28, justifyContent: 'center' },
  logo: { fontSize: 38, fontWeight: 'bold', textAlign: 'center', letterSpacing: 1, marginBottom: 6 },
  tagline: { fontSize: 15, textAlign: 'center', marginBottom: 36 },
  errorBox: { backgroundColor: '#FDECEA', borderRadius: 8, padding: 12, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: colours.danger },
  errorText: { color: colours.danger, fontSize: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', marginBottom: 4, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 12, fontSize: 16 },
  buttonWrap: { marginTop: 8, marginBottom: 16 },
  link: { textAlign: 'center', marginTop: 8, fontSize: 14 },
});

export default function RootLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await seedIfEmpty();
      setReady(true);
    })();
  }, []);

  if (!ready) return null;

  if (!user) {
    return (
      <ThemeProvider>
        <AuthContext.Provider value={{ user, setUser }}>
          <LoginScreen setUser={setUser} />
        </AuthContext.Provider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <AuthContext.Provider value={{ user, setUser }}>
        <Slot />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}