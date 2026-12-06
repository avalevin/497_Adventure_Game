import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameControlsContext, type GameControlsContextValue } from './game-control';

type Control = Parameters<GameControlsContextValue['registerControl']>[0];

const INK = '#343434';

const destinations = [
  { label: 'HOME', route: '/', icon: 'home' as const },
  { label: 'QUESTS', route: '/quests', icon: 'add' as const },
  { label: 'PETS', route: '/pets', icon: 'paw' as const },
  { label: 'ME', route: '/me', icon: 'person' as const },
] as const;

type GameFrameProps = {
  children: ReactNode;
  activeTab?: 'QUESTS' | 'PETS' | 'ME' | 'HOME';
  footer?: ReactNode;
};

export default function GameFrame({ children, activeTab, footer }: GameFrameProps) {
  const router = useRouter();
  const [controls, setControls] = useState<Control[]>([]);
  const [focusedControlId, setFocusedControlId] = useState<string | null>(null);

  const registerControl = useCallback((control: Control) => {
    setControls((current) => {
      const index = current.findIndex((item) => item.id === control.id);
      if (index === -1) return [...current, control];
      const next = [...current];
      next[index] = control;
      return next;
    });
    setFocusedControlId((current) => current || control.id);
  }, []);

  const unregisterControl = useCallback((id: string) => {
    setControls((current) => current.filter((control) => control.id !== id));
    setFocusedControlId((current) => current === id ? null : current);
  }, []);

  const moveControlFocus = async (direction: 'up' | 'down' | 'left' | 'right') => {
    const available = controls.filter((control) => !control.isDisabled());
    if (!available.length) {
      setFocusedControlId(null);
      return;
    }
    const current = available.find((control) => control.id === focusedControlId);
    if (!current) {
      setFocusedControlId(available[0].id);
      return;
    }

    // find where every button is on screen, then pick the closest one in the pressed direction
    const rects = await Promise.all(available.map((control) => control.measure()));
    const from = rects[available.indexOf(current)];
    if (!from) return;
    const fromX = from.x + from.width / 2;
    const fromY = from.y + from.height / 2;

    let bestId: string | null = null;
    let bestScore = Infinity;
    available.forEach((control, i) => {
      const rect = rects[i];
      if (!rect || control.id === current.id) return;
      const dx = rect.x + rect.width / 2 - fromX;
      const dy = rect.y + rect.height / 2 - fromY;
      const along = direction === 'up' ? -dy : direction === 'down' ? dy : direction === 'left' ? -dx : dx;
      const across = direction === 'up' || direction === 'down' ? Math.abs(dx) : Math.abs(dy);
      if (along <= 1) return; // not in that direction
      const score = along + across * 2; // prefer buttons straight ahead over ones off to the side
      if (score < bestScore) {
        bestScore = score;
        bestId = control.id;
      }
    });

    if (bestId) setFocusedControlId(bestId);
  };

  const activateFocusedControl = () => {
    const focusedControl = controls.find((control) => control.id === focusedControlId);
    if (focusedControl && !focusedControl.isDisabled()) focusedControl.activate();
  };

  const moveSelection = (direction: 'up' | 'down' | 'left' | 'right') => {
    void moveControlFocus(direction);
  };

  const controlsContext: GameControlsContextValue = { focusedControlId, registerControl, unregisterControl };

  return (
    <GameControlsContext.Provider value={controlsContext}>
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenInset}>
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
            <ImageBackground
              source={require('../assets/swamp.png')}
              style={styles.screenWindow}
              imageStyle={styles.screenImage}
              resizeMode="cover"
            >
              {/* Screen content */}
              <View style={styles.gameScreen}>{children}</View>
            </ImageBackground>
          </View>

          {footer}

          <View style={styles.bottomBar}>
            <View style={styles.directionalPad}>
              <View style={styles.plusHorizontal} />
              <View style={styles.plusVertical} />
              <Pressable accessibilityRole="button" accessibilityLabel="Move game selection up" onPress={() => moveSelection('up')} style={[styles.directionButton, styles.moveUp]}>
                <Ionicons name="chevron-up" size={18} color="#fff" />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Move game selection down" onPress={() => moveSelection('down')} style={[styles.directionButton, styles.moveDown]}>
                <Ionicons name="chevron-down" size={18} color="#fff" />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Move game selection left" onPress={() => moveSelection('left')} style={[styles.directionButton, styles.moveLeft]}>
                <Ionicons name="chevron-back" size={18} color="#fff" />
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel="Move game selection right" onPress={() => moveSelection('right')} style={[styles.directionButton, styles.moveRight]}>
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </Pressable>
            </View>

            <Pressable accessibilityRole="button" accessibilityLabel="Select focused game item" onPress={activateFocusedControl} style={styles.selectButton}>
              <Ionicons name="checkmark" size={17} color="#fff" />
              <Text style={styles.selectLabel}>SELECT</Text>
            </Pressable>

            <View style={styles.destinations}>
              {destinations.map((destination) => {
                const active = activeTab === destination.label;
                return (
                  <Pressable
                    key={destination.route}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${destination.label} destination`}
                    accessibilityState={{ selected: active }}
                    onPress={() => router.navigate(destination.route)}
                    style={styles.destination}
                  >
                    <View style={[styles.destinationIcon, active && styles.activeDestination]}>
                      <Ionicons name={destination.icon} size={20} color="#fff" />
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
      </View>
    </SafeAreaView>
    </GameControlsContext.Provider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f6f6f6' },
  screenInset: { flex: 1, paddingHorizontal: 7, paddingVertical: 5 },
  device: { flex: 1, width: '100%', overflow: 'hidden', backgroundColor: '#ACD7EC' },
  systemBar: { height: 34, justifyContent: 'center', paddingHorizontal: 17, borderBottomWidth: 1, borderBottomColor: '#c6c6c6' },
  consoleFrame: {
    flex: 1, minHeight: 0, marginHorizontal: 13, marginTop: 20, marginBottom: 11,
    paddingTop: 17, paddingHorizontal: 14, paddingBottom: 12, borderRadius: 10, backgroundColor: '#303030',
  },
  powerLabel: { position: 'absolute', top: 4, left: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  powerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#c9c9c9' },
  microText: { color: '#ccc', fontSize: 7, letterSpacing: 0.5 },
  screenWindow: { flex: 1, overflow: 'hidden', borderRadius: 4 },
  screenImage: { width: '100%', height: '100%' },
  gameScreen: { flex: 1, alignItems: 'center', paddingHorizontal: 10, paddingTop: '5%', backgroundImage: `./assets/swamp.png')`},
  bottomBar: { minHeight: 126, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, paddingHorizontal: 10, paddingVertical: 8 },
  directionalPad: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center' },
  plusHorizontal: { position: 'absolute', width: 88, height: 29, borderRadius: 6, backgroundColor: INK },
  plusVertical: { position: 'absolute', width: 29, height: 88, borderRadius: 6, backgroundColor: INK },
  directionButton: { position: 'absolute', width: 29, height: 29, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  moveUp: { top: 0, left: 29 },
  moveDown: { bottom: 0, left: 29 },
  moveLeft: { left: 0, top: 29 },
  moveRight: { right: 0, top: 29 },
  selectButton: { width: 46, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: INK },
  selectLabel: { marginTop: 1, color: '#fff', fontSize: 6, fontWeight: '900', letterSpacing: 0.4 },
  destinations: { width: 120, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6 },
  destination: { width: 57, alignItems: 'center', gap: 3, padding: 2, borderWidth: 2, borderColor: 'transparent', borderRadius: 9 },
  destinationIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20, backgroundColor: '#888' },
  activeDestination: { backgroundColor: '#3b3b3b' },
  destinationLabel: { color: '#777', fontSize: 7, fontWeight: '800', letterSpacing: 0.2 },
  grip: { height: 47, flexDirection: 'row', justifyContent: 'flex-end', gap: 11, paddingRight: 40, paddingTop: 5 },
  gripLine: { width: 7, height: 48, borderRadius: 4, backgroundColor: '#bdbdbd', transform: [{ rotate: '26deg' }] },
});
