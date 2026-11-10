import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';

const INK = '#343434';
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

export default function QuestsScreen() {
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
    <GameFrame activeTab="QUESTS">
      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.gameTitle, styles.textBackground]}>PICK A QUEST</Text>
        <Text style={[styles.intro, styles.textBackground]}>Choose an AdventureQuest to complete outside. </Text>

        <View style={styles.questList}>
          {quests.map((quest) => {
            const active = selectedQuest === quest.id;
            return (
              <Pressable key={quest.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => chooseQuest(quest.id)} style={[styles.questCard, active && styles.selectedQuestCard]}>
                <View style={[styles.questIcon, { backgroundColor: quest.color }]}><Ionicons name={quest.icon} size={21} color="#fff" /></View>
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

        <Text style={[styles.reportHeading, styles.textBackground]}>HOW WILL YOU SHARE IT?</Text>
        <View style={styles.methodRow}>
          {reportMethods.map((method) => {
            const active = selectedMethod === method.id;
            return (
              <Pressable key={method.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => chooseMethod(method.id)} style={[styles.methodCard, active && styles.selectedMethodCard]}>
                <Ionicons name={method.icon} size={20} color={active ? '#fff' : INK} />
                <Text style={[styles.methodTitle, active && styles.selectedMethodText]}>{method.title}</Text>
                <Text style={[styles.methodDetail, active && styles.selectedMethodText]}>{method.detail}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable accessibilityRole="button" accessibilityState={{ disabled: !selectedMethod }} disabled={!selectedMethod} onPress={() => setStarted(true)} style={[styles.beginButton, !selectedMethod && styles.disabledButton]}>
          <Text style={styles.beginLabel}>{started ? 'QUEST READY!' : 'LET’S GO!'}</Text>
          <Ionicons name={started ? 'checkmark' : 'arrow-forward'} size={19} color="#fff" />
        </Pressable>
        {started && (
          <Text accessibilityLiveRegion="polite" style={styles.confirmation}>
            {currentQuest.title} · {reportMethods.find((method) => method.id === selectedMethod)?.title}. Reporting tools are coming soon.
          </Text>
        )}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  contentScroll: { width: '100%', maxWidth: '100%', flexShrink: 1 },
  content: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  eyebrow: { color: '#686868', fontSize: 10, letterSpacing: 0.4, textAlign: 'center' },
  gameTitle: { marginTop: 10, marginBottom: 8, color: '#2d2d2d', fontSize: 25, fontWeight: '900', lineHeight: 30, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace' },
  intro: { width: '100%', marginBottom: 11, color: '#686868', fontSize: 11, lineHeight: 16, textAlign: 'center' },
  questList: { width: '100%', maxWidth: '100%', gap: 7 },
  questCard: { width: '100%', minWidth: 0, minHeight: 69, flexDirection: 'row', alignItems: 'center', gap: 9, padding: 8, borderWidth: 1, borderColor: '#dedede', borderRadius: 10, backgroundColor: '#fff' },
  selectedQuestCard: { borderColor: '#478978', backgroundColor: '#f7fbf8' },
  questIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  questCopy: { flex: 1, minWidth: 0 },
  questTag: { color: '#888', fontSize: 7, fontWeight: '800', letterSpacing: 0.7 },
  questTitle: { marginTop: 2, color: INK, fontSize: 12, fontWeight: '900' },
  questPrompt: { marginTop: 2, color: '#777', fontSize: 9, lineHeight: 12 },
  reportHeading: { alignSelf: 'flex-start', marginTop: 13, marginBottom: 7, color: INK, fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  methodRow: { width: '100%', maxWidth: '100%', flexDirection: 'row', gap: 7 },
  methodCard: { flex: 1, minWidth: 0, minHeight: 74, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1, borderColor: '#d8d8d8', borderRadius: 9, backgroundColor: '#e9e9e9' },
  selectedMethodCard: { borderColor: INK, backgroundColor: INK },
  methodTitle: { marginTop: 4, color: INK, fontSize: 10, fontWeight: '900' },
  methodDetail: { marginTop: 2, color: '#777', fontSize: 7, textAlign: 'center' },
  selectedMethodText: { color: '#fff' },
  beginButton: { width: '100%', maxWidth: '100%', minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10, borderRadius: 9, backgroundColor: '#478978' },
  disabledButton: { backgroundColor: '#a8a8a8' },
  beginLabel: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.8 },
  confirmation: { marginTop: 7, color: '#5e7b60', fontSize: 9, lineHeight: 13, textAlign: 'center' },
  textBackground: {
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    overflow: 'hidden',
  },
});
