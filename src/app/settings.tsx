import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { auth } from '../../firebase';
import GameFrame from '../components/frame';
import { GameControlPressable } from '../components/game-control';
import { useUserData } from '../hooks/useUserData';

const INK = '#343434';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, profile } = useUserData();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setError('');
    try {
      await signOut(auth);
      router.replace('/');
    } catch {
      setError('Could not log out. Please try again.');
      setSigningOut(false);
    }
  };

  return (
    <GameFrame>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>PLAYER SETTINGS</Text>
        <Text style={styles.title}>SETTINGS</Text>

        {user ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.profileIcon}><Ionicons name="person" size={19} color="#fff" /></View>
              <View style={styles.profileCopy}>
                <Text style={styles.username}>{profile?.username || user.displayName || 'ADVENTURER'}</Text>
                <Text style={styles.email}>{user.email}</Text>
              </View>
            </View>

            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}

            <GameControlPressable
              controlId="settings:logout"
              accessibilityRole="button"
              accessibilityLabel="Log out"
              disabled={signingOut}
              onPress={handleLogout}
              style={[styles.logoutButton, signingOut && styles.disabledButton]}
            >
              <Ionicons name="log-out-outline" size={19} color="#fff" />
              <Text style={styles.logoutLabel}>{signingOut ? 'LOGGING OUT…' : 'LOG OUT'}</Text>
            </GameControlPressable>
          </>
        ) : (
          <View style={styles.profileCard}>
            <Text style={styles.email}>You are not logged in.</Text>
          </View>
        )}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, width: '100%' },
  content: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { marginTop: 10, color: '#686868', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  title: { marginTop: 4, marginBottom: 14, color: INK, fontSize: 24, fontWeight: '900', letterSpacing: 0.6, fontFamily: 'monospace' },
  profileCard: { width: '100%', minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, backgroundColor: '#fff' },
  profileIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#478978' },
  profileCopy: { flex: 1 },
  username: { color: INK, fontSize: 12, fontWeight: '900' },
  email: { color: '#777', fontSize: 9 },
  logoutButton: { width: '100%', minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, borderRadius: 9, backgroundColor: INK },
  disabledButton: { opacity: 0.65 },
  logoutLabel: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  error: { marginTop: 9, color: '#9b3e36', fontSize: 9, textAlign: 'center' },
});
