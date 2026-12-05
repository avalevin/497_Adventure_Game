import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { GameControlPressable } from './game-control';

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; eraser: boolean };
type DrawingCanvasProps = { onDrawingChange: (hasDrawing: boolean) => void };

const palette = [
  { label: 'Red', color: '#e53935' },
  { label: 'Orange', color: '#fb8c00' },
  { label: 'Yellow', color: '#fdd835' },
  { label: 'Light green', color: '#8bc34a' },
  { label: 'Dark green', color: '#2e7d32' },
  { label: 'Light blue', color: '#4fc3f7' },
  { label: 'Dark blue', color: '#1565c0' },
  { label: 'Pink', color: '#ec407a' },
  { label: 'Black', color: '#212121' },
  { label: 'Purple', color: '#8e24aa' },
];

export function DrawingCanvas({ onDrawingChange }: DrawingCanvasProps) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [selectedColor, setSelectedColor] = useState(palette[0].color);
  const [eraser, setEraser] = useState(false);
  const isDrawing = useRef(false);
  const lastPoint = useRef<Point | null>(null);

  const startStroke = (event: GestureResponderEvent) => {
    const point = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    isDrawing.current = true;
    lastPoint.current = point;
    setStrokes((current) => [...current, { points: [point], color: selectedColor, eraser }]);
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
      const activeStroke = next[next.length - 1];
      next[next.length - 1] = { ...activeStroke, points: [...activeStroke.points, point] };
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
      <View style={styles.palette} accessibilityLabel="Drawing colors">
        {palette.map((item) => (
          <GameControlPressable
            key={item.label}
            controlId={`quests:color:${item.label.toLowerCase().replaceAll(' ', '-')}`}
            accessibilityRole="button"
            accessibilityLabel={`${item.label} drawing color`}
            accessibilityState={{ selected: selectedColor === item.color && !eraser }}
            onPress={() => { setSelectedColor(item.color); setEraser(false); }}
            style={[styles.swatch, { backgroundColor: item.color }, selectedColor === item.color && !eraser && styles.selectedSwatch]}
          />
        ))}
        <GameControlPressable
          controlId="quests:color:eraser"
          accessibilityRole="button"
          accessibilityLabel="Eraser"
          accessibilityState={{ selected: eraser }}
          onPress={() => setEraser(true)}
          style={[styles.eraserButton, eraser && styles.selectedSwatch]}
        ><Text style={styles.eraserLabel}>ERASE</Text></GameControlPressable>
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
            {stroke.points.length === 1 ? (
              <View style={[styles.dot, { left: stroke.points[0].x - 3, top: stroke.points[0].y - 3, backgroundColor: stroke.eraser ? '#fff' : stroke.color }]} />
            ) : stroke.points.slice(1).map((point, pointIndex) => {
              const previous = stroke.points[pointIndex];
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
                      backgroundColor: stroke.eraser ? '#fff' : stroke.color,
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
  palette: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 7 },
  swatch: { width: 24, height: 24, borderWidth: 1, borderColor: '#888', borderRadius: 12 },
  selectedSwatch: { borderWidth: 3, borderColor: '#343434' },
  eraserButton: { minHeight: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 7, borderWidth: 1, borderColor: '#aaa', borderRadius: 6, backgroundColor: '#fff' },
  eraserLabel: { color: '#555', fontSize: 7, fontWeight: '900' },
  clearButton: { minWidth: 54, minHeight: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1, borderColor: '#aaa', borderRadius: 6, backgroundColor: '#fff' },
  clearButtonDisabled: { opacity: 0.5 },
  clearLabel: { color: '#555', fontSize: 8, fontWeight: '900' },
  surface: { width: '100%', height: 220, overflow: 'hidden', borderWidth: 2, borderColor: '#d4d4d4', borderRadius: 9, backgroundColor: '#fff' },
  dot: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: '#343434' },
  segment: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: '#343434' },
  helper: { marginTop: 5, color: '#777', fontSize: 8, lineHeight: 11, textAlign: 'center' },
});
