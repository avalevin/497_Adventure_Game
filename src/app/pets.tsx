import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { GameControlPressable } from '../components/game-control';
import { useUserData } from '../hooks/useUserData';
import { adoptPetWithCoins, COINS_PER_QUEST, PET_ADOPTION_COST, PET_CATALOG, type PetType } from '../lib/userData';

const INK = '#343434';

export default function PetsScreen() {
  const { user, profile, pets, loading, error } = useUserData();
  const [selectedPet, setSelectedPet] = useState<PetType | null>(null);
  const [adopting, setAdopting] = useState(false);
  const [adoptError, setAdoptError] = useState('');
  const [banner, setBanner] = useState<string | null>(null);
  const coins = profile?.coins ?? 0;
  const ownedTypes = new Set(pets.map((pet) => pet.petType));
  const companions = PET_CATALOG.filter((pet) => ownedTypes.has(pet.petType));
  const available = PET_CATALOG
    .filter((pet) => !ownedTypes.has(pet.petType))
    .map((pet) => ({ ...pet, price: PET_ADOPTION_COST }));
  const selected = [...companions, ...available].find((pet) => pet.petType === selectedPet);
  const selectedIsOwned = !!selected && ownedTypes.has(selected.petType);

  useEffect(() => {
    if (!banner) return;
    const timeout = setTimeout(() => setBanner(null), 2500);
    return () => clearTimeout(timeout);
  }, [banner]);

  const adopt = async (petType: PetType, petName: string) => {
    if (!user || adopting) return;
    setAdopting(true);
    setAdoptError('');
    try {
      await adoptPetWithCoins(user.uid, petType);
      setBanner(`${petName} joined your companions!`);
    } catch (adoptionError) {
      setAdoptError(adoptionError instanceof Error ? adoptionError.message : 'Could not adopt this pet. Try again.');
    } finally {
      setAdopting(false);
    }
  };

  return (
    <GameFrame activeTab="PETS">
      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.gameContent} showsVerticalScrollIndicator={false}>
        <View style={styles.progressCard}>
          <View style={styles.progressIcon}><Ionicons name="paw" size={21} color="#fff" /></View>
          <View style={styles.progressCopy}>
            <Text style={styles.progressTitle}>YOUR COMPANIONS</Text>
            <Text style={styles.progressHint}>{companions.length} of {PET_CATALOG.length} adopted</Text>
          </View>
          {!!user && <View style={styles.coinPill}><Ionicons name="cash" size={14} color="#bd8a25" /><Text style={styles.coinText}>{coins} COINS</Text></View>}
        </View>

        {loading && <Text style={styles.statusText}>Loading your companions…</Text>}
        {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        {!user && !loading && <Text style={styles.statusText}>Log in to see your companions and coins.</Text>}
        {banner && <Text accessibilityLiveRegion="polite" style={styles.banner}>{banner}</Text>}

        {selected && (
          <View style={styles.detailCard}>
            <PetArt pet={selected} size={48} />
            <View style={styles.detailCopy}>
              <Text style={styles.detailEyebrow}>{selectedIsOwned ? 'YOUR COMPANION' : 'READY TO ADOPT'}</Text>
              <Text style={styles.detailName}>{selected.petName}</Text>
            </View>
            <GameControlPressable controlId="pets:close-preview" accessibilityRole="button" accessibilityLabel="Close pet preview" onPress={() => setSelectedPet(null)}>
              <Ionicons name="close-circle" size={23} color="#777" />
            </GameControlPressable>
          </View>
        )}

        {selected && !selectedIsOwned && (
          <>
            <GameControlPressable
              controlId="pets:adopt"
              accessibilityRole="button"
              accessibilityLabel={`Adopt ${selected.petName} for ${PET_ADOPTION_COST} coins`}
              accessibilityState={{ disabled: coins < PET_ADOPTION_COST || adopting }}
              disabled={coins < PET_ADOPTION_COST || adopting}
              onPress={() => adopt(selected.petType, selected.petName)}
              style={[styles.adoptButton, (coins < PET_ADOPTION_COST || adopting) && styles.disabledButton]}
            >
              <Text style={styles.adoptText}>{adopting ? 'ADOPTING…' : `ADOPT · ${PET_ADOPTION_COST} COINS`}</Text>
            </GameControlPressable>
            {coins < PET_ADOPTION_COST && <Text style={styles.statusText}>Complete quests to earn {PET_ADOPTION_COST - coins} more coins.</Text>}
            {!!adoptError && <Text accessibilityLiveRegion="polite" style={styles.error}>{adoptError}</Text>}
          </>
        )}

        {!!companions.length && <PetSection title="YOUR COMPANIONS" caption="Your adopted animals" pets={companions} onView={setSelectedPet} />}
        {!!user && !!available.length && <PetSection title="AVAILABLE TO ADOPT" caption={`Earn ${COINS_PER_QUEST} coins per quest · Adopt for ${PET_ADOPTION_COST}`} pets={available} onView={setSelectedPet} />}
      </ScrollView>
    </GameFrame>
  );
}

function PetArt({ pet, size }: { pet: { petName: string; image: number }; size: number }) {
  return <Image source={pet.image} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel={pet.petName} />;
}

function PetSection({ title, caption, pets, onView }: {
  title: string;
  caption: string;
  pets: { petType: PetType; petName: string; image: number; price?: number }[];
  onView: (id: PetType) => void;
}) {
  return (
    <View style={styles.petSection}>
      <View style={styles.sectionHeading}>
        <View><Text style={[styles.sectionTitle, styles.textBackground]}>{title}</Text><Text style={[styles.sectionCaption, styles.textBackground]}>{caption}</Text></View>
        <Text style={styles.sectionCount}>{pets.length}</Text>
      </View>
      <View style={styles.petGrid}>
        {pets.map((pet) => (
          <GameControlPressable key={pet.petType} controlId={`pets:view:${pet.petType}`} accessibilityRole="button" accessibilityLabel={`View ${pet.petName}`} onPress={() => onView(pet.petType)} style={styles.petCard}>
            <View style={styles.petArt}>
              <PetArt pet={pet} size={70} />
              <View style={styles.artBadge}><Ionicons name={pet.price ? 'cart-outline' : 'checkmark'} size={12} color={INK} /></View>
            </View>
            <Text style={styles.petName}>{pet.petName}</Text>
            <Text style={styles.petKind}>{pet.price ? `ADOPT · ${pet.price} COINS` : 'YOUR COMPANION'}</Text>
          </GameControlPressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { flex: 1, width: '100%' },
  gameContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  progressCard: { width: '100%', minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 9, borderRadius: 10, backgroundColor: '#e8e8e8' },
  progressIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#478978' },
  progressCopy: { flex: 1 },
  progressTitle: { color: INK, fontSize: 10, fontWeight: '800' },
  progressHint: { marginTop: 3, color: '#777', fontSize: 9 },
  coinPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 6, borderRadius: 8, backgroundColor: '#fff' },
  coinText: { color: INK, fontSize: 9, fontWeight: '900' },
  statusText: { marginTop: 10, color: '#777', fontSize: 9, textAlign: 'center' },
  error: { marginTop: 8, color: '#9b3e36', fontSize: 9, textAlign: 'center' },
  banner: { width: '100%', marginTop: 8, padding: 7, borderRadius: 8, backgroundColor: '#478978', color: '#fff', fontSize: 10, fontWeight: '800', textAlign: 'center' },
  detailCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 9, padding: 9, borderWidth: 1, borderColor: '#d8d8d8', borderRadius: 10, backgroundColor: '#fff' },
  detailCopy: { flex: 1 },
  detailEyebrow: { color: '#888', fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  detailName: { marginTop: 2, color: INK, fontSize: 14, fontWeight: '900' },
  adoptButton: { width: '100%', minHeight: 40, alignItems: 'center', justifyContent: 'center', marginTop: 7, borderRadius: 8, backgroundColor: '#478978' },
  disabledButton: { backgroundColor: '#a8a8a8' },
  adoptText: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  petSection: { width: '100%', marginTop: 13 },
  sectionHeading: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  sectionTitle: { color: INK, fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  sectionCaption: { marginTop: 2, color: '#888', fontSize: 8 },
  sectionCount: { color: '#777', fontSize: 10, fontWeight: '800' },
  petGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  petCard: { width: '31%', minWidth: 0, padding: 6, borderWidth: 1, borderColor: '#dedede', borderRadius: 9, backgroundColor: '#fff' },
  petArt: { height: 70, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 7 },
  artBadge: { position: 'absolute', right: 3, bottom: 3, width: 19, height: 19, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#fff' },
  petName: { marginTop: 5, color: INK, fontSize: 10, fontWeight: '900' },
  petKind: { marginTop: 2, color: '#888', fontSize: 6, fontWeight: '800', letterSpacing: 0.2 },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
});
