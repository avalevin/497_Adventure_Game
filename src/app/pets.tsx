import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';

const INK = '#343434';

type Pet = { id: string; name: string; kind: string; note: string; color: string; state: 'earned' | 'unlocked' | 'locked' };

const pets: Pet[] = [
  { id: 'moss', name: 'Moss', kind: 'FOREST BUDDY', note: 'Found on the Fern Trail', color: '#8ba88b', state: 'earned' },
  { id: 'pippin', name: 'Pippin', kind: 'MEADOW HOPPER', note: 'Found in Sunny Meadow', color: '#d9b66e', state: 'earned' },
  { id: 'cloud', name: 'Cloudling', kind: 'SKY DRIFTER', note: 'Unlocked after 3 quests', color: '#8caac5', state: 'unlocked' },
  { id: 'ember', name: 'Emberfox', kind: 'MOUNTAIN FRIEND', note: 'Complete 5 quests to unlock', color: '#c88465', state: 'locked' },
];

export default function PetsScreen() {
  const [selectedPet, setSelectedPet] = useState<string | null>(null);
  const earnedPets = pets.filter((pet) => pet.state === 'earned');
  const unlockedPets = pets.filter((pet) => pet.state === 'unlocked');
  const lockedPets = pets.filter((pet) => pet.state === 'locked');
  const viewedPet = pets.find((pet) => pet.id === selectedPet);

  return (
    <GameFrame activeTab="PETS">
      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.gameContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>QUESTS MAKE NEW FRIENDS</Text>
        <Text style={styles.title}>YOUR PETS</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressIcon}><Ionicons name="paw" size={21} color="#fff" /></View>
          <View style={styles.progressCopy}>
            <Text style={styles.progressTitle}>Collection progress</Text>
            <Text style={styles.progressHint}>{earnedPets.length} earned · {unlockedPets.length} ready to view</Text>
          </View>
          <Text style={styles.progressCount}>{earnedPets.length}/{pets.length}</Text>
        </View>

        {viewedPet && (
          <View style={[styles.detailCard, { borderColor: viewedPet.color }]}>
            <View style={[styles.detailArt, { backgroundColor: viewedPet.color }]}><Ionicons name="paw" size={27} color="#fff" /></View>
            <View style={styles.detailCopy}>
              <Text style={styles.detailEyebrow}>PET PREVIEW</Text>
              <Text style={styles.detailName}>{viewedPet.name}</Text>
              <Text style={styles.detailNote}>{viewedPet.note}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close pet preview" onPress={() => setSelectedPet(null)}>
              <Ionicons name="close-circle" size={23} color="#777" />
            </Pressable>
          </View>
        )}

        <PetSection title="YOUR COMPANIONS" caption="Earned by completing quests" pets={earnedPets} onView={setSelectedPet} />
        {/* <PetSection title="NEWLY UNLOCKED" caption="Ready for you to discover" pets={unlockedPets} onView={setSelectedPet} /> */}

        <View style={styles.lockedSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>STILL OUT THERE</Text>
            <Text style={styles.sectionCount}>{lockedPets.length} locked</Text>
          </View>
          {lockedPets.map((pet) => (
            <View key={pet.id} style={styles.lockedCard}>
              <View style={[styles.lockedArt, { backgroundColor: `${pet.color}55` }]}><Ionicons name="lock-closed" size={19} color="#777" /></View>
              <View style={styles.petCopy}>
                <Text style={styles.lockedName}>???</Text>
                <Text style={styles.petKind}>{pet.note}</Text>
              </View>
              <Ionicons name="help-circle-outline" size={19} color="#999" />
            </View>
          ))}
        </View>

        <Text style={styles.footerNote}>Pet art is a placeholder. Quest rewards will connect here later.</Text>
      </ScrollView>
    </GameFrame>
  );
}

function PetSection({ title, caption, pets: sectionPets, onView }: { title: string; caption: string; pets: Pet[]; onView: (id: string) => void }) {
  return (
    <View style={styles.petSection}>
      <View style={styles.sectionHeading}>
        <View><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionCaption}>{caption}</Text></View>
        <Text style={styles.sectionCount}>{sectionPets.length}</Text>
      </View>
      <View style={styles.petGrid}>
        {sectionPets.map((pet) => (
          <Pressable key={pet.id} accessibilityRole="button" accessibilityLabel={`View ${pet.name}`} onPress={() => onView(pet.id)} style={styles.petCard}>
            <View style={[styles.petArt, { backgroundColor: pet.color }]}>
              <View style={styles.artShine} />
              <Ionicons name="paw" size={29} color="#fff" />
              <View style={styles.artBadge}><Ionicons name={pet.state === 'earned' ? 'checkmark' : 'eye-outline'} size={12} color={INK} /></View>
            </View>
            <Text style={styles.petName}>{pet.name}</Text>
            <Text style={styles.petKind}>{pet.kind}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { width: '100%' },
  gameContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#777', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  title: { marginTop: 4, marginBottom: 10, color: INK, fontSize: 24, fontWeight: '900', letterSpacing: 0.6, fontFamily: 'monospace' },
  progressCard: { width: '100%', minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 11, borderRadius: 10, backgroundColor: '#e8e8e8' },
  progressIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#478978' },
  progressCopy: { flex: 1 },
  progressTitle: { color: INK, fontSize: 11, fontWeight: '800' },
  progressHint: { marginTop: 3, color: '#777', fontSize: 9 },
  progressCount: { color: INK, fontSize: 11, fontWeight: '900' },
  detailCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 9, padding: 9, borderWidth: 1, borderRadius: 10, backgroundColor: '#fff' },
  detailArt: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  detailCopy: { flex: 1 },
  detailEyebrow: { color: '#888', fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  detailName: { marginTop: 2, color: INK, fontSize: 14, fontWeight: '900' },
  detailNote: { marginTop: 2, color: '#777', fontSize: 9 },
  petSection: { width: '100%', marginTop: 14 },
  sectionHeading: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
  sectionTitle: { color: INK, fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
  sectionCaption: { marginTop: 2, color: '#888', fontSize: 9 },
  sectionCount: { color: '#777', fontSize: 10, fontWeight: '800' },
  petGrid: { width: '100%', flexDirection: 'row', gap: 9 },
  petCard: { flex: 1, minWidth: 0, padding: 7, borderWidth: 1, borderColor: '#dedede', borderRadius: 10, backgroundColor: '#fff' },
  petArt: { height: 75, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 7 },
  artShine: { position: 'absolute', top: -22, right: -12, width: 64, height: 64, borderRadius: 32, backgroundColor: '#ffffff30' },
  artBadge: { position: 'absolute', right: 5, bottom: 5, width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#fff' },
  petName: { marginTop: 6, color: INK, fontSize: 11, fontWeight: '900' },
  petKind: { marginTop: 2, color: '#888', fontSize: 7, fontWeight: '700', letterSpacing: 0.3 },
  lockedSection: { width: '100%', marginTop: 14, padding: 9, borderRadius: 10, backgroundColor: '#e9e9e9' },
  lockedCard: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 2, borderTopWidth: 1, borderTopColor: '#d9d9d9' },
  lockedArt: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  petCopy: { flex: 1 },
  lockedName: { color: '#777', fontSize: 11, fontWeight: '900' },
  footerNote: { marginTop: 9, color: '#999', fontSize: 8, textAlign: 'center' },
});
