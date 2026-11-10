import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { db } from "../../firebase";
import { collection, addDoc } from "firebase/firestore";

// const testFirebase = async () => {
//   try {
//     const docRef = await addDoc(collection(db, "test"), {
//       message: "Firebase is connected!",
//       timestamp: new Date(),
//     });

//     console.log("Document written with ID:", docRef.id);
//   } catch (error) {
//     console.error("Firebase error:", error);
//   }
// };

const INK = '#343434';

export default function Index() {
  const router = useRouter();

  return (
    <GameFrame activeTab="PETS" footer={(
      <>
        <Text style={styles.sectionTitle}>Adventure Quest</Text>
        <Pressable accessibilityRole="button" style={styles.questButton} onPress={() => router.navigate('/quests')}>
          <Ionicons name="add" size={48} color="#fff" />
          <Text style={styles.questLabel}>BEGIN NEW{'\n'}QUEST</Text>
        </Pressable>
      </>
    )}>
      <Text style={styles.eyebrow}>A COZY OUTDOOR ADVENTURE</Text>
      <Text style={styles.gameTitle}>GAME{'\n'}TITLE</Text>

      <View style={styles.artBox}>
        <View style={styles.diagonalOne} />
        <View style={styles.diagonalTwo} />
        <Text style={styles.welcome}>WELCOME</Text>
      </View>

      <Pressable accessibilityRole="button" style={styles.startPrompt} onPress={() => router.navigate('/login')}>
        <Text style={styles.playIcon}>▶️</Text>
        <Text style={styles.startPromptText}>PRESS BEGIN TO START</Text>
      </Pressable>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: '#686868', fontSize: 10, letterSpacing: 0.4, textAlign: 'center' },
  gameTitle: { marginTop: 14, marginBottom: 13, color: '#2d2d2d', fontSize: 34, fontWeight: '900', lineHeight: 39, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace' },
  artBox: { width: '100%', height: '38%', minHeight: 118, maxHeight: 190, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', borderWidth: 2, borderColor: INK, backgroundColor: '#e6e6e6', paddingBottom: 8 },
  diagonalOne: { position: 'absolute', width: '135%', height: 1, backgroundColor: '#999', transform: [{ rotate: '31deg' }] },
  diagonalTwo: { position: 'absolute', width: '135%', height: 1, backgroundColor: '#999', transform: [{ rotate: '-31deg' }] },
  welcome: { color: '#666', fontSize: 9 },
  startPrompt: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 10 },
  playIcon: { fontSize: 16 },
  startPromptText: { color: INK, fontSize: 15, fontWeight: '900', letterSpacing: 0.3, fontFamily: 'monospace' },
  sectionTitle: { marginHorizontal: 18, marginTop: 0, marginBottom: 12, color: '#666', fontSize: 14, fontWeight: '800', letterSpacing: 0.4, fontFamily: 'monospace' },
  questButton: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 13, marginHorizontal: 13, paddingHorizontal: 15, borderRadius: 15, backgroundColor: '#478978' },
  questLabel: { color: '#fff', fontSize: 20, fontWeight: '900', lineHeight: 24, letterSpacing: 0.5, fontFamily: 'monospace' },
});
