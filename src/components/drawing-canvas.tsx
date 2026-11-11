import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { GameControlPressable } from './game-control';

type Point = { x: number; y: number };
type DrawingCanvasProps = { onDrawingChange: (hasDrawing: boolean) => void };

export function DrawingCanvas({ onDrawingChange }: DrawingCanvasProps) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const isDrawing = useRef(false);
  const lastPoint = useRef<Point | null>(null);

  const startStroke = (event: GestureResponderEvent) => {
    const point = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    isDrawing.current = true;
    lastPoint.current = point;
    setStrokes((current) => [...current, [point]]);
    onDrawingChange(true);
  };

  const continueStroke = (event: GestureResponderEvent) => {
    if (!isDrawing.current) return;
    const point = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    const previousPoint = lastPoint.current;
    if (previousPoint && Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) < 2) return;
    lastPoint.current = point;
    setStrokes((current) => {
      const next = [...current];
      const activeStroke = [...next[next.length - 1], point];
      next[next.length - 1] = activeStroke;
      return next;
    });
  };

  const finishStroke = () => { isDrawing.current = false; lastPoint.current = null; };
  const clearDrawing = () => {
    isDrawing.current = false;
    lastPoint.current = null;
    setStrokes([]);
    onDrawingChange(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.toolbarLabel}>DRAW HERE</Text>
        <GameControlPressable
          controlId="quests:clear-drawing"
          accessibilityRole="button"
          accessibilityLabel="Clear drawing"
          disabled={!strokes.length}
          onPress={clearDrawing}
          style={[styles.clearButton, !strokes.length && styles.clearButtonDisabled]}
        >
          <Text style={styles.clearLabel}>CLEAR</Text>
        </GameControlPressable>
      </View>
      <View
        accessibilityLabel="Drawing canvas"
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={startStroke}
        onResponderMove={continueStroke}
        onResponderRelease={finishStroke}
        onResponderTerminate={finishStroke}
        onResponderTerminationRequest={() => false}
        style={styles.surface}
      >
        {strokes.map((stroke, strokeIndex) => (
          <View key={`stroke-${strokeIndex}`} pointerEvents="none">
            {stroke.length === 1 ? (
              <View style={[styles.dot, { left: stroke[0].x - 2, top: stroke[0].y - 2 }]} />
            ) : stroke.slice(1).map((point, pointIndex) => {
              const previous = stroke[pointIndex];
              const dx = point.x - previous.x;
              const dy = point.y - previous.y;
              const length = Math.max(2, Math.sqrt(dx * dx + dy * dy));
              const angle = Math.atan2(dy, dx);
              return (
                <View
                  key={`segment-${pointIndex}`}
                  style={[
                    styles.segment,
                    {
                      left: (previous.x + point.x) / 2 - length / 2,
                      top: (previous.y + point.y) / 2 - 2,
                      width: length,
                      transform: [{ rotate: `${angle}rad` }],
                    },
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
      <Text style={styles.helper}>Use your finger to draw your response.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', marginTop: 10 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
  toolbarLabel: { color: '#555', fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  clearButton: { minWidth: 54, minHeight: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1, borderColor: '#aaa', borderRadius: 6, backgroundColor: '#fff' },
  clearButtonDisabled: { opacity: 0.5 },
  clearLabel: { color: '#555', fontSize: 8, fontWeight: '900' },
  surface: { width: '100%', height: 220, overflow: 'hidden', borderWidth: 2, borderColor: '#d4d4d4', borderRadius: 9, backgroundColor: '#fff' },
  dot: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: '#343434' },
  segment: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: '#343434' },
  helper: { marginTop: 5, color: '#777', fontSize: 8, lineHeight: 11, textAlign: 'center' },
});
