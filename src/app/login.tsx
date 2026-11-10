import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../firebase';
import { ensureUserProfile } from '../lib/userData';

const INK = '#343434';
const PAPER = '#f3f3f3';

export default function LoginScreen() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => onAuthStateChanged(auth, (user) => {
    if (user) router.replace('/');
  }), [router]);

  const submit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setMessage('Enter your email and password to continue.');
      return;
    }

    if (isSignUp) {
      if (!username.trim()) {
        setMessage('Choose a player name to create your account.');
        return;
      }
      if (password.length < 6) {
        setMessage('Your password needs at least 6 characters.');
        return;
      }
    }

    setMessage('');
    setIsSubmitting(true);
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        await updateProfile(credential.user, { displayName: username.trim() });
        await ensureUserProfile(credential.user, username);
      } else {
        const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        await ensureUserProfile(credential.user);
      }
      router.replace('/');
    } catch (error) {
      setMessage(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.device}>
            <View style={styles.systemBar}>
              <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={21} color={INK} />
              </Pressable>
              <Text style={styles.systemLabel}>PLAYER ACCESS</Text>
              <View style={styles.statusDot} />
            </View>

            <View style={styles.screen}>
                <Image
                  source={require('../assets/swamp.png')}
                  style={{
                    width: 40,
                    height: 40,
                    // resizeMode: 'contain',
                    borderRadius: 16,
                  }}
                />
              <Text style={styles.title}>{isSignUp ? 'NEW PLAYER' : 'WELCOME BACK'}</Text>
              <Text style={styles.subtitle}>
                {isSignUp ? 'Create your player account to begin.' : 'Log in to pick up where you left off.'}
              </Text>

              <View style={styles.form}>
                {isSignUp && (
                  <Field
                    label="PLAYER NAME"
                    icon="person-outline"
                    value={username}
                    onChangeText={setUsername}
                    placeholder="What should we call you?"
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                )}
                <Field
                  label="EMAIL"
                  icon="mail-outline"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                />
                <Field
                  label="PASSWORD"
                  icon="lock-closed-outline"
                  value={password}
                  onChangeText={setPassword}
                  placeholder={isSignUp ? 'At least 6 characters' : 'Enter your password'}
                  secureTextEntry
                  autoCapitalize="none"
                  returnKeyType="done"
                  onSubmitEditing={submit}
                />

                {!!message && <Text accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>}

                <Pressable accessibilityRole="button" disabled={isSubmitting} style={[styles.submitButton, isSubmitting && styles.disabledButton]} onPress={submit}>
                  <Text style={styles.submitText}>{isSubmitting ? 'PLEASE WAIT…' : isSignUp ? 'CREATE ACCOUNT' : 'LOG IN'}</Text>
                  {!isSubmitting && <Ionicons name="arrow-forward" size={19} color="#fff" />}
                </Pressable>

                <View style={styles.switchRow}>
                  <Text style={styles.switchPrompt}>{isSignUp ? 'Already have an account?' : 'New to the adventure?'}</Text>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isSubmitting}
                    onPress={() => { setIsSignUp(!isSignUp); setMessage(''); }}
                  >
                    <Text style={styles.switchAction}>{isSignUp ? 'Log in' : 'Sign up'}</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={styles.note}>Your account is managed by Firebase Authentication.</Text>
            </View>
            <View style={styles.grip}>
              <View style={styles.gripLine} /><View style={styles.gripLine} /><View style={styles.gripLine} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function getAuthErrorMessage(error: unknown) {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? error.code
    : undefined;

  switch (code) {
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try logging in.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/weak-password':
      return 'Choose a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Email or password is incorrect. Check your details and try again.';
    case 'auth/operation-not-allowed':
      return 'Email and password sign-in is not enabled for this Firebase project yet.';
    case 'auth/network-request-failed':
      return 'Could not connect. Check your internet connection and try again.';
    default:
      return 'We couldn’t complete that request. Please try again.';
  }
}

type FieldProps = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  [key: string]: unknown;
};

function Field({ label, icon, ...inputProps }: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputShell}>
        <Ionicons name={icon} size={19} color="#777" />
        <TextInput
          {...inputProps}
          style={styles.input}
          placeholderTextColor="#999"
          accessibilityLabel={label}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#e8e8e8' },
  scrollContent: { flexGrow: 1, padding: 10 },
  device: {
    flex: 1, minHeight: 700, overflow: 'hidden', borderWidth: 2,
    borderColor: '#929292', borderRadius: 26, backgroundColor: '#ACD7EC',
  },
  systemBar: {
    height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 17, borderBottomWidth: 1, borderBottomColor: '#c6c6c6',
  },
  systemLabel: { color: '#777', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  statusDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#758e70' },
  screen: {
    flex: 1, alignItems: 'center', margin: 13, paddingHorizontal: 22, paddingTop: 25,
    paddingBottom: 22, backgroundColor: PAPER,
  },
  badge: {
    width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 16,
    backgroundColor: INK, marginBottom: 14,
  },
  eyebrow: { color: '#777', fontSize: 9, fontWeight: '700', letterSpacing: 1.1, textAlign: 'center' },
  title: { marginTop: 7, color: INK, fontSize: 27, fontWeight: '900', letterSpacing: 0.7, fontFamily: 'monospace' },
  subtitle: { marginTop: 7, color: '#777', fontSize: 13, textAlign: 'center' },
  form: { width: '100%', maxWidth: 420, marginTop: 25 },
  fieldWrap: { marginBottom: 15 },
  fieldLabel: { marginBottom: 7, color: '#555', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  inputShell: {
    minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13,
    borderWidth: 1, borderColor: '#c9c9c9', borderRadius: 10, backgroundColor: '#fff',
  },
  input: { flex: 1, minHeight: 50, color: INK, fontSize: 14, paddingVertical: 10 },
  error: { marginTop: -4, marginBottom: 12, color: '#a13e36', fontSize: 12, lineHeight: 17 },
  submitButton: {
    minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
    borderRadius: 10, backgroundColor: INK,
  },
  submitText: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5, marginTop: 17 },
  switchPrompt: { color: '#777', fontSize: 12 },
  switchAction: { color: INK, fontSize: 12, fontWeight: '900', textDecorationLine: 'underline' },
  disabledButton: { opacity: 0.7 },
  note: { maxWidth: 300, marginTop: 16, color: '#888', fontSize: 10, lineHeight: 15, textAlign: 'center' },
  grip: { height: 25, flexDirection: 'row', justifyContent: 'flex-end', gap: 8, paddingRight: 27 },
  gripLine: { width: 5, height: 25, borderRadius: 3, backgroundColor: '#bdbdbd', transform: [{ rotate: '26deg' }] },
});
