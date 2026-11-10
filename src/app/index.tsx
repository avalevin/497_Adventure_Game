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
    <GameFrame activeTab="HOME"
    //   footer={(
    //   <>
    //     <Pressable accessibilityRole="button" style={styles.questButton} onPress={() => router.navigate('/quests')}>
    //       <Ionicons name="add" size={48} color="#fff" />
    //       <Text style={styles.questLabel}>BEGIN NEW QUEST</Text>
    //     </Pressable>
    //   </>
    // )}
    >
      {/* <Text style={styles.gameTitle}>Adventure Quest</Text> */}


      {/* // to add: if user is logged in, show "pets", else show "press begin to start" prompt */}
      <Pressable accessibilityRole="button" style={styles.startPrompt} onPress={() => router.navigate('/login')}>
        <Text style={styles.playIcon}>▶️</Text>
        <Text style={styles.startPromptText}>PRESS BEGIN TO START</Text>
      </Pressable>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: '#686868', fontSize: 10, letterSpacing: 0.4, textAlign: 'center' },
  // gameTitle: { marginTop: 120, color: '#2d2d2d', fontSize: 34, fontWeight: '900', lineHeight: 39, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace'},
  startPrompt: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10, gap: 5, marginTop: 380 },
  playIcon: { fontSize: 16 },
  startPromptText: { color: INK, fontSize: 15, fontWeight: '900', letterSpacing: 0.3, fontFamily: 'monospace' },
  sectionTitle: { marginHorizontal: 18, marginTop: 0, marginBottom: 12, color: '#666', fontSize: 14, fontWeight: '800', letterSpacing: 0.4, fontFamily: 'monospace' },
  questButton: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 13, marginHorizontal: 13, paddingHorizontal: 15, borderRadius: 15, backgroundColor: '#478978' },
  questLabel: { color: '#fff', fontSize: 20, fontWeight: '900', lineHeight: 24, letterSpacing: 0.5, fontFamily: 'monospace' },
});
