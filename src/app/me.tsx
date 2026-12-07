import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import GameFrame from '../components/frame';
import { useUserData } from '../hooks/useUserData';
import { updateUserAvatar, updateUserExplorerCapColor, updateUsername, type ExplorerCapColor } from '../lib/userData';
import { GameControlPressable } from '../components/game-control';

const INK = '#343434';
const outfits = ['Dress', 'Pants'] as const;
const skinTones = ['#f3c9a5', '#bd805d', '#80513d'] as const;
type AvatarOutfit = (typeof outfits)[number];
type HairLength = 'Short' | 'Long';
type AvatarOption = { id: string; image: number; skinIndex: number; outfit: AvatarOutfit; hairLength: HairLength };
const avatarOptions: AvatarOption[] = [
  { id: 'avatar1s.png', image: require('../assets/avatar1s.png'), skinIndex: 0, outfit: 'Dress', hairLength: 'Long' },
  { id: 'avatar2s.png', image: require('../assets/avatar2s.png'), skinIndex: 1, outfit: 'Dress', hairLength: 'Long' },
  { id: 'avatar3s.png', image: require('../assets/avatar3s.png'), skinIndex: 2, outfit: 'Dress', hairLength: 'Long' },
  { id: 'avatar4s.png', image: require('../assets/avatar4s.png'), skinIndex: 0, outfit: 'Pants', hairLength: 'Short' },
  { id: 'avatar5s.png', image: require('../assets/avatar5s.png'), skinIndex: 1, outfit: 'Pants', hairLength: 'Short' },
  { id: 'avatar6s.png', image: require('../assets/avatar6s.png'), skinIndex: 2, outfit: 'Pants', hairLength: 'Short' },
  { id: 'blond_short_dress.png', image: require('../assets/blond_short_dress.png'), skinIndex: 0, outfit: 'Dress', hairLength: 'Short' },
  { id: 'brunette_short_dress.png', image: require('../assets/brunette_short_dress.png'), skinIndex: 1, outfit: 'Dress', hairLength: 'Short' },
  { id: 'darkbrunette_long_pants.png', image: require('../assets/darkbrunette_long_pants.png'), skinIndex: 2, outfit: 'Dress', hairLength: 'Short' },
  { id: 'blonde_long_pants.png', image: require('../assets/blonde_long_pants.png'), skinIndex: 0, outfit: 'Pants', hairLength: 'Long' },
  { id: 'brunette_long_pants.png', image: require('../assets/brunette_long_pants.png'), skinIndex: 1, outfit: 'Pants', hairLength: 'Long' },
  { id: 'darkbrunette_short_dress.png', image: require('../assets/darkbrunette_short_dress.png'), skinIndex: 2, outfit: 'Pants', hairLength: 'Long' },
];
const explorerCapImages = {
  teal: require('../assets/explorer_cap.png'),
  yellow: require('../assets/yellow_explorer_cap.png'),
  red: require('../assets/red_explorer_cap.png'),
} as const;
const explorerCapOptions: { color: ExplorerCapColor; label: string; swatch: string | null }[] = [
  { color: 'teal', label: 'Teal cap', swatch: '#27b6b6' },
  { color: 'yellow', label: 'Yellow cap', swatch: '#f6e52b' },
  { color: 'red', label: 'Red cap', swatch: '#e5242b' },
  { color: 'none', label: 'No cap', swatch: null },
];

export default function MeScreen() {
  const { user, profile, pets, error: dataError } = useUserData();
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [nameStatus, setNameStatus] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [savingCapColor, setSavingCapColor] = useState(false);
  const [capColorError, setCapColorError] = useState('');
  const avatarId = avatarOverride || (profile?.avatar && avatarOptions.some((option) => option.id === profile.avatar) ? profile.avatar : 'avatar3s.png');
  const selectedAvatar = avatarOptions.find((option) => option.id === avatarId) ?? avatarOptions[2];
  const skinIndex = selectedAvatar.skinIndex;
  const explorerCapUnlocked = pets.length >= 4;
  const explorerCapColor = profile?.explorerCapColor ?? 'teal';

  const updateAvatar = async (avatar: AvatarOption) => {
    setAvatarOverride(avatar.id);
    setSaved(false);
    setSaveError('');
    if (!user) return;
    try {
      await updateUserAvatar(user.uid, avatar.id);
      setSaved(true);
    } catch {
      setSaveError('Could not save your avatar. Please try again.');
    }
  };

  const selectAvatar = (changes: Partial<Pick<AvatarOption, 'skinIndex' | 'outfit' | 'hairLength'>>) => {
    const nextAvatar = avatarOptions.find((option) =>
      option.skinIndex === (changes.skinIndex ?? selectedAvatar.skinIndex)
      && option.outfit === (changes.outfit ?? selectedAvatar.outfit)
      && option.hairLength === (changes.hairLength ?? selectedAvatar.hairLength));
    if (nextAvatar) void updateAvatar(nextAvatar);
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

  const selectExplorerCapColor = async (color: ExplorerCapColor) => {
    if (!user || savingCapColor) return;
    setSavingCapColor(true);
    setCapColorError('');
    try {
      await updateUserExplorerCapColor(user.uid, color);
    } catch {
      setCapColorError('Could not save your cap choice. Please try again.');
    } finally {
      setSavingCapColor(false);
    }
  };

  return (
    <GameFrame activeTab="ME">
      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.gameContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, styles.textBackground]}>{profile?.username || 'YOUR ADVENTURER'}</Text>

        <View style={styles.avatarStage}>
          <Image source={selectedAvatar.image} style={styles.avatarImage} resizeMode="contain" accessibilityLabel={`${selectedAvatar.outfit} avatar, ${selectedAvatar.hairLength.toLowerCase()} hair, skin tone ${skinIndex + 1}${explorerCapUnlocked && explorerCapColor !== 'none' ? `, wearing ${explorerCapColor} explorer cap` : ''}`} />
          {explorerCapUnlocked && explorerCapColor !== 'none' && <View style={styles.avatarHat} pointerEvents="none"><Image source={explorerCapImages[explorerCapColor]} style={styles.avatarCapImage} resizeMode="contain" accessible={false} /></View>}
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
                <GameControlPressable key={color} controlId={`me:skin:${index}`} accessibilityRole="button" accessibilityLabel={`Skin tone ${index + 1}`} accessibilityState={{ selected: skinIndex === index }} onPress={() => selectAvatar({ skinIndex: index })} style={[styles.swatch, { backgroundColor: color }, skinIndex === index && styles.selectedSwatch]} />
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Outfit</Text></View>
            <View style={styles.swatches}>
              {outfits.map((outfit) => (
                <GameControlPressable key={outfit} controlId={`me:outfit:${outfit.toLowerCase()}`} accessibilityRole="button" accessibilityLabel={outfit} accessibilityState={{ selected: selectedAvatar.outfit === outfit }} onPress={() => selectAvatar({ outfit })} style={[styles.outfitChoice, selectedAvatar.outfit === outfit && styles.selectedOutfit]}>
                  <Text style={[styles.outfitLabel, selectedAvatar.outfit === outfit && styles.selectedOutfitLabel]}>{outfit}</Text>
                </GameControlPressable>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Hair length</Text></View>
            <View style={styles.swatches}>
              {(['Short', 'Long'] as const).map((hairLength) => (
                <GameControlPressable key={hairLength} controlId={`me:hair:${hairLength.toLowerCase()}`} accessibilityRole="button" accessibilityLabel={`${hairLength} hair`} accessibilityState={{ selected: selectedAvatar.hairLength === hairLength }} onPress={() => selectAvatar({ hairLength })} style={[styles.outfitChoice, selectedAvatar.hairLength === hairLength && styles.selectedOutfit]}>
                  <Text style={[styles.outfitLabel, selectedAvatar.hairLength === hairLength && styles.selectedOutfitLabel]}>{hairLength}</Text>
                </GameControlPressable>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Explorer cap</Text><Text style={styles.optionHint}>{explorerCapUnlocked ? 'Unlocked with 4 pets' : `Earn 4 pets to unlock · ${pets.length}/4`}</Text></View>
            <View style={[styles.capStatus, explorerCapUnlocked && styles.capUnlocked]}><Text style={styles.capStatusText}>{explorerCapUnlocked ? 'UNLOCKED' : 'LOCKED'}</Text></View>
          </View>
          {explorerCapUnlocked && (
            <>
              <View style={styles.divider} />
              <View style={styles.capOptionsRow}>
                <View style={styles.optionCopy}>
                  <Text style={styles.optionTitle}>Cap color</Text>
                  <Text style={styles.optionHint}>Choose a color or no cap.</Text>
                </View>
                <View style={styles.capOptions}>
                  {explorerCapOptions.map((option) => {
                    const selected = explorerCapColor === option.color;
                    return (
                      <GameControlPressable
                        key={option.color}
                        controlId={`me:cap:${option.color}`}
                        accessibilityRole="button"
                        accessibilityLabel={option.label}
                        accessibilityState={{ selected, disabled: savingCapColor }}
                        disabled={savingCapColor}
                        onPress={() => { void selectExplorerCapColor(option.color); }}
                        style={[styles.capOption, selected && styles.selectedCapOption, savingCapColor && styles.capOptionDisabled]}
                      >
                        {option.swatch ? <View style={[styles.capSwatch, { backgroundColor: option.swatch }]} /> : <Text style={styles.noCapLabel}>OFF</Text>}
                      </GameControlPressable>
                    );
                  })}
                </View>
              </View>
              {!!capColorError && <Text accessibilityLiveRegion="polite" style={styles.error}>{capColorError}</Text>}
            </>
          )}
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
  avatarStage: { width: '100%', height: 195, alignItems: 'center', justifyContent: 'flex-end', marginTop: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#d6d6d6', borderRadius: 12, backgroundColor: '#fff' },
  avatarImage: { width: 170, height: 170 },
  avatarHat: { position: 'absolute', top: -45, alignSelf: 'center', width: 170, height: 170 },
  avatarCapImage: { width: '100%', height: '100%' },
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
  capOptionsRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  capOptions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  capOption: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', borderRadius: 16, backgroundColor: '#f0f0f0' },
  selectedCapOption: { borderColor: INK },
  capOptionDisabled: { opacity: 0.6 },
  capSwatch: { width: 17, height: 17, borderRadius: 9 },
  noCapLabel: { color: INK, fontSize: 7, fontWeight: '900' },
  helperText: { marginTop: 8, color: INK, fontSize: 11, fontWeight: '700', textAlign: 'center', backgroundColor: '#fff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
  nameInput: { flex: 1, minHeight: 32, paddingHorizontal: 8, borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 8, color: INK, fontSize: 12 },
  saveNameButton: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#478978' },
  saveNameDisabled: { backgroundColor: '#a8a8a8' },
  saveNameLabel: { color: '#fff', fontSize: 9, fontWeight: '900' },
});
