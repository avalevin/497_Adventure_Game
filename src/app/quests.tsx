import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { useUserData } from '../hooks/useUserData';
import { completeQuestForUser, PET_CATALOG, type DiscoveryType, type Pet } from '../lib/userData';
import { GameControlPressable } from '../components/game-control';

const INK = '#343434';
const quests = [
  { id: 'leaves', title: 'Leaf Detective', prompt: 'Find three leaves that look different.', icon: 'leaf' as const, color: '#719875', tag: 'LOOK CLOSELY' },
  { id: 'sounds', title: 'Sound Scout', prompt: 'Listen for a bird, breeze, or other outdoor sound.', icon: 'ear' as const, color: '#6486a6', tag: 'USE YOUR EARS' },
  // { id: 'clouds', title: 'Cloud Watcher', prompt: 'Find a cloud that looks like something.', icon: 'cloud' as const, color: '#8d8ab2', tag: 'LOOK UP' },
  // { id: 'colors', title: 'Color Collector', prompt: 'Spot two different colors in nature.', icon: 'color-palette' as const, color: '#c17d5c', tag: 'FIND A PAIR' },
];

const reportMethods: { id: DiscoveryType; title: string; detail: string; icon: 'brush' | 'mic' | 'image' }[] = [
  { id: 'picture', title: 'Picture', detail: 'Take a photo', icon: 'image' },
  { id: 'drawing', title: 'Drawing', detail: 'Make a picture', icon: 'brush' },
  { id: 'recording', title: 'Recording', detail: 'Tell what you found', icon: 'mic' },
];

export default function QuestsScreen() {
  const router = useRouter();
  const { user, loading: userLoading, error: userError } = useUserData();
  const [selectedQuest, setSelectedQuest] = useState(quests[0].id);
  const [selectedMethod, setSelectedMethod] = useState<DiscoveryType | null>(null);
  const [awardedPet, setAwardedPet] = useState<Pet | null>(null);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completionError, setCompletionError] = useState('');
  const currentQuest = quests.find((quest) => quest.id === selectedQuest) ?? quests[0];

  const chooseQuest = (id: string) => {
    setSelectedQuest(id);
    setCompleted(false);
    setAwardedPet(null);
  };

  const chooseMethod = (method: DiscoveryType) => {
    setSelectedMethod(method);
    setCompleted(false);
    setAwardedPet(null);
  };

  const completeQuest = async () => {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!selectedMethod) return;

    setSaving(true);
    setCompletionError('');
    try {
      const pet = await completeQuestForUser(user.uid, currentQuest.title, selectedMethod);
      setAwardedPet(pet);
      setCompleted(true);
    } catch {
      setCompletionError('Could not save this quest. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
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
              <GameControlPressable key={quest.id} controlId={`quests:quest:${quest.id}`} accessibilityRole="button" accessibilityLabel={`Choose ${quest.title}`} accessibilityState={{ selected: active }} onPress={() => chooseQuest(quest.id)} style={[styles.questCard, active && styles.selectedQuestCard]}>
                <View style={[styles.questIcon, { backgroundColor: quest.color }]}><Ionicons name={quest.icon} size={21} color="#fff" /></View>
                <View style={styles.questCopy}>
                  <Text style={styles.questTag}>{quest.tag}</Text>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                  <Text style={styles.questPrompt}>{quest.prompt}</Text>
                </View>
                <Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={active ? '#478978' : '#aaa'} />
              </GameControlPressable>
            );
          })}
        </View>

        <Text style={[styles.reportHeading, styles.textBackground]}>HOW WILL YOU SHARE IT?</Text>
        <View style={styles.methodRow}>
          {reportMethods.map((method) => {
            const active = selectedMethod === method.id;
            return (
              <GameControlPressable key={method.id} controlId={`quests:method:${method.id}`} accessibilityRole="button" accessibilityLabel={`Choose ${method.title}`} accessibilityState={{ selected: active }} onPress={() => chooseMethod(method.id)} style={[styles.methodCard, active && styles.selectedMethodCard]}>
                <Ionicons name={method.icon} size={20} color={active ? '#fff' : INK} />
                <Text style={[styles.methodTitle, active && styles.selectedMethodText]}>{method.title}</Text>
                <Text style={[styles.methodDetail, active && styles.selectedMethodText]}>{method.detail}</Text>
              </GameControlPressable>
            );
          })}
        </View>

        <GameControlPressable controlId="quests:complete" accessibilityRole="button" accessibilityLabel="Complete quest" accessibilityState={{ disabled: !selectedMethod || saving || userLoading || completed }} disabled={!selectedMethod || saving || userLoading || completed} onPress={completeQuest} style={[styles.beginButton, (!selectedMethod || saving || userLoading || completed) && styles.disabledButton]}>
          <Text style={styles.beginLabel}>{saving ? 'SAVING…' : completed ? 'QUEST COMPLETED!' : 'COMPLETE QUEST'}</Text>
          <Ionicons name={completed ? 'checkmark' : 'arrow-forward'} size={19} color="#fff" />
        </GameControlPressable>
        {!!(completionError || userError) && <Text accessibilityLiveRegion="polite" style={styles.error}>{completionError || userError}</Text>}
        {completed && awardedPet && (
          <View accessibilityLiveRegion="polite" style={styles.newPetCard}>
            <Image source={PET_CATALOG.find((pet) => pet.petType === awardedPet.petType)?.image} style={styles.newPetImage} resizeMode="contain" accessibilityLabel={awardedPet.petName} />
            <View style={styles.newPetCopy}><Text style={styles.newPetEyebrow}>NEW COMPANION</Text><Text style={styles.newPetName}>{awardedPet.petName} joined you!</Text></View>
          </View>
        )}
        {completed && !awardedPet && <Text accessibilityLiveRegion="polite" style={styles.confirmation}>Quest saved! You found all five companions.</Text>}
        {!user && <Text style={styles.confirmation}>Log in to save quests and earn companions.</Text>}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  contentScroll: { flex: 1, width: '100%', maxWidth: '100%', flexShrink: 1 },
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
  error: { marginTop: 7, color: '#9b3e36', fontSize: 9, textAlign: 'center' },
  newPetCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 9, padding: 8, borderWidth: 1, borderColor: '#478978', borderRadius: 10, backgroundColor: '#f7fbf8' },
  newPetImage: { width: 54, height: 54 },
  newPetCopy: { flex: 1 },
  newPetEyebrow: { color: '#478978', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  newPetName: { marginTop: 3, color: INK, fontSize: 12, fontWeight: '900' },
  textBackground: {
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 5,
    overflow: 'hidden',
  },
});
