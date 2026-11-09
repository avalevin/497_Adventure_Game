import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

const INK = '#343434';
const PAPER = '#f3f3f3';
const FRAME = '#dedede';

const destinations = [
  { label: 'QUESTS', page: 'quests', icon: 'add' as const },
  { label: 'PETS', page: 'pets',icon: 'paw' as const },
  { label: 'ME', page: 'me', icon: 'person' as const },
];
const router = useRouter();

export default function Index() {
  const [selectedTab, setSelectedTab] = useState('PETS');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.device}>
          <View style={styles.systemBar}>
              <Ionicons name="settings" size={20} color="#fff" />
          </View>

          <View style={styles.consoleFrame}>
            <View style={styles.powerLabel}>
              <View style={styles.powerDot} />
              <Text style={styles.microText}>POWER</Text>
            </View>
            <View style={styles.gameScreen}>
              <Text style={styles.eyebrow}>A COZY OUTDOOR ADVENTURE</Text>
              <Text style={styles.gameTitle}>Adventure Quest</Text>

              <View style={styles.artBox}>
                <View style={styles.diagonalOne} />
                <View style={styles.diagonalTwo} />
                <Text style={styles.welcome}>WELCOME</Text>
              </View>

              <Pressable accessibilityRole="button" style={styles.startPrompt} onPress={() => router.navigate('../login')}>
                <Text style={styles.playIcon}>▶️</Text>
                <Text style={styles.startPromptText}>PRESS BEGIN TO START</Text>
              </Pressable>
              {/* <Pressable accessibilityRole="button" style={styles.helperCopy} onPress={() => router.navigate('../tutorial')}>
                <Text style={styles.startPromptText}>First time: meet the guide</Text>
              </Pressable>
              <Pressable style={styles.helperCopy} onPress={() => router.navigate('../login')}>
                <Text style={styles.startPromptText} >Returning: login</Text>
              </Pressable> */}
            </View>
          </View>

          <Text style={styles.sectionTitle}>Adventure Quest</Text>
          <Pressable accessibilityRole="button" style={styles.questButton} onPress={() => router.navigate('../quests')}>
            <Ionicons name="add" size={48} color="#fff" />
            <Text style={styles.questLabel}>BEGIN NEW{'\n'}QUEST</Text>
          </Pressable>

          <View style={styles.bottomBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Quick action" style={styles.largePlus}>
              <View style={styles.plusHorizontal} />
              <View style={styles.plusVertical} />
            </Pressable>

            <View style={styles.destinations}>
              {destinations.map((destination) => {
                const active = selectedTab === destination.label;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={destination.page}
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
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  device: {
    flex: 1,
    minHeight: 500,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#929292',
    borderRadius: 25,
    backgroundColor: '#ACD7EC',
  },
  systemBar: {
    height: 34,
    justifyContent: 'center',
    paddingHorizontal: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#c6c6c6',
  },
  systemText: {
    color: '#777',
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  consoleFrame: {
    flex: 1,
    minHeight: 415,
    marginHorizontal: 13,
    marginTop: 20,
    marginBottom: 11,
    paddingTop: 17,
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderRadius: 10,
    backgroundColor: '#303030',
  },
  powerLabel: {
    position: 'absolute',
    top: 4,
    left: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  powerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#c9c9c9',
  },
  microText: {
    color: '#ccc',
    fontSize: 7,
    letterSpacing: 0.5,
  },
  gameScreen: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: '12%',
    backgroundColor: PAPER,
  },
  eyebrow: {
    color: '#686868',
    fontSize: 10,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  gameTitle: {
    marginTop: 14,
    marginBottom: 13,
    color: '#2d2d2d',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 39,
    letterSpacing: 1,
    textAlign: 'center',
    fontFamily: 'monospace',
  },
  artBox: {
    width: '100%',
    height: '38%',
    minHeight: 118,
    maxHeight: 190,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: '#e6e6e6',
    paddingBottom: 8,
  },
  diagonalOne: {
    position: 'absolute',
    width: '135%',
    height: 1,
    backgroundColor: '#999',
    transform: [{ rotate: '31deg' }],
  },
  diagonalTwo: {
    position: 'absolute',
    width: '135%',
    height: 1,
    backgroundColor: '#999',
    transform: [{ rotate: '-31deg' }],
  },
  welcome: {
    color: '#666',
    fontSize: 9,
  },
  startPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 10,
  },
  playIcon: {
    fontSize: 16,
  },
  startPromptText: {
    color: INK,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
    fontFamily: 'monospace',
  },
  helperCopy: {
    alignSelf: 'stretch',
    marginTop: 16,
    color: '#777',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  sectionTitle: {
    marginHorizontal: 18,
    marginTop: 0,
    marginBottom: 12,
    color: '#666',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
    fontFamily: 'monospace',
  },
  questButton: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginHorizontal: 13,
    paddingHorizontal: 15,
    borderRadius: 15,
    backgroundColor: '#858585',
  },
  questLabel: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 24,
    letterSpacing: 0.5,
    fontFamily: 'monospace',
  },
  bottomBar: {
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 21,
    paddingTop: 10,
    paddingBottom: 12,
  },
  largePlus: {
    width: 108,
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusHorizontal: {
    position: 'absolute',
    width: 108,
    height: 36,
    borderRadius: 5,
    backgroundColor: INK,
  },
  plusVertical: {
    position: 'absolute',
    width: 36,
    height: 108,
    borderRadius: 5,
    backgroundColor: INK,
  },
  destinations: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  destination: {
    minWidth: 54,
    alignItems: 'center',
    gap: 5,
  },
  destinationIcon: {
    width: 55,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#888',
  },
  activeDestination: {
    backgroundColor: '#3b3b3b',
  },
  destinationLabel: {
    color: '#777',
    fontSize: 8,
    letterSpacing: 0.2,
  },
  grip: {
    height: 47,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 11,
    paddingRight: 40,
    paddingTop: 5,
  },
  gripLine: {
    width: 7,
    height: 48,
    borderRadius: 4,
    backgroundColor: '#bdbdbd',
    transform: [{ rotate: '26deg' }],
  },
});
