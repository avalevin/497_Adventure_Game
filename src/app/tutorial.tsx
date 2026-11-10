import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { GameControlPressable } from '../components/game-control';

const INK = '#343434';

export default function TutorialScreen() {
  const router = useRouter();

  return (
    <GameFrame>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>WELCOME, ADVENTURER</Text>
        <Text style={styles.title}>HOW TO PLAY</Text>
        <Text style={styles.description}>Choose a little quest, explore outside with your grown-up, and share what you discover.</Text>
        <View style={styles.steps}>
          <Step number="1" title="Pick a quest" detail="Choose something in nature to find." icon="map-outline" />
          <Step number="2" title="Explore together" detail="Stay with your grown-up as you look around." icon="leaf-outline" />
          <Step number="3" title="Share what you saw" detail="Draw it, record it, or write about it." icon="color-palette-outline" />
        </View>
        <GameControlPressable controlId="tutorial:continue" accessibilityRole="button" accessibilityLabel="Continue to home" style={styles.button} onPress={() => router.replace('/')}>
          <Text style={styles.buttonText}>START ADVENTURING</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </GameControlPressable>
      </ScrollView>
    </GameFrame>
  );
}

function Step({ number, title, detail, icon }: { number: string; title: string; detail: string; icon: 'map-outline' | 'leaf-outline' | 'color-palette-outline' }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepIcon}><Ionicons name={icon} size={20} color="#478978" /></View>
      <View style={styles.stepCopy}>
        <Text style={styles.stepTitle}>{number}. {title}</Text>
        <Text style={styles.stepDetail}>{detail}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, width: '100%' },
  content: { width: '100%', flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 18 },
  eyebrow: { color: '#777', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  title: { marginTop: 6, color: INK, fontSize: 27, fontWeight: '900', letterSpacing: 0.7, fontFamily: 'monospace' },
  description: { marginTop: 8, color: '#777', fontSize: 12, lineHeight: 18, textAlign: 'center' },
  steps: { width: '100%', gap: 10, marginTop: 24 },
  step: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 11, padding: 10, borderRadius: 10, backgroundColor: '#e8e8e8' },
  stepIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#fff' },
  stepCopy: { flex: 1 },
  stepTitle: { color: INK, fontSize: 12, fontWeight: '900' },
  stepDetail: { marginTop: 3, color: '#777', fontSize: 10, lineHeight: 14 },
  button: { width: '100%', minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20, borderRadius: 10, backgroundColor: '#478978' },
  buttonText: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.7 },
});
