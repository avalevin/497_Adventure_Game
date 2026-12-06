import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions, type CameraView as CameraViewType } from 'expo-camera';
import GameFrame from '../components/frame';
import { DrawingCanvas } from '../components/drawing-canvas';
import { GameControlPressable } from '../components/game-control';
import { useUserData } from '../hooks/useUserData';
import { completeQuestForUser, COINS_PER_QUEST, getCompletedQuestNames } from '../lib/userData';
import AsyncStorage from '@react-native-async-storage/async-storage';

const INK = '#343434';
const QUEST_DURATION_SECONDS = 15 * 60;
const VISIBLE_QUESTS_KEY = 'quests:visible';

// pick random quests, skipping any ids in exclude
const pickQuestIds = (count: number, exclude: string[] = []) =>
  quests
    .filter((item) => !exclude.includes(item.id))
    .sort(() => Math.random() - 0.5)
    .slice(0, count)
    .map((item) => item.id);

const quests = [
  { id: 'leaves', title: 'Leaf Detective', prompt: 'Find three leaves that look different.', icon: 'leaf' as const, color: '#719875', instruction: 'Look closely at three different leaves. Notice their shapes, edges, and patterns.' },
  { id: 'sounds', title: 'Sound Scout', prompt: 'Listen for a bird, breeze, or other outdoor sound.', icon: 'ear' as const, color: '#6486a6', instruction: 'Find a comfortable spot and listen for outdoor sounds. Investigate where it is coming from.' },
  { id: 'clouds', title: 'Cloud Collector', prompt: 'Find a cloud that looks like something.', icon: 'cloud' as const, color: '#86a9bd', instruction: 'Look up safely and find a cloud shaped like a shoe.' },
  { id: 'trail', title: 'Tiny Trailblazer', prompt: 'Find a tiny animal most people might miss.', icon: 'search' as const, color: '#8d9b67', instruction: 'Look for an animal around you, now can you find any animals that are smaller? Reminder to not touch any animals.' },
  { id: 'colors', title: 'Color Hunt', prompt: 'What can you find that is red?.', icon: 'color-palette' as const, color: '#ba826c', instruction: 'Use your 15 minutes to find as many red things as possible' },
  { id: 'bugs', title: 'Bug Observer', prompt: 'Watch a bug from a comfortable distance.', icon: 'bug' as const, color: '#84925f', instruction: 'Observe where it goes, what it is doing, how it moves, and what it looks like. Leave it undisturbed.' },
  { id: 'patterns', title: 'Nature Pattern Finder', prompt: 'Spot a pattern outdoors.', icon: 'grid' as const, color: '#7f8cb0', instruction: 'Look for repeating lines, spots, or shapes.' },
  { id: 'sky', title: 'Sky Watcher', prompt: 'Notice how the sky changes around you.', icon: 'sunny' as const, color: '#d5a34f', instruction: 'Look for light, shadows, and colors in the sky.' },
  { id: 'rocks', title: 'Rock Researcher', prompt: 'Find a rock with an interesting texture.', icon: 'diamond' as const, color: '#8c827a', instruction: 'Describe its shape, color, and texture without taking it home.' },
  { id: 'flowers', title: 'Flower Explorer', prompt: 'Find a flower and notice its details.', icon: 'flower' as const, color: '#bc7790', instruction: 'Look at the petals and leaves. Avoid picking it.' },
  { id: 'birds', title: 'Bird Spotter', prompt: 'Look and listen for a bird.', icon: 'eye' as const, color: '#65949b', instruction: 'Notice its colors or call from a distance.' },
  { id: 'weather', title: 'Stick Finder', prompt: 'Find the biggest stick.', icon: 'ellipse' as const, color: '#71869c', instruction: 'Look for the biggest stick you can pick up.' },
  { id: 'trees', title: 'Tree Tracker', prompt: 'Find two trees that look different.', icon: 'git-branch' as const, color: '#62866d', instruction: 'Compare their bark, branches, and leaves.' },
  { id: 'shapes', title: 'Underground', prompt: 'Dig a hole.', icon: 'shapes' as const, color: '#a77eaa', instruction: 'Record what you find under the earth.' },
  { id: 'artist', title: 'Outdoor Artist', prompt: 'Find a scene you would like to draw.', icon: 'brush' as const, color: '#bd8860', instruction: 'Choose a view and notice its closest and farthest parts.' },
  { id: 'seeds', title: 'Seed Seeker', prompt: 'Look for a seed or seed pod.', icon: 'ellipse' as const, color: '#9d925d', instruction: 'How do you think it got here. What do you think it will grow into.' },
  { id: 'water', title: 'Water Wonder', prompt: 'Find water or a sign that water was here.', icon: 'water' as const, color: '#598fae', instruction: 'Notice a puddle, stream, or damp ground with your grown-up.' },
  { id: 'textures', title: 'Texture Tracker', prompt: 'Find something smooth and something rough.', icon: 'hand-left' as const, color: '#987f69', instruction: 'Describe the textures without touching anything unsafe.' },
  { id: 'story', title: 'Nature Storyteller', prompt: 'Imagine a short story about a place outdoors.', icon: 'book' as const, color: '#9a7ca0', instruction: 'Use something you noticed as the start of your story.' },
  { id: 'moon', title: 'Moon Mapper', prompt: 'Look for the moon or a bright object in the sky.', icon: 'moon' as const, color: '#7f88a5', instruction: 'With your grown-up, notice what you can see in the sky.' },
];

type QuestStage = 'choose' | 'timer' | 'respond' | 'complete';
type ResponseMode = 'drawing' | 'camera' | 'text';

export default function QuestsScreen() {
  const router = useRouter();
  const { user, loading: userLoading, error: userError } = useUserData();
    const [selectedQuestId, setSelectedQuestId] = useState(quests[0].id);
  const [visibleQuestIds, setVisibleQuestIds] = useState<string[]>([]);
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>([]);

  // load this player's quests: keep their saved 4, drop finished ones, fill the gaps randomly
  useEffect(() => {
    if (!user) {
      const ids = pickQuestIds(4);
      setVisibleQuestIds(ids);
      setSelectedQuestId(ids[0] ?? quests[0].id);
      return undefined;
    }
    const storageKey = `${VISIBLE_QUESTS_KEY}:${user.uid}`;
    let cancelled = false;

    (async () => {
      let completed: string[] = [];
      try {
        const names = await getCompletedQuestNames(user.uid);
        completed = quests.filter((item) => names.includes(item.title)).map((item) => item.id);
      } catch { /* couldn't load, treat as none done */ }

      let saved: string[] = [];
      try {
        saved = JSON.parse((await AsyncStorage.getItem(storageKey)) || '[]');
      } catch { /* nothing saved yet */ }

      const kept = saved.filter((id) => quests.some((item) => item.id === id) && !completed.includes(id)).slice(0, 4);
      const ids = [...kept, ...pickQuestIds(4 - kept.length, [...completed, ...kept])];
      if (cancelled) return;
      setCompletedQuestIds(completed);
      setVisibleQuestIds(ids);
      setSelectedQuestId(ids[0] ?? quests[0].id);
      void AsyncStorage.setItem(storageKey, JSON.stringify(ids));
    })();

    return () => { cancelled = true; };
  }, [user?.uid]);
  const [newQuestId, setNewQuestId] = useState<string | null>(null);
  const [stage, setStage] = useState<QuestStage>('choose');
  const [responseMode, setResponseMode] = useState<ResponseMode>('drawing');
  const [textResponse, setTextResponse] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraViewType>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(QUEST_DURATION_SECONDS);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [coinBalance, setCoinBalance] = useState<number | null>(null);
  const quest = quests.find((item) => item.id === selectedQuestId) ?? quests[0];
  const visibleQuests = visibleQuestIds.map((id) => quests.find((item) => item.id === id)!).filter(Boolean);

  useEffect(() => {
    if (stage !== 'timer' || startedAt === null) return undefined;

    const updateTimer = () => {
      const remaining = Math.max(0, QUEST_DURATION_SECONDS - Math.floor((Date.now() - startedAt) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) setStage('respond');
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

  const beginResponse = () => setStage('respond');

    // mark the finished quest as done for good and replace it with a new one
  const replaceCompletedQuest = () => {
    const done = [...completedQuestIds, selectedQuestId];
    const remaining = visibleQuestIds.filter((id) => id !== selectedQuestId);
    const nextId = pickQuestIds(1, [...done, ...remaining])[0];
    const nextIds = nextId ? [...remaining, nextId] : remaining;
    setCompletedQuestIds(done);
    setVisibleQuestIds(nextIds);
    setNewQuestId(nextId ?? null);
    if (user) void AsyncStorage.setItem(`${VISIBLE_QUESTS_KEY}:${user.uid}`, JSON.stringify(nextIds));
  };

  const submitResponse = async () => {
    const canSubmit = responseMode === 'drawing' ? hasDrawing : responseMode === 'camera' ? Boolean(photoUri) : Boolean(textResponse.trim());
    if (!user || !canSubmit || saving) return;
    setSaving(true);
    setError('');
    try {
      const reward = await completeQuestForUser(
        user.uid,
        quest.title,
        responseMode === 'drawing' ? 'drawing' : responseMode === 'camera' ? 'camera' : 'text',
        responseMode === 'text' ? textResponse.trim() : undefined,
      );
      setCoinBalance(reward.coinBalance);
      setStage('complete');
      replaceCompletedQuest();
    } catch(saveError) {
      console.error('Quest save failed:', saveError);
      setError('Could not save your quest. Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const takePhoto = async () => {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.65 });
    if (photo?.uri) setPhotoUri(photo.uri);
  };

  const startAnotherQuest = () => {
    setSelectedQuestId(visibleQuestIds[0] ?? quests[0].id);
    setStartedAt(null);
    setSecondsLeft(QUEST_DURATION_SECONDS);
    setHasDrawing(false);
    setTextResponse('');
    setPhotoUri(null);
    setResponseMode('drawing');
    setCoinBalance(null);
    setError('');
    setStage('choose');
  };

  const hasResponse = responseMode === 'drawing' ? hasDrawing : responseMode === 'camera' ? Boolean(photoUri) : Boolean(textResponse.trim());
  const missingResponseMessage = responseMode === 'drawing'
    ? 'Draw what you noticed before completing your quest.'
    : responseMode === 'camera'
      ? 'Take a photo before completing your quest.'
      : 'Write what you noticed before completing your quest.';

  const cancelQuest = () => {
    setStartedAt(null);
    setSecondsLeft(QUEST_DURATION_SECONDS);
    setHasDrawing(false);
    setTextResponse('');
    setPhotoUri(null);
    setResponseMode('drawing');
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
            <Text style={[styles.intro, styles.textBackground]}>Choose one of the outdoor tasks to explore.</Text>
            {completedQuestIds.length >= quests.length && (
              <Text style={[styles.intro, styles.textBackground]}>You finished every quest! More adventures coming soon.</Text>
            )}
            <View style={styles.questList}>
              {visibleQuests.map((item) => {
                const selected = selectedQuestId === item.id;
                return (
                  <GameControlPressable
                    key={item.id}
                    controlId={`quests:quest:${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Choose ${item.title}`}
                    accessibilityState={{ selected }}
                    onPress={() => { setSelectedQuestId(item.id); if (newQuestId === item.id) setNewQuestId(null); }}
                    style={[styles.questCard, selected && styles.selectedQuestCard]}
                  >
                    <View style={[styles.questIcon, { backgroundColor: item.color }]}><Ionicons name={item.icon} size={21} color="#fff" /></View>
                    <View style={styles.questCopy}>
                      <View style={styles.questTitleRow}><Text style={styles.questTitle}>{item.title}</Text>{newQuestId === item.id && <Text style={styles.newBadge}>NEW</Text>}</View>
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
              disabled={userLoading || !visibleQuests.length}
              onPress={startQuest}
              style={[styles.actionButton, (userLoading || !visibleQuests.length) && styles.disabledButton]}            >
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
            <GameControlPressable controlId="quests:respond-now" accessibilityRole="button" accessibilityLabel="Finish exploring and choose how to respond" onPress={beginResponse} style={styles.actionButton}>
              <Text style={styles.actionLabel}>I’M READY TO SHARE</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </GameControlPressable>
          </View>
        )}

        {(stage === 'respond' || stage === 'complete') && (
          <View style={styles.stagePanel}>
            {stage === 'complete' ? (
              <>
                <View style={styles.completeIcon}><Ionicons name="checkmark" size={27} color="#fff" /></View>
                <Text style={[styles.stageTitle, styles.textBackground]}>QUEST COMPLETE!</Text>
                <Text style={[styles.drawingPrompt, styles.textBackground]}>Your quest is saved. Great exploring!</Text>
              </>
            ) : (
              <>
                <Text style={[styles.stageEyebrow, styles.textBackground]}>SHARE YOUR DISCOVERY</Text>
                <Text style={[styles.stageTitle, styles.textBackground]}>{quest.title}</Text>
                <Text style={[styles.drawingPrompt, styles.textBackground]}>Choose a way to share what you noticed.</Text>
              </>
            )}
            {stage === 'respond' && (
              <>
                <View style={styles.modeRow}>
                  {(['drawing', 'camera', 'text'] as const).map((mode) => (
                    <GameControlPressable key={mode} controlId={`quests:mode:${mode}`} accessibilityRole="button" accessibilityLabel={`${mode} response`} accessibilityState={{ selected: responseMode === mode }} onPress={() => setResponseMode(mode)} style={[styles.modeButton, responseMode === mode && styles.selectedMode]}>
                      <Ionicons name={mode === 'drawing' ? 'brush' : mode === 'camera' ? 'camera' : 'create'} size={16} color={responseMode === mode ? '#fff' : INK} />
                      <Text style={[styles.modeLabel, responseMode === mode && styles.selectedModeLabel]}>{mode.toUpperCase()}</Text>
                    </GameControlPressable>
                  ))}
                </View>
                {responseMode === 'drawing' && <DrawingCanvas onDrawingChange={setHasDrawing} />}
                {responseMode === 'camera' && (
                  <View style={styles.cameraPanel}>
                    {photoUri ? (
                      <Image source={{ uri: photoUri }} style={styles.capturedPhoto} resizeMode="cover" accessibilityLabel="Photo of your discovery" />
                    ) : cameraPermission?.granted ? (
                      <View style={styles.cameraPreview}>
                        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
                      </View>                    ) : (
                      <View style={styles.permissionPanel}>
                        <Text style={styles.permissionText}>Allow camera access to take a photo.</Text>
                        <GameControlPressable controlId="quests:camera-permission" accessibilityRole="button" accessibilityLabel="Allow camera access" onPress={() => { void requestCameraPermission(); }} style={styles.smallActionButton}><Text style={styles.actionLabel}>ALLOW CAMERA</Text></GameControlPressable>
                      </View>
                    )}
                    {!!cameraPermission?.granted && <GameControlPressable controlId="quests:take-photo" accessibilityRole="button" accessibilityLabel="Take photo" onPress={() => { if (photoUri) setPhotoUri(null); else void takePhoto(); }} style={styles.smallActionButton}><Text style={styles.actionLabel}>{photoUri ? 'TAKE ANOTHER' : 'TAKE PHOTO'}</Text></GameControlPressable>}
                  </View>
                )}
                {responseMode === 'text' && <TextInput accessibilityLabel="Write about your discovery" multiline maxLength={1000} value={textResponse} onChangeText={setTextResponse} placeholder="What did you notice?" textAlignVertical="top" style={styles.responseInput} />}
              </>
            )}
              {stage === 'respond' ? (
              <>
                <GameControlPressable
                  controlId="quests:submit-response"
                  accessibilityRole="button"
                  accessibilityLabel="Save response and complete quest"
                  accessibilityState={{ disabled: !hasResponse || saving }}
                  disabled={!hasResponse || saving}
                  onPress={submitResponse}
                  style={[styles.actionButton, (!hasResponse || saving) && styles.disabledButton]}
                >
                  <Text style={styles.actionLabel}>{saving ? 'SAVING QUEST…' : 'COMPLETE QUEST'}</Text>
                  <Ionicons name={saving ? 'hourglass-outline' : 'checkmark'} size={18} color="#fff" />
                </GameControlPressable>
                {!hasResponse && (
                  <Text style={[styles.timerHint, styles.textBackground]}>{missingResponseMessage}</Text>
                )}
                <GameControlPressable controlId="quests:cancel" accessibilityRole="button" accessibilityLabel="Cancel quest" onPress={cancelQuest} style={styles.smallActionButton}>
                  <Text style={styles.actionLabel}>CANCEL QUEST</Text>
                </GameControlPressable>
              </>
            ) : (
              <>
                <View style={styles.coinReward}>
                  <Ionicons name="cash" size={24} color="#bd8a25" />
                  <View style={styles.coinRewardCopy}>
                    <Text style={styles.coinRewardTitle}>+{COINS_PER_QUEST} COINS</Text>
                    <Text style={styles.coinRewardBalance}>{coinBalance ?? 0} coins ready to spend</Text>
                  </View>
                </View>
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
  questTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  questTitle: { color: INK, fontSize: 12, fontWeight: '900' },
  newBadge: { overflow: 'hidden', paddingHorizontal: 5, paddingVertical: 2, borderRadius: 5, backgroundColor: '#f3c85e', color: '#513d08', fontSize: 7, fontWeight: '900' },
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
  modeRow: { width: '100%', flexDirection: 'row', gap: 7, marginTop: 10 },
  modeButton: { flex: 1, minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 8, backgroundColor: '#fff' },
  selectedMode: { borderColor: '#478978', backgroundColor: '#478978' },
  modeLabel: { color: INK, fontSize: 8, fontWeight: '900' },
  selectedModeLabel: { color: '#fff' },
  cameraPanel: { width: '100%', marginTop: 10 },
  cameraPreview: { width: '100%', height: 400, overflow: 'hidden', borderWidth: 2, borderColor: '#d4d4d4', borderRadius: 9, backgroundColor: '#222' },
  capturedPhoto: { width: '100%', height: 400, borderWidth: 2, borderColor: '#d4d4d4', borderRadius: 9, backgroundColor: '#eee' },
  permissionPanel: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 9, padding: 12, borderRadius: 9, backgroundColor: '#fff' },
  permissionText: { color: '#555', fontSize: 10, textAlign: 'center' },
  smallActionButton: { minHeight: 40, alignItems: 'center', justifyContent: 'center', marginTop: 8, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#478978' },
  responseInput: { width: '100%', minHeight: 160, marginTop: 10, padding: 12, borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 9, backgroundColor: '#fff', color: INK, fontSize: 13 },
  completeIcon: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 8, borderRadius: 26, backgroundColor: '#478978' },
  coinReward: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 12, padding: 10, borderWidth: 1, borderColor: '#dfbd68', borderRadius: 10, backgroundColor: '#fff8dd' },
  coinRewardCopy: { flex: 1 },
  coinRewardTitle: { color: '#8b6619', fontSize: 13, fontWeight: '900' },
  coinRewardBalance: { marginTop: 2, color: '#776440', fontSize: 9 },
  error: { marginTop: 7, color: '#fff', fontSize: 9, textAlign: 'center', textShadowColor: '#7d2828', textShadowRadius: 3 },
  textBackground: { backgroundColor: '#fff', paddingHorizontal: 6, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' },
});
