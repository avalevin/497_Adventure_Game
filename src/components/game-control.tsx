import { createContext, useContext, useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

export type ControlRect = { x: number; y: number; width: number; height: number };

type RegisteredControl = {
  id: string;
  label: string;
  activate: () => void;
  isDisabled: () => boolean;
  measure: () => Promise<ControlRect | null>;
};

export type GameControlsContextValue = {
  focusedControlId: string | null;
  registerControl: (control: RegisteredControl) => void;
  unregisterControl: (id: string) => void;
};

export const GameControlsContext = createContext<GameControlsContextValue | null>(null);

type GameControlPressableProps = Omit<PressableProps, 'onPress' | 'style'> & {
  controlId: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  focusedStyle?: StyleProp<ViewStyle>;
};

export function GameControlPressable({ controlId, onPress, disabled, style, focusedStyle, ...props }: GameControlPressableProps) {
  const controls = useContext(GameControlsContext);
  const registerControl = controls?.registerControl;
  const unregisterControl = controls?.unregisterControl;
  const onPressRef = useRef(onPress);
  const disabledRef = useRef(Boolean(disabled));
  const viewRef = useRef<View>(null);

  useEffect(() => {
    onPressRef.current = onPress;
    disabledRef.current = Boolean(disabled);
  }, [disabled, onPress]);

  useEffect(() => {
    if (!registerControl) return undefined;
    registerControl({
      id: controlId,
      label: props.accessibilityLabel || controlId,
      activate: () => { if (!disabledRef.current) onPressRef.current(); },
      isDisabled: () => disabledRef.current,
      measure: () => new Promise<ControlRect | null>((resolve) => {
        const node = viewRef.current;
        if (!node) return resolve(null);
        node.measureInWindow((x, y, width, height) => resolve(width || height ? { x, y, width, height } : null));
      }),
    });
    return () => unregisterControl?.(controlId);
  }, [controlId, registerControl, unregisterControl, props.accessibilityLabel]);

  const focused = controls?.focusedControlId === controlId;
  return (
    <Pressable
      {...props}
      ref={viewRef}
      disabled={disabled}
      onPress={onPress}
      style={[style, focused && styles.focused, focused && focusedStyle]}
    />
  );
}

const styles = StyleSheet.create({
  focused: { borderWidth: 3, borderColor: '#d3a348' },
});
