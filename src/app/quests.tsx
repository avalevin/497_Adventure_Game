import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

const INK = '#343434';
const PAPER = '#f3f3f3';

type ReportMethod = 'draw' | 'record' | 'write';

const quests = [
  { id: 'leaves', title: 'Leaf Detective', prompt: 'Find three leaves that look different.', icon: 'leaf' as const, color: '#719875', tag: 'LOOK CLOSELY' },
  { id: 'sounds', title: 'Sound Scout', prompt: 'Listen for a bird, breeze, or other outdoor sound.', icon: 'ear' as const, color: '#6486a6', tag: 'USE YOUR EARS' },
  // { id: 'clouds', title: 'Cloud Watcher', prompt: 'Find a cloud that looks like something.', icon: 'cloud' as const, color: '#8d8ab2', tag: 'LOOK UP' },
  // { id: 'colors', title: 'Color Collector', prompt: 'Spot two different colors in nature.', icon: 'color-palette' as const, color: '#c17d5c', tag: 'FIND A PAIR' },
];

const reportMethods: { id: ReportMethod; title: string; detail: string; icon: 'brush' | 'mic' | 'pencil' }[] = [
  { id: 'draw', title: 'Draw it', detail: 'Make a picture', icon: 'brush' },
  { id: 'record', title: 'Record it', detail: 'Tell what you found', icon: 'mic' },
  { id: 'write', title: 'Write it', detail: 'Describe it in words', icon: 'pencil' },
];

const destinations = [
  { label: 'HOME', page: 'index', icon: 'add' as const },
  { label: 'PETS', page: 'pets', icon: 'paw' as const },
  { label: 'ME', page: 'me', icon: 'person' as const },
];

export default function QuestsScreen() {
  const router = useRouter();
  const [selectedQuest, setSelectedQuest] = useState(quests[0].id);
  const [selectedMethod, setSelectedMethod] = useState<ReportMethod | null>(null);
  const [started, setStarted] = useState(false);
  const currentQuest = quests.find((quest) => quest.id === selectedQuest) ?? quests[0];

  const chooseQuest = (id: string) => {
    setSelectedQuest(id);
    setStarted(false);
  };

  const chooseMethod = (method: ReportMethod) => {
    setSelectedMethod(method);
    setStarted(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.device}>
          <View style={styles.systemBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/settings')}>
              <Ionicons name="settings" size={20} color="#fff" />
            </Pressable>
          </View>

          <View style={styles.consoleFrame}>
            <View style={styles.powerLabel}>
              <View style={styles.powerDot} />
              <Text style={styles.microText}>POWER</Text>
            </View>
            <View style={styles.gameScreen}>
              <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={styles.eyebrow}>A COZY OUTDOOR ADVENTURE</Text>
                <Text style={styles.gameTitle}>PICK A QUEST</Text>
                <Text style={styles.intro}>Choose something to notice outside. Stay with your grown-up, and look without picking or touching.</Text>

                <View style={styles.questList}>
                  {quests.map((quest) => {
                    const active = selectedQuest === quest.id;
                    return (
                      <Pressable
                        key={quest.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => chooseQuest(quest.id)}
                        style={[styles.questCard, active && styles.selectedQuestCard]}
                      >
                        <View style={[styles.questIcon, { backgroundColor: quest.color }]}>
                          <Ionicons name={quest.icon} size={21} color="#fff" />
                        </View>
                        <View style={styles.questCopy}>
                          <Text style={styles.questTag}>{quest.tag}</Text>
                          <Text style={styles.questTitle}>{quest.title}</Text>
                          <Text style={styles.questPrompt}>{quest.prompt}</Text>
                        </View>
                        <Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={active ? '#478978' : '#aaa'} />
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.reportHeading}>HOW WILL YOU SHARE IT?</Text>
                <View style={styles.methodRow}>
                  {reportMethods.map((method) => {
                    const active = selectedMethod === method.id;
                    return (
                      <Pressable
                        key={method.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => chooseMethod(method.id)}
                        style={[styles.methodCard, active && styles.selectedMethodCard]}
                      >
                        <Ionicons name={method.icon} size={20} color={active ? '#fff' : INK} />
                        <Text style={[styles.methodTitle, active && styles.selectedMethodText]}>{method.title}</Text>
                        <Text style={[styles.methodDetail, active && styles.selectedMethodText]}>{method.detail}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !selectedMethod }}
                  disabled={!selectedMethod}
                  onPress={() => setStarted(true)}
                  style={[styles.beginButton, !selectedMethod && styles.disabledButton]}
                >
                  <Text style={styles.beginLabel}>{started ? 'QUEST READY!' : 'LET’S GO!'}</Text>
                  <Ionicons name={started ? 'checkmark' : 'arrow-forward'} size={19} color="#fff" />
                </Pressable>
                {started && (
                  <Text accessibilityLiveRegion="polite" style={styles.confirmation}>
                    {currentQuest.title} · {reportMethods.find((method) => method.id === selectedMethod)?.title}. Reporting tools are coming soon.
                  </Text>
                )}
              </ScrollView>
            </View>
          </View>

          {/* <Text style={styles.sectionTitle}>Adventure Quest</Text>
          <Pressable accessibilityRole="button" style={styles.questButton} onPress={() => { setSelectedQuest(quests[0].id); setSelectedMethod(null); setStarted(false); }}>
            <Ionicons name="refresh" size={32} color="#fff" />
            <Text style={styles.questLabel}>CHOOSE A{ '\n' }NEW QUEST</Text>
          </Pressable> */}

          <View style={styles.bottomBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Quick action" style={styles.largePlus}>
              <View style={styles.plusHorizontal} />
              <View style={styles.plusVertical} />
            </Pressable>
            <View style={styles.destinations}>
              {destinations.map((destination) => {
                const active = destination.label === 'QUESTS';
                return (
                  <Pressable
                    key={destination.page}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => router.navigate(`../${destination.page}`)}
                    style={styles.destination}
                  >
                    <View style={[styles.destinationIcon, active && styles.activeDestination]}>
                      <Ionicons name={destination.icon} size={24} color="#fff" />
                    </View>
                    <Text style={styles.destinationLabel}>{destination.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.grip}>
            <View style={styles.gripLine} />
            <View style={styles.gripLine} />
            <View style={styles.gripLine} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f6f6f6' },
  scrollContent: { flexGrow: 1, paddingHorizontal: 7, paddingVertical: 5 },
  device: { flex: 1, minHeight: 500, overflow: 'hidden', borderWidth: 2, borderColor: '#929292', borderRadius: 25, backgroundColor: '#ACD7EC' },
  systemBar: { height: 34, justifyContent: 'center', paddingHorizontal: 17, borderBottomWidth: 1, borderBottomColor: '#c6c6c6' },
  consoleFrame: { flex: 1, minHeight: 415, marginHorizontal: 13, marginTop: 20, marginBottom: 11, paddingTop: 17, paddingHorizontal: 14, paddingBottom: 12, borderRadius: 10, backgroundColor: '#303030' },
  powerLabel: { position: 'absolute', top: 4, left: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  powerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#c9c9c9' },
  microText: { color: '#ccc', fontSize: 7, letterSpacing: 0.5 },
  gameScreen: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingTop: '12%', backgroundColor: PAPER },
  contentScroll: { width: '100%' },
  content: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#686868', fontSize: 10, letterSpacing: 0.4, textAlign: 'center' },
  gameTitle: { marginTop: 10, marginBottom: 8, color: '#2d2d2d', fontSize: 25, fontWeight: '900', lineHeight: 30, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace' },
  intro: { width: '100%', marginBottom: 11, color: '#686868', fontSize: 11, lineHeight: 16, textAlign: 'center' },
  questList: { width: '100%', gap: 7 },
  questCard: { minHeight: 69, flexDirection: 'row', alignItems: 'center', gap: 9, padding: 8, borderWidth: 1, borderColor: '#dedede', borderRadius: 10, backgroundColor: '#fff' },
  selectedQuestCard: { borderColor: '#478978', backgroundColor: '#f7fbf8' },
  questIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  questCopy: { flex: 1 },
  questTag: { color: '#888', fontSize: 7, fontWeight: '800', letterSpacing: 0.7 },
  questTitle: { marginTop: 2, color: INK, fontSize: 12, fontWeight: '900' },
  questPrompt: { marginTop: 2, color: '#777', fontSize: 9, lineHeight: 12 },
  reportHeading: { alignSelf: 'flex-start', marginTop: 13, marginBottom: 7, color: INK, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  methodRow: { width: '100%', flexDirection: 'row', gap: 7 },
  methodCard: { flex: 1, minHeight: 74, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1, borderColor: '#d8d8d8', borderRadius: 9, backgroundColor: '#e9e9e9' },
  selectedMethodCard: { borderColor: INK, backgroundColor: INK },
  methodTitle: { marginTop: 4, color: INK, fontSize: 10, fontWeight: '900' },
  methodDetail: { marginTop: 2, color: '#777', fontSize: 7, textAlign: 'center' },
  selectedMethodText: { color: '#fff' },
  beginButton: { width: '100%', minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10, borderRadius: 9, backgroundColor: '#478978' },
  disabledButton: { backgroundColor: '#a8a8a8' },
  beginLabel: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  confirmation: { marginTop: 7, color: '#5e7b60', fontSize: 9, lineHeight: 13, textAlign: 'center' },
  sectionTitle: { marginHorizontal: 18, marginTop: 0, marginBottom: 12, color: '#666', fontSize: 14, fontWeight: '800', letterSpacing: 0.4, fontFamily: 'monospace' },
  questButton: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 13, marginHorizontal: 13, paddingHorizontal: 15, borderRadius: 15, backgroundColor: '#478978' },
  questLabel: { color: '#fff', fontSize: 20, fontWeight: '900', lineHeight: 24, letterSpacing: 0.5, fontFamily: 'monospace' },
  bottomBar: { minHeight: 116, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 21, paddingTop: 10, paddingBottom: 12 },
  largePlus: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  plusHorizontal: { position: 'absolute', width: 108, height: 36, borderRadius: 5, backgroundColor: INK },
  plusVertical: { position: 'absolute', width: 36, height: 108, borderRadius: 5, backgroundColor: INK },
  destinations: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  destination: { minWidth: 54, alignItems: 'center', gap: 5 },
  destinationIcon: { width: 55, height: 55, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: '#888' },
  activeDestination: { backgroundColor: '#3b3b3b' },
  destinationLabel: { color: '#777', fontSize: 8, letterSpacing: 0.2 },
  grip: { height: 47, flexDirection: 'row', justifyContent: 'flex-end', gap: 11, paddingRight: 40, paddingTop: 5 },
  gripLine: { width: 7, height: 48, borderRadius: 4, backgroundColor: '#bdbdbd', transform: [{ rotate: '26deg' }] },
});
