import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import GameFrame from '../components/frame';
import { useUserData } from '../hooks/useUserData';
import { updateUserAvatar, updateUsername } from '../lib/userData';
import { GameControlPressable } from '../components/game-control';

const INK = '#343434';
const outfits = ['Dress', 'Pants'] as const;
const skinTones = ['#f3c9a5', '#bd805d', '#80513d'] as const;
const avatarImages = [
  require('../assets/avatar1s.png'),
  require('../assets/avatar2s.png'),
  require('../assets/avatar3s.png'),
  require('../assets/avatar4s.png'),
  require('../assets/avatar5s.png'),
  require('../assets/avatar6s.png'),
];
const avatarIds = ['avatar1s.png', 'avatar2s.png', 'avatar3s.png', 'avatar4s.png', 'avatar5s.png', 'avatar6s.png'];

export default function MeScreen() {
  const { user, profile, pets, error: dataError } = useUserData();
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [nameStatus, setNameStatus] = useState('');
  const [savingName, setSavingName] = useState(false);
  const avatarId = avatarOverride || (profile?.avatar && avatarIds.includes(profile.avatar) ? profile.avatar : 'avatar3s.png');
  const avatarIndex = Math.max(0, avatarIds.indexOf(avatarId));
  const skinIndex = avatarIndex % skinTones.length;
  const outfitIndex = Math.floor(avatarIndex / skinTones.length);
  const explorerCapUnlocked = pets.length >= 4;

  const updateAvatar = async (index: number) => {
    const nextAvatarId = avatarIds[index];
    setAvatarOverride(nextAvatarId);
    setSaved(false);
    setSaveError('');
    if (!user) return;
    try {
      await updateUserAvatar(user.uid, nextAvatarId);
      setSaved(true);
    } catch {
      setSaveError('Could not save your avatar. Please try again.');
    }
  };

  const saveName = async () => {
    if (!user || savingName) return;
    setSavingName(true);
    setNameStatus('');
    try {
      await updateUsername(user.uid, nameDraft);
      setNameDraft('');
      setNameStatus('Name saved!');
    } catch (nameError) {
      console.error('Name save failed:', nameError);
      setNameStatus(nameError instanceof Error && nameError.message.startsWith('Name') ? nameError.message : 'Could not save your name. Please try again.');
    } finally {
      setSavingName(false);
    }
  };

  return (
    <GameFrame activeTab="ME">
      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.gameContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, styles.textBackground]}>{profile?.username || 'YOUR ADVENTURER'}</Text>

        <View style={styles.avatarStage}>
          <Image source={avatarImages[avatarIndex]} style={styles.avatarImage} resizeMode="contain" accessibilityLabel={`${outfits[outfitIndex]} avatar, skin tone ${skinIndex + 1}${explorerCapUnlocked ? ', wearing explorer cap' : ''}`} />
          {explorerCapUnlocked && <View style={styles.avatarHat} accessibilityLabel="Explorer cap" />}
        </View>

        <View style={styles.customizePanel}>
          {!!user && (
            <>
              <View style={styles.optionRow}>
                <View style={styles.optionCopy}><Text style={styles.optionTitle}>Display name</Text></View>
                <TextInput
                  accessibilityLabel="New display name"
                  value={nameDraft}
                  onChangeText={setNameDraft}
                  placeholder={profile?.username || 'Your name'}
                  maxLength={40}
                  style={styles.nameInput}
                />
                <GameControlPressable
                  controlId="me:save-name"
                  accessibilityRole="button"
                  accessibilityLabel="Save display name"
                  disabled={!nameDraft.trim() || savingName}
                  onPress={saveName}
                  style={[styles.saveNameButton, (!nameDraft.trim() || savingName) && styles.saveNameDisabled]}
                >
                  <Text style={styles.saveNameLabel}>{savingName ? 'SAVING…' : 'SAVE'}</Text>
                </GameControlPressable>
              </View>
              {!!nameStatus && <Text style={styles.optionHint}>{nameStatus}</Text>}
              <View style={styles.divider} />
            </>
          )}
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Skin tone</Text></View>
            <View style={styles.swatches}>
              {skinTones.map((color, index) => (
                <GameControlPressable key={color} controlId={`me:skin:${index}`} accessibilityRole="button" accessibilityLabel={`Skin tone ${index + 1}`} accessibilityState={{ selected: skinIndex === index }} onPress={() => updateAvatar(outfitIndex * skinTones.length + index)} style={[styles.swatch, { backgroundColor: color }, skinIndex === index && styles.selectedSwatch]} />
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Outfit</Text></View>
            <View style={styles.swatches}>
              {outfits.map((outfit, index) => (
                <GameControlPressable key={outfit} controlId={`me:outfit:${index}`} accessibilityRole="button" accessibilityLabel={outfit} accessibilityState={{ selected: outfitIndex === index }} onPress={() => updateAvatar(index * skinTones.length + skinIndex)} style={[styles.outfitChoice, outfitIndex === index && styles.selectedOutfit]}>
                  <Text style={[styles.outfitLabel, outfitIndex === index && styles.selectedOutfitLabel]}>{outfit}</Text>
                </GameControlPressable>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Explorer cap</Text><Text style={styles.optionHint}>{explorerCapUnlocked ? 'Unlocked with 4 pets' : `Earn 4 pets to unlock · ${pets.length}/4`}</Text></View>
            <View style={[styles.capStatus, explorerCapUnlocked && styles.capUnlocked]}><Text style={styles.capStatusText}>{explorerCapUnlocked ? 'UNLOCKED' : 'LOCKED'}</Text></View>
          </View>
        </View>

        {!!(saveError || dataError) && <Text accessibilityLiveRegion="polite" style={styles.error}>{saveError || dataError}</Text>}
        <Text style={styles.helperText}>
          {!user ? 'Log in to save your avatar.' : saved ? 'Avatar saved to your account.' : 'Avatar changes save automatically.'}
        </Text>
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { flex: 1, width: '100%' },
  gameContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#777', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  title: { color: INK, fontSize: 23, fontWeight: '900', textAlign: 'center',letterSpacing: 0.6, fontFamily: 'monospace' },
  avatarStage: { width: '100%', height: 180, alignItems: 'center', justifyContent: 'flex-end', marginTop: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#d6d6d6', borderRadius: 12, backgroundColor: '#fff' },
  avatarImage: { width: 170, height: 170 },
  avatarHat: { position: 'absolute', top: 23, width: 83, height: 20, borderWidth: 2, borderColor: INK, borderRadius: 7, backgroundColor: '#84DCC6' },
  playerTag: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 8 },
  playerName: { color: INK, fontSize: 12, fontWeight: '900', letterSpacing: 0.7 },
  error: { marginTop: 8, color: '#9b3e36', fontSize: 11, fontWeight: '700', textAlign: 'center', backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  level: { marginLeft: 3, color: '#777', fontSize: 9, fontWeight: '800' },
  customizePanel: { width: '100%', marginTop: 12, paddingHorizontal: 5, paddingVertical: 8, borderRadius: 10, backgroundColor: '#fff' },
  sectionTitle: { marginBottom: 5, color: '#777', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  optionRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  optionCopy: { flex: 1 },
  optionTitle: { color: INK, fontSize: 12, fontWeight: '700' },
  optionHint: { marginTop: 2, color: '#888', fontSize: 9 },
  swatches: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 23, height: 23, borderRadius: 12, borderWidth: 1, borderColor: '#fff' },
  selectedSwatch: { borderWidth: 3, borderColor: INK },
  divider: { height: 1, backgroundColor: '#d8d8d8' },
  outfitChoice: { minWidth: 54, minHeight: 30, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1, borderColor: '#fff', borderRadius: 8, backgroundColor: '#fff' },
  selectedOutfit: { borderWidth: 2, borderColor: INK },
  outfitLabel: { color: '#777', fontSize: 9, fontWeight: '800' },
  selectedOutfitLabel: { color: INK },
  capStatus: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: '#d8d8d8' },
  capUnlocked: { backgroundColor: '#b9d6cd' },
  capStatusText: { color: INK, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  helperText: { marginTop: 8, color: INK, fontSize: 11, fontWeight: '700', textAlign: 'center', backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
  nameInput: { flex: 1, minHeight: 32, paddingHorizontal: 8, borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 8, color: INK, fontSize: 12 },
  saveNameButton: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#478978' },
  saveNameDisabled: { backgroundColor: '#a8a8a8' },
  saveNameLabel: { color: '#fff', fontSize: 9, fontWeight: '900' },
});