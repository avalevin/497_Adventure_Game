import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import GameFrame from '../components/frame';
import { DrawingCanvas } from '../components/drawing-canvas';
import { GameControlPressable } from '../components/game-control';
import { useUserData } from '../hooks/useUserData';
import { completeQuestForUser, PET_CATALOG, type Pet } from '../lib/userData';

const INK = '#343434';
const QUEST_DURATION_SECONDS = 15 * 60;

const quests = [
  { id: 'leaves', title: 'Leaf Detective', prompt: 'Find three leaves that look different.', icon: 'leaf' as const, color: '#719875', instruction: 'Look closely at three different leaves. Notice their shapes, edges, and patterns.' },
  { id: 'sounds', title: 'Sound Scout', prompt: 'Listen for a bird, breeze, or other outdoor sound.', icon: 'ear' as const, color: '#6486a6', instruction: 'Find a comfortable spot and listen for outdoor sounds. Notice what you hear and where it might come from.' },
];

type QuestStage = 'choose' | 'timer' | 'drawing' | 'complete';

export default function QuestsScreen() {
  const router = useRouter();
  const { user, loading: userLoading, error: userError } = useUserData();
  const [selectedQuestId, setSelectedQuestId] = useState(quests[0].id);
  const [stage, setStage] = useState<QuestStage>('choose');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(QUEST_DURATION_SECONDS);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [awardedPet, setAwardedPet] = useState<Pet | null>(null);
  const quest = quests.find((item) => item.id === selectedQuestId) ?? quests[0];

  useEffect(() => {
    if (stage !== 'timer' || startedAt === null) return undefined;

    const updateTimer = () => {
      const remaining = Math.max(0, QUEST_DURATION_SECONDS - Math.floor((Date.now() - startedAt) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setStage('drawing');
    };

    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [stage, startedAt]);

  const startQuest = () => {
    if (!user) {
      router.push('/login');
      return;
    }
    setError('');
    setSecondsLeft(QUEST_DURATION_SECONDS);
    setStartedAt(Date.now());
    setStage('timer');
  };

  const beginDrawing = () => setStage('drawing');

  const submitDrawing = async () => {
    if (!user || !hasDrawing || saving) return;
    setSaving(true);
    setError('');
    try {
      const pet = await completeQuestForUser(user.uid, quest.title, 'drawing');
      setAwardedPet(pet);
      setStage('complete');
    } catch {
      setError('Could not save your quest. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const startAnotherQuest = () => {
    setSelectedQuestId(quests[0].id);
    setStartedAt(null);
    setSecondsLeft(QUEST_DURATION_SECONDS);
    setHasDrawing(false);
    setAwardedPet(null);
    setError('');
    setStage('choose');
  };

  const formattedTime = `${Math.floor(secondsLeft / 60).toString().padStart(2, '0')}:${(secondsLeft % 60).toString().padStart(2, '0')}`;

  return (
    <GameFrame activeTab="QUESTS">
      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {stage === 'choose' && (
          <>
            <Text style={[styles.gameTitle, styles.textBackground]}>PICK A QUEST</Text>
            <Text style={[styles.intro, styles.textBackground]}>Choose one outdoor task to explore.</Text>
            <View style={styles.questList}>
              {quests.map((item) => {
                const selected = selectedQuestId === item.id;
                return (
                  <GameControlPressable
                    key={item.id}
                    controlId={`quests:quest:${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Choose ${item.title}`}
                    accessibilityState={{ selected }}
                    onPress={() => setSelectedQuestId(item.id)}
                    style={[styles.questCard, selected && styles.selectedQuestCard]}
                  >
                    <View style={[styles.questIcon, { backgroundColor: item.color }]}><Ionicons name={item.icon} size={21} color="#fff" /></View>
                    <View style={styles.questCopy}>
                      <Text style={styles.questTitle}>{item.title}</Text>
                      <Text style={styles.questPrompt}>{item.prompt}</Text>
                    </View>
                    <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={selected ? '#478978' : '#aaa'} />
                  </GameControlPressable>
                );
              })}
            </View>
            <GameControlPressable
              controlId="quests:start"
              accessibilityRole="button"
              accessibilityLabel="Start the 15 minute quest"
              disabled={userLoading}
              onPress={startQuest}
              style={[styles.actionButton, userLoading && styles.disabledButton]}
            >
              <Text style={styles.actionLabel}>START 15-MINUTE QUEST</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </GameControlPressable>
            {!user && !userLoading && <Text style={styles.hint}>Log in to start and save a quest.</Text>}
          </>
        )}

        {stage === 'timer' && (
          <View style={styles.stagePanel}>
            <Text style={[styles.stageEyebrow, styles.textBackground]}>YOUR QUEST</Text>
            <Text style={[styles.stageTitle, styles.textBackground]}>{quest.title}</Text>
            <Text style={[styles.taskInstruction, styles.textBackground]}>{quest.instruction}</Text>
            <View style={styles.timerFace}>
              <Ionicons name="time-outline" size={22} color="#478978" />
              <Text accessibilityLiveRegion="polite" style={styles.timerText}>{formattedTime}</Text>
              <Text style={styles.timerCaption}>TIME LEFT</Text>
            </View>
            <Text style={[styles.timerHint, styles.textBackground]}>Stay with your grown-up while you explore.</Text>
            <GameControlPressable controlId="quests:draw-now" accessibilityRole="button" accessibilityLabel="Finish exploring and draw your response" onPress={beginDrawing} style={styles.actionButton}>
              <Text style={styles.actionLabel}>I’M READY TO DRAW</Text>
              <Ionicons name="brush" size={18} color="#fff" />
            </GameControlPressable>
          </View>
        )}

        {(stage === 'drawing' || stage === 'complete') && (
          <View style={styles.stagePanel}>
            {stage === 'complete' ? (
              <>
                <View style={styles.completeIcon}><Ionicons name="checkmark" size={27} color="#fff" /></View>
                <Text style={[styles.stageTitle, styles.textBackground]}>QUEST COMPLETE!</Text>
                <Text style={[styles.drawingPrompt, styles.textBackground]}>Your quest is saved. Here’s your drawing.</Text>
              </>
            ) : (
              <>
                <Text style={[styles.stageEyebrow, styles.textBackground]}>DRAW YOUR DISCOVERY</Text>
                <Text style={[styles.stageTitle, styles.textBackground]}>{quest.title}</Text>
                <Text style={[styles.drawingPrompt, styles.textBackground]}>Draw what you noticed outside.</Text>
              </>
            )}
            <DrawingCanvas onDrawingChange={setHasDrawing} />
            {stage === 'drawing' ? (
              <GameControlPressable
                controlId="quests:submit-drawing"
                accessibilityRole="button"
                accessibilityLabel="Save drawing and complete quest"
                accessibilityState={{ disabled: !hasDrawing || saving }}
                disabled={!hasDrawing || saving}
                onPress={submitDrawing}
                style={[styles.actionButton, (!hasDrawing || saving) && styles.disabledButton]}
              >
                <Text style={styles.actionLabel}>{saving ? 'SAVING QUEST…' : 'COMPLETE QUEST'}</Text>
                <Ionicons name={saving ? 'hourglass-outline' : 'checkmark'} size={18} color="#fff" />
              </GameControlPressable>
            ) : (
              <>
                {awardedPet && (
                  <View style={styles.newPetCard}>
                    <Image source={PET_CATALOG.find((pet) => pet.petType === awardedPet.petType)?.image} style={styles.newPetImage} resizeMode="contain" accessibilityLabel={awardedPet.petName} />
                    <View style={styles.newPetCopy}><Text style={styles.newPetEyebrow}>NEW COMPANION</Text><Text style={styles.newPetName}>{awardedPet.petName} joined you!</Text></View>
                  </View>
                )}
                {!awardedPet && <Text style={[styles.taskInstruction, styles.textBackground]}>You found all five companions!</Text>}
                <GameControlPressable controlId="quests:another" accessibilityRole="button" accessibilityLabel="Choose another quest" onPress={startAnotherQuest} style={styles.actionButton}>
                  <Text style={styles.actionLabel}>CHOOSE ANOTHER QUEST</Text>
                  <Ionicons name="arrow-forward" size={18} color="#fff" />
                </GameControlPressable>
              </>
            )}
          </View>
        )}

        {!!(error || userError) && <Text accessibilityLiveRegion="polite" style={styles.error}>{error || userError}</Text>}
      </ScrollView>
    </GameFrame>
  );
}

const styles = StyleSheet.create({
  contentScroll: { flex: 1, width: '100%', maxWidth: '100%', flexShrink: 1 },
  content: { flexGrow: 1, alignItems: 'center', paddingBottom: 12 },
  gameTitle: { marginTop: 10, marginBottom: 8, color: '#2d2d2d', fontSize: 25, fontWeight: '900', lineHeight: 30, letterSpacing: 1, textAlign: 'center', fontFamily: 'monospace' },
  intro: { width: '100%', marginBottom: 11, color: '#686868', fontSize: 11, lineHeight: 16, textAlign: 'center' },
  questList: { width: '100%', maxWidth: '100%', gap: 8 },
  questCard: { width: '100%', minWidth: 0, minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 9, padding: 9, borderWidth: 2, borderColor: '#dedede', borderRadius: 10, backgroundColor: '#fff' },
  selectedQuestCard: { borderColor: '#478978', backgroundColor: '#f7fbf8' },
  questIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  questCopy: { flex: 1, minWidth: 0 },
  questTitle: { color: INK, fontSize: 12, fontWeight: '900' },
  questPrompt: { marginTop: 3, color: '#777', fontSize: 9, lineHeight: 12 },
  actionButton: { width: '100%', minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, paddingHorizontal: 8, borderRadius: 9, backgroundColor: '#478978' },
  disabledButton: { backgroundColor: '#a8a8a8' },
  actionLabel: { color: '#fff', fontSize: 10, fontWeight: '900', letterSpacing: 0.5, textAlign: 'center' },
  hint: { marginTop: 8, color: '#fff', fontSize: 9, textAlign: 'center', textShadowColor: '#17341e', textShadowRadius: 3 },
  stagePanel: { width: '100%', flexGrow: 1, alignItems: 'center', paddingTop: 4 },
  stageEyebrow: { color: '#555', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  stageTitle: { marginTop: 5, color: INK, fontSize: 19, fontWeight: '900', textAlign: 'center' },
  taskInstruction: { width: '100%', marginTop: 8, color: '#555', fontSize: 10, lineHeight: 15, textAlign: 'center' },
  timerFace: { width: 148, height: 148, alignItems: 'center', justifyContent: 'center', gap: 3, marginTop: 18, borderWidth: 5, borderColor: '#478978', borderRadius: 74, backgroundColor: '#ffffffed' },
  timerText: { color: INK, fontSize: 34, fontWeight: '900', fontVariant: ['tabular-nums'] },
  timerCaption: { color: '#777', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  timerHint: { marginTop: 13, color: '#555', fontSize: 9, textAlign: 'center' },
  drawingPrompt: { marginTop: 6, color: '#555', fontSize: 9, textAlign: 'center' },
  completeIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderRadius: 26, backgroundColor: '#478978' },
  newPetCard: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 13, padding: 8, borderWidth: 1, borderColor: '#478978', borderRadius: 10, backgroundColor: '#f7fbf8' },
  newPetImage: { width: 54, height: 54 },
  newPetCopy: { flex: 1 },
  newPetEyebrow: { color: '#478978', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
  newPetName: { marginTop: 3, color: INK, fontSize: 12, fontWeight: '900' },
  error: { marginTop: 7, color: '#fff', fontSize: 9, textAlign: 'center', textShadowColor: '#7d2828', textShadowRadius: 3 },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
});
