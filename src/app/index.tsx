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
  alligator: require('../assets/alligator.png'),
  bumblebee: require('../assets/bumblebee.png'),
  snail: require('../assets/snail.png'),
  bird: require('../assets/bird.png'),
};

const avatarImages: Record<string, number> = {
  'avatar1s.png': require('../assets/avatar1s.png'),
  'avatar2s.png': require('../assets/avatar2s.png'),
  'avatar3s.png': require('../assets/avatar3s.png'),
  'avatar4s.png': require('../assets/avatar4s.png'),
  'avatar5s.png': require('../assets/avatar5s.png'),
  'avatar6s.png': require('../assets/avatar6s.png'),
  'blond_short_dress.png': require('../assets/blond_short_dress.png'),
  'brunette_short_dress.png': require('../assets/brunette_short_dress.png'),
  'darkbrunette_long_pants.png': require('../assets/darkbrunette_long_pants.png'),
  'blonde_long_pants.png': require('../assets/blonde_long_pants.png'),
  'brunette_long_pants.png': require('../assets/brunette_long_pants.png'),
  'darkbrunette_short_dress.png': require('../assets/darkbrunette_short_dress.png'),
};
const explorerCapImages = {
  teal: require('../assets/explorer_cap.png'),
  yellow: require('../assets/yellow_explorer_cap.png'),
  red: require('../assets/red_explorer_cap.png'),
} as const;

// Fixed scene positions: ducks gather in the pond, and the other companions stay in the grass.
// Percentage positions are anchored to the visible scene, not to preceding content.
const petPositions: Record<PetType, { top: `${number}%`; left: `${number}%` }> = {
  babyduck: { top: '40%', left: '8%' },
  femaleduck: { top: '55%', left: '42%' },
  maleduck: { top: '40%', left: '65%' },
  llama: { top: '80%', left: '74%' },
  dog: { top: '77%', left: '42%' },
  alligator: { top: '60%', left: '68%' },
  bumblebee: { top: '5%', left: '50%' },
  snail: { top: '84%', left: '6%' },
  bird: { top: '14%', left: '17%' },
};

export default function Index() {
  const router = useRouter();
  const { user, profile, pets, loading, error } = useUserData();
  const orderedPets = [...pets].sort((a, b) => PET_CATALOG.findIndex((pet) => pet.petType === a.petType) - PET_CATALOG.findIndex((pet) => pet.petType === b.petType));
  const explorerCapUnlocked = pets.length >= 4;
  const explorerCapColor = profile?.explorerCapColor ?? 'teal';

  return (
    <GameFrame activeTab="HOME">
      <ScrollView style={styles.screenScroll} contentContainerStyle={styles.screenContent} showsVerticalScrollIndicator={false} scrollEnabled={!user}>
        {loading ? (
          <Text style={styles.loadingMessage}>Loading your adventure…</Text>
        ) : !user ? (
            

              <GameControlPressable
              controlId="home:begin" accessibilityRole="button" accessibilityLabel="Begin and log in"
              onPress={() => router.navigate('/login')}
              style={[styles.actionButton]}
              >
                 <Text>
                <Text style={styles.startPromptText}>PRESS HERE TO START</Text>
              </Text>
            </GameControlPressable>
        ) : (
          <View style={styles.petContent}>
            <GameControlPressable
              controlId="home:avatar"
              accessibilityRole="button"
              accessibilityLabel={`${profile?.username || 'Adventurer'} avatar${explorerCapUnlocked && explorerCapColor !== 'none' ? `, wearing ${explorerCapColor} explorer cap` : ''}, open ME`}
              onPress={() => router.navigate('/me')}
              style={styles.avatarButton}
              focusedStyle={styles.focusedCharacter}
            >
              <Image source={avatarImages[profile?.avatar || 'avatar3s.png'] || avatarImages['avatar3s.png']} style={styles.avatarImage} resizeMode="contain" />
              {explorerCapUnlocked && explorerCapColor !== 'none' && <View style={styles.avatarHat} pointerEvents="none"><Image source={explorerCapImages[explorerCapColor]} style={styles.avatarCapImage} resizeMode="contain" accessible={false} /></View>}
            </GameControlPressable>
            {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
            {!loading && !orderedPets.length && !error && <Text style={styles.message}>Complete a quest to meet your first companion!</Text>}
            {orderedPets.map((pet) => {
              const isLargePet = pet.petType === 'llama' || pet.petType === 'alligator';
              const isSmallPet = pet.petType === 'babyduck' || pet.petType === 'femaleduck' || pet.petType === 'maleduck' || pet.petType === 'snail' || pet.petType === 'bird';
              const isBumblebee = pet.petType === 'bumblebee';
              return (
                <GameControlPressable
                  key={pet.id}
                  controlId={`home:pet:${pet.petType}`}
                  accessibilityRole="button"
                  accessibilityLabel={`${pet.petName}, open Pets`}
                  onPress={() => router.navigate('/pets')}
                  style={[styles.petPosition, petPositions[pet.petType], isLargePet && styles.largePetPosition, isSmallPet && styles.smallPetPosition, isBumblebee && styles.bumblebeePosition]}
                  focusedStyle={styles.focusedCharacter}
                >
                  <Image source={petImages[pet.petType]} style={[styles.petImage, isLargePet && styles.largePetImage, isSmallPet && styles.smallPetImage, isBumblebee && styles.bumblebeeImage]} resizeMode="contain" />
                </GameControlPressable>
              );
            })}
          </View>
        )}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  screenScroll: { flex: 1, alignSelf: 'stretch', marginHorizontal: -10 },
  screenContent: { flexGrow: 1, width: '100%', alignItems: 'stretch' },
  startPrompt: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, gap: 5, marginTop: 150 },
  playIcon: { fontSize: 16 },
  startPromptText: { color: '#343434', fontSize: 15, fontWeight: '900', letterSpacing: 0.3, fontFamily: 'monospace' },
  loadingMessage: { alignSelf: 'center', marginTop: 30, color: '#fff', fontSize: 12, fontWeight: '700', textShadowColor: '#17341e', textShadowRadius: 4 },
  petContent: { flex: 1, width: '100%', minHeight: 440, position: 'relative' },
  // avatarBadge: { position: 'absolute', zIndex: 5, elevation: 5, top: 7, left: 7, maxWidth: 150, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 5, paddingVertical: 3, borderRadius: 23, backgroundColor: '#ffffffdc' },
  avatarButton: { position: 'absolute', width: 100, height: 100, top: '60%', left: '2%' },
  avatarImage: { width: 100, height: 100 },
  avatarHat: { position: 'absolute', top: -40, left: 0, width: 100, height: 100 },
  avatarCapImage: { width: '100%', height: '100%' },
  focusedCharacter: { borderWidth: 0, transform: [{ scale: 1.2 }] },
  message: { position: 'absolute', top: 28, alignSelf: 'center', color: '#fff', fontSize: 12, fontWeight: '700', textAlign: 'center', textShadowColor: '#17341e', textShadowRadius: 4 },
  error: { position: 'absolute', top: 5, alignSelf: 'center', color: '#fff', fontSize: 10, textAlign: 'center', textShadowColor: '#17341e', textShadowRadius: 4 },
  petPosition: { position: 'absolute', width: 72, height: 72 },
  largePetPosition: { width: 80, height: 80 },
  smallPetPosition: { width: 64, height: 64 },
  bumblebeePosition: { width: 68, height: 68 },
  petImage: { width: 72, height: 72 },
  largePetImage: { width: 100, height: 95 },
  smallPetImage: { width: 64, height: 64 },
  bumblebeeImage: { width: 68, height: 68 },
  modeButton: { flex: 1, minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 8, backgroundColor: '#fff' },
  actionButton: { width: '100%', minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 300, paddingHorizontal: 8, borderRadius: 9, backgroundColor: '#fff' },
});
