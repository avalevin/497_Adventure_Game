import type { ReactNode } from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

const INK = '#343434';
const PAPER = '#f3f3f3';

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
            <ImageBackground
              source={require('../assets/swamp.png')}
              style={styles.gameScreen}
              resizeMode="cover"
            >
  {/* Your existing screen components go here */}
              <View style={styles.gameScreen}>{children}</View>
            </ImageBackground>
          </View>

          {footer}

          <View style={styles.bottomBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Quick action" style={styles.largePlus}>
              <View style={styles.plusHorizontal} />
              <View style={styles.plusVertical} />
            </Pressable>

            <View style={styles.destinations}>
              {destinations.map((destination) => {
                const active = activeTab === destination.label;
                return (
                  <Pressable
                    key={destination.route}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => router.navigate(destination.route)}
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
  
  device: {
   overflow: 'hidden', backgroundColor: '#ACD7EC',
  },
  systemBar: { height: 34, justifyContent: 'center', paddingHorizontal: 17, borderBottomWidth: 1, borderBottomColor: '#c6c6c6' },
  consoleFrame: {
    flex: 1, minHeight: 415, marginHorizontal: 13, marginTop: 20, marginBottom: 11,
    paddingTop: 17, paddingHorizontal: 14, paddingBottom: 12, borderRadius: 10, backgroundColor: '#303030',
  },
  powerLabel: { position: 'absolute', top: 4, left: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  powerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#c9c9c9' },
  microText: { color: '#ccc', fontSize: 7, letterSpacing: 0.5 },
  gameScreen: { flex: 1, alignItems: 'center', paddingHorizontal: 20, paddingTop: '12%', backgroundImage: `./assets/swamp.png')`},
  bottomBar: { minHeight: 116, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 21, paddingTop: 10, paddingBottom: 12 },
  largePlus: { width: 108, height: 108, alignItems: 'center', justifyContent: 'center' },
  plusHorizontal: { position: 'absolute', width: 108, height: 36, borderRadius: 5, backgroundColor: INK },
  plusVertical: { position: 'absolute', width: 36, height: 108, borderRadius: 5, backgroundColor: INK },
  destinations: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignContent: 'flex-start',
    gap: 10,
  },  destination: { width: 54, alignItems: 'center', gap: 5 },
  destinationIcon: { width: 55, height: 55, alignItems: 'center', justifyContent: 'center', borderRadius: 28, backgroundColor: '#888' },
  activeDestination: { backgroundColor: '#3b3b3b' },
  destinationLabel: { color: '#777', fontSize: 8, letterSpacing: 0.2 },
  grip: { height: 47, flexDirection: 'row', justifyContent: 'flex-end', gap: 11, paddingRight: 40, paddingTop: 5 },
  gripLine: { width: 7, height: 48, borderRadius: 4, backgroundColor: '#bdbdbd', transform: [{ rotate: '26deg' }] },
});
