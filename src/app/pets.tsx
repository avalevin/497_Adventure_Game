import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { useUserData } from '../hooks/useUserData';
import { adoptPetWithCoins, PET_CATALOG, SHOP_PETS, type AnyPetType, type ShopPetType } from '../lib/userData';
import { GameControlPressable } from '../components/game-control';

const INK = '#343434';

// works for both quest pets and shop pets
type PetCardData = {
  petType: AnyPetType;
  petName: string;
  image?: number;
  color?: string;
  price?: number;
};

export default function PetsScreen() {
  const { user, profile, pets, loading, error } = useUserData();
  const [selectedPet, setSelectedPet] = useState<AnyPetType | null>(null);
  const [adopting, setAdopting] = useState(false);
  const [adoptError, setAdoptError] = useState('');
  const [banner, setBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 2500);
    return () => clearTimeout(t);
  }, [banner]);

  const coins = profile?.coins ?? 0;
  const ownedTypes = new Set<string>(pets.map((pet) => pet.petType));
  const earnedPets = PET_CATALOG.filter((pet) => ownedTypes.has(pet.petType));
  const lockedPets = PET_CATALOG.filter((pet) => !ownedTypes.has(pet.petType));

  // adopted shop pets go with the rest of your companions
  const companions: PetCardData[] = [
    ...earnedPets,
    ...SHOP_PETS.filter((pet) => ownedTypes.has(pet.petType)).map(({ petType, petName, color }) => ({ petType, petName, color })),
  ];
  const adoptable: PetCardData[] = SHOP_PETS.filter((pet) => !ownedTypes.has(pet.petType));

  const viewedPet = [...companions, ...adoptable].find((pet) => pet.petType === selectedPet);
  const viewedIsOwned = !!viewedPet && ownedTypes.has(viewedPet.petType);

  const viewPet = (petType: AnyPetType | null) => {
    setAdoptError('');
    setSelectedPet(petType);
  };

  const adopt = async (pet: PetCardData) => {
    if (!user || adopting) return;
    setAdopting(true);
    setAdoptError('');
    try {
      await adoptPetWithCoins(user.uid, pet.petType as ShopPetType);
      setBanner(`You adopted ${pet.petName}!`);
    } catch (e) {
      setAdoptError(e instanceof Error ? e.message : 'Could not adopt this pet. Try again.');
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
            <Text style={styles.progressTitle}>Collection progress</Text>
            <Text style={styles.progressHint}>{earnedPets.length} earned · {PET_CATALOG.length - earnedPets.length} still out there</Text>
          </View>
          {!!user && <View style={styles.coinPill}><Text style={styles.coinText}>${coins}</Text></View>}
          <Text style={styles.progressCount}>{earnedPets.length}/{PET_CATALOG.length}</Text>
        </View>

        {loading && <Text style={styles.statusText}>Loading your companions…</Text>}
        {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        {!user && !loading && <Text style={styles.statusText}>Log in to see your companions.</Text>}

        {banner && <View style={styles.banner}><Text style={styles.bannerText}>{banner}</Text></View>}

        {viewedPet && (
          <View style={styles.detailCard}>
            <PetArt pet={viewedPet} size={48} />
            <View style={styles.detailCopy}>
              <Text style={styles.detailEyebrow}>{viewedIsOwned ? 'YOUR COMPANION' : '✦ NEW FRIEND ✦'}</Text>
              <Text style={styles.detailName}>{viewedPet.petName}</Text>
            </View>
            <GameControlPressable controlId="pets:close-preview" accessibilityRole="button" accessibilityLabel="Close pet preview" onPress={() => viewPet(null)}>
              <Ionicons name="close-circle" size={23} color="#777" />
            </GameControlPressable>
          </View>
        )}

        {viewedPet && !viewedIsOwned && (
          <>
            <GameControlPressable controlId="pets:adopt" accessibilityRole="button" style={styles.adoptButton} onPress={() => adopt(viewedPet)} disabled={adopting}>
              <Text style={styles.adoptText}>{adopting ? 'ADOPTING…' : `ADOPT! ($${viewedPet.price})`}</Text>
            </GameControlPressable>
            {!!adoptError && <Text accessibilityLiveRegion="polite" style={styles.error}>{adoptError}</Text>}
          </>
        )}

        {!!companions.length && <PetSection title="YOUR COMPANIONS" caption="Earned on quests or adopted with coins" pets={companions} onView={viewPet} />}

        {!!user && !!adoptable.length && <PetSection title="ADOPT WITH COINS" caption="Earn coins by finishing quests" pets={adoptable} onView={viewPet} />}

        <View style={styles.lockedSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>STILL OUT THERE</Text>
            <Text style={styles.sectionCount}>{lockedPets.length} to find</Text>
          </View>
          {lockedPets.map((pet) => {
            const questsLeft = Math.max(0, pet.questsRequired - earnedPets.length);
            return (
              <View key={pet.petType} style={styles.lockedCard}>
                <View style={styles.lockedArt}><Ionicons name="lock-closed" size={17} color="#777" /></View>
                <View style={styles.petCopy}>
                  <Text style={styles.lockedName}>???</Text>
                  <Text style={styles.petKind}>{questsLeft} {questsLeft === 1 ? 'quest' : 'quests'} to find a new companion</Text>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </GameFrame>
  );
}

function PetArt({ pet, size }: { pet: PetCardData; size: number }) {
  if (pet.image) {
    return <Image source={pet.image} style={{ width: size, height: size }} resizeMode="contain" accessibilityLabel={pet.petName} />;
  }
  return (
    <View style={[styles.placeholderArt, { width: size, height: size, backgroundColor: pet.color }]}>
      <Ionicons name="paw" size={size * 0.45} color="#fff" />
    </View>
  );
}

function PetSection({ title, caption, pets, onView }: {
  title: string;
  caption: string;
  pets: PetCardData[];
  onView: (id: AnyPetType) => void;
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
            <Text style={styles.petKind}>{pet.price ? `ADOPT · $${pet.price}` : pet.petType.toUpperCase()}</Text>
          </GameControlPressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { flex: 1, width: '100%' },
  gameContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  progressCard: { width: '100%', minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 11, borderRadius: 10, backgroundColor: '#e8e8e8' },
  progressIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#478978' },
  progressCopy: { flex: 1 },
  progressTitle: { color: INK, fontSize: 11, fontWeight: '800' },
  progressHint: { marginTop: 3, color: '#777', fontSize: 9 },
  progressCount: { color: INK, fontSize: 11, fontWeight: '900' },
  statusText: { marginTop: 12, color: '#777', fontSize: 10, textAlign: 'center' },
  error: { marginTop: 9, color: '#9b3e36', fontSize: 9, textAlign: 'center' },
  detailCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 9, padding: 9, borderWidth: 1, borderColor: '#d8d8d8', borderRadius: 10, backgroundColor: '#fff' },
  detailImage: { width: 48, height: 48 },
  detailCopy: { flex: 1 },
  detailEyebrow: { color: '#888', fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  detailName: { marginTop: 2, color: INK, fontSize: 14, fontWeight: '900' },
  petSection: { width: '100%', marginTop: 14 },
  sectionHeading: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  sectionTitle: { color: INK, fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  sectionCaption: { marginTop: 2, color: '#888', fontSize: 9 },
  sectionCount: { color: '#777', fontSize: 10, fontWeight: '800' },
  petGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  petCard: { width: '31%', minWidth: 0, padding: 7, borderWidth: 1, borderColor: '#dedede', borderRadius: 10, backgroundColor: '#fff' },
  petArt: { height: 75, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 7 },
  petImage: { width: 70, height: 70 },
  artBadge: { position: 'absolute', right: 5, bottom: 5, width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#fff' },
  petName: { marginTop: 6, color: INK, fontSize: 11, fontWeight: '900' },
  petKind: { marginTop: 2, color: '#888', fontSize: 7, fontWeight: '700', letterSpacing: 0.3 },
  lockedSection: { width: '100%', marginTop: 14, padding: 9, borderRadius: 10, backgroundColor: '#e9e9e9' },
  lockedCard: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 2, borderTopWidth: 1, borderTopColor: '#d9d9d9' },
  lockedArt: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: '#d8d8d8' },
  petCopy: { flex: 1 },
  lockedName: { color: '#777', fontSize: 11, fontWeight: '900' },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
  // coins + adopt stuff
  coinPill: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, backgroundColor: '#fff' },
  coinText: { color: INK, fontSize: 10, fontWeight: '900' },
  banner: { width: '100%', marginTop: 9, padding: 7, borderRadius: 8, backgroundColor: '#478978' },
  bannerText: { color: '#fff', fontSize: 11, fontWeight: '800', textAlign: 'center' },
  placeholderArt: { alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  adoptButton: { width: '100%', alignItems: 'center', marginTop: 7, paddingVertical: 9, borderRadius: 8, backgroundColor: '#478978' },
  adoptText: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
});