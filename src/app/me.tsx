import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';

const INK = '#343434';
const skinTones = ['#f3c9a5', '#bd805d', '#80513d'];
const outfitColors = ['#478978', '#637da8', '#c16d63', '#d3a348'];

export default function MeScreen() {
  const [skinIndex, setSkinIndex] = useState(0);
  const [outfitIndex, setOutfitIndex] = useState(0);
  const [accessory, setAccessory] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateAvatar = (update: () => void) => {
    update();
    setSaved(false);
  };

  return (
    <GameFrame activeTab="ME">
      <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.gameContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>YOUR ADVENTURER</Text>
        <Text style={styles.title}>MAKE IT YOU</Text>

        <View style={styles.avatarStage}>
          <View style={styles.avatarShadow} />
          <View style={[styles.avatarHead, { backgroundColor: skinTones[skinIndex] }]}>
            {accessory && <View style={styles.avatarHat} />}
            <View style={styles.avatarEyes}><View style={styles.eye} /><View style={styles.eye} /></View>
            <View style={styles.avatarSmile} />
          </View>
          <View style={[styles.avatarBody, { backgroundColor: outfitColors[outfitIndex] }]}>
            <Text style={styles.avatarPlaceholder}>AVATAR ART</Text>
          </View>
        </View>

        <View style={styles.playerTag}>
          <Text style={styles.playerName}>ADVENTURER</Text>
          <Text style={styles.level}>LV 01</Text>
        </View>

        <View style={styles.customizePanel}>
          <Text style={styles.sectionTitle}>CUSTOMIZE</Text>
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Skin tone</Text><Text style={styles.optionHint}>Choose a look</Text></View>
            <View style={styles.swatches}>
              {skinTones.map((color, index) => (
                <Pressable key={color} accessibilityRole="button" accessibilityLabel={`Skin tone ${index + 1}`} accessibilityState={{ selected: skinIndex === index }} onPress={() => updateAvatar(() => setSkinIndex(index))} style={[styles.swatch, { backgroundColor: color }, skinIndex === index && styles.selectedSwatch]} />
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Outfit</Text><Text style={styles.optionHint}>Pick your color</Text></View>
            <View style={styles.swatches}>
              {outfitColors.map((color, index) => (
                <Pressable key={color} accessibilityRole="button" accessibilityLabel={`Outfit color ${index + 1}`} accessibilityState={{ selected: outfitIndex === index }} onPress={() => updateAvatar(() => setOutfitIndex(index))} style={[styles.swatch, { backgroundColor: color }, outfitIndex === index && styles.selectedSwatch]} />
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: accessory }} onPress={() => updateAvatar(() => setAccessory(!accessory))} style={styles.optionRow}>
            <View style={styles.optionCopy}><Text style={styles.optionTitle}>Explorer cap</Text><Text style={styles.optionHint}>Simple accessory placeholder</Text></View>
            <View style={[styles.toggle, accessory && styles.toggleOn]}><View style={[styles.toggleKnob, accessory && styles.toggleKnobOn]} /></View>
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={() => setSaved(true)} style={[styles.saveButton, saved && styles.savedButton]}>
          <Ionicons name={saved ? 'checkmark' : 'save-outline'} size={18} color="#fff" />
          <Text style={styles.saveLabel}>{saved ? 'AVATAR SAVED' : 'SAVE AVATAR'}</Text>
        </Pressable>
        <Text style={styles.helperText}>Avatar art is a placeholder. Your choices stay on this screen for now.</Text>
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  bodyScroll: { width: '100%' },
  gameContent: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#777', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  title: { marginTop: 4, color: INK, fontSize: 23, fontWeight: '900', letterSpacing: 0.6, fontFamily: 'monospace' },
  avatarStage: { width: '100%', height: 180, alignItems: 'center', justifyContent: 'flex-end', marginTop: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#d6d6d6', borderRadius: 12, backgroundColor: '#e9e9e9' },
  avatarShadow: { position: 'absolute', bottom: 11, width: 104, height: 17, borderRadius: 12, backgroundColor: '#d2d2d2' },
  avatarHead: { position: 'absolute', zIndex: 1, top: 24, width: 76, height: 78, alignItems: 'center', justifyContent: 'center', borderRadius: 32 },
  avatarHat: { position: 'absolute', top: -7, width: 83, height: 20, borderWidth: 2, borderColor: INK, borderRadius: 7, backgroundColor: '#d3a348' },
  avatarEyes: { flexDirection: 'row', gap: 23, marginTop: 8 },
  eye: { width: 5, height: 7, borderRadius: 3, backgroundColor: INK },
  avatarSmile: { width: 13, height: 6, marginTop: 7, borderBottomWidth: 2, borderColor: INK, borderRadius: 8 },
  avatarBody: { width: 108, height: 62, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: INK, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  avatarPlaceholder: { marginTop: 13, color: '#fff', fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  playerTag: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 8 },
  playerName: { color: INK, fontSize: 12, fontWeight: '900', letterSpacing: 0.7 },
  level: { marginLeft: 3, color: '#777', fontSize: 9, fontWeight: '800' },
  customizePanel: { width: '100%', marginTop: 12, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#e9e9e9' },
  sectionTitle: { marginBottom: 5, color: '#777', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  optionRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  optionCopy: { flex: 1 },
  optionTitle: { color: INK, fontSize: 12, fontWeight: '700' },
  optionHint: { marginTop: 2, color: '#888', fontSize: 9 },
  swatches: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 23, height: 23, borderRadius: 12, borderWidth: 1, borderColor: '#fff' },
  selectedSwatch: { borderWidth: 3, borderColor: INK },
  divider: { height: 1, backgroundColor: '#d8d8d8' },
  toggle: { width: 42, height: 24, justifyContent: 'center', padding: 3, borderRadius: 12, backgroundColor: '#bcbcbc' },
  toggleOn: { backgroundColor: '#478978' },
  toggleKnob: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#fff' },
  toggleKnobOn: { alignSelf: 'flex-end' },
  saveButton: { width: '100%', minHeight: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10, borderRadius: 9, backgroundColor: INK },
  savedButton: { backgroundColor: '#478978' },
  saveLabel: { color: '#fff', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
  helperText: { marginTop: 7, color: '#888', fontSize: 8, textAlign: 'center' },
});
