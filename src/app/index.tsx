import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import GameFrame from '../components/frame';
import { useUserData } from '../hooks/useUserData';
import { PET_CATALOG, type PetType } from '../lib/userData';
import { GameControlPressable } from '../components/game-control';

const petImages: Record<PetType, number> = {
  babyduck: require('../assets/babyduck.png'),
  femaleduck: require('../assets/femaleduck.png'),
  maleduck: require('../assets/maleduck.png'),
  llama: require('../assets/llama.png'),
  dog: require('../assets/dog.png'),
};

export default function Index() {
  const router = useRouter();
  const { user, pets, loading, error } = useUserData();
  const orderedPets = [...pets].sort((a, b) => PET_CATALOG.findIndex((pet) => pet.petType === a.petType) - PET_CATALOG.findIndex((pet) => pet.petType === b.petType));

  return (
    <GameFrame activeTab="HOME">
      <ScrollView style={styles.screenScroll} contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <Text style={styles.message}>Loading your adventure…</Text>
        ) : !user ? (
          <GameControlPressable controlId="home:begin" accessibilityRole="button" accessibilityLabel="Begin and log in" style={styles.startPrompt} onPress={() => router.navigate('/login')}>
            <Text style={styles.playIcon}>▶️</Text>
            <Text style={styles.startPromptText}>PRESS BEGIN TO START</Text>
          </GameControlPressable>
        ) : (
          <View style={styles.petContent}>
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
            {!loading && !orderedPets.length && !error && <Text style={styles.message}>Complete a quest to meet your first companion!</Text>}
            <View style={styles.petGrid}>
              {orderedPets.map((pet) => (
                <View key={pet.id} style={styles.petCard}>
                  <Image source={petImages[pet.petType]} style={styles.petImage} resizeMode="contain" accessibilityLabel={pet.petName} />
                  <Text style={styles.petName}>{pet.petName}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  screenScroll: { flex: 1, width: '100%' },
  screenContent: { flexGrow: 1, alignItems: 'center' },
  startPrompt: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, gap: 5, marginTop: 150 },
  playIcon: { fontSize: 16 },
  startPromptText: { color: '#343434', fontSize: 15, fontWeight: '900', letterSpacing: 0.3, fontFamily: 'monospace' },
  petContent: { width: '100%', padding: 8 },
  message: { marginTop: 30, color: '#343434', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  error: { marginTop: 8, color: '#9b3e36', fontSize: 10, textAlign: 'center' },
  petGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  petCard: { width: '30%', minWidth: 72, alignItems: 'center', padding: 5, borderRadius: 9, backgroundColor: '#ffffffdc' },
  petImage: { width: 62, height: 62 },
  petName: { color: '#343434', fontSize: 9, fontWeight: '800', textAlign: 'center' },
});
