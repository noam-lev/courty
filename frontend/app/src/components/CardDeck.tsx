// A stacked, swipeable deck (DESIGN.md "כרטיסיות בערימה"). Used on the home screen and in cooking mode.
// Swipe right / right arrow = next, swipe left / left arrow = previous, in every language.
// While dragging, everything follows the finger; release past the threshold completes the flip.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, PanResponder, Platform, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { deck } from "@courty/ui-tokens";
import { levelOf, levelStyle, nextIndex, prevIndex } from "../lib/deck";
import { useTheme } from "../theme";

export interface CardDeckHandle {
  next: () => void;
  prev: () => void;
}

interface Props<T> {
  items: T[];
  index: number;
  onIndexChange: (index: number) => void;
  keyOf: (item: T) => string;
  renderCard: (item: T, index: number) => ReactNode;
  /** Home loops around; cooking mode does not. */
  circular?: boolean;
  /** Receives next/prev so buttons can flip the deck with the same animation. */
  controlRef?: { current: CardDeckHandle | null };
}

export function CardDeck<T>({ items, index, onIndexChange, keyOf, renderCard, circular = false, controlRef }: Props<T>) {
  const { c, card } = useTheme();
  const [width, setWidth] = useState(0);
  const drag = useRef(new Animated.Value(0)).current; // -1 .. 1, fraction of the deck width
  const busy = useRef(false);
  const live = useRef({ index, count: items.length, circular, width, onIndexChange });
  live.current = { index, count: items.length, circular, width, onIndexChange };

  // After the index changes, snap the drag back to 0 before the next paint.
  useLayoutEffect(() => {
    drag.setValue(0);
    busy.current = false;
  }, [index, drag]);

  const flip = useCallback(
    (dir: 1 | -1) => {
      const { index: i, count, circular: circ, onIndexChange: change } = live.current;
      const target = dir === 1 ? nextIndex(i, count, circ) : prevIndex(i, count, circ);
      if (target === null || busy.current) {
        Animated.spring(drag, { toValue: 0, useNativeDriver: false }).start();
        return;
      }
      busy.current = true;
      Animated.timing(drag, { toValue: dir, duration: deck.durationMs, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(
        ({ finished }) => {
          if (finished) change(target);
          else busy.current = false;
        },
      );
    },
    [drag],
  );

  useEffect(() => {
    if (controlRef) controlRef.current = { next: () => flip(1), prev: () => flip(-1) };
  }, [controlRef, flip]);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") flip(1);
      if (e.key === "ArrowLeft") flip(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [flip]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy),
        onPanResponderMove: (_, g) => {
          const { index: i, count, circular: circ, width: w } = live.current;
          if (busy.current || w === 0) return;
          const allowed = g.dx > 0 ? nextIndex(i, count, circ) !== null : prevIndex(i, count, circ) !== null;
          drag.setValue(Math.max(-1, Math.min(1, (g.dx / w) * (allowed ? 1 : 0.15))));
        },
        onPanResponderRelease: (_, g) => {
          if (g.dx > deck.swipeThreshold || g.vx > 0.6) flip(1);
          else if (g.dx < -deck.swipeThreshold || g.vx < -0.6) flip(-1);
          else Animated.spring(drag, { toValue: 0, useNativeDriver: false }).start();
        },
        onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: false }).start(),
      }),
    [drag, flip],
  );

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);
  const interp = (values: number[]) => drag.interpolate({ inputRange: [-1, 0, 1], outputRange: values });

  return (
    <View style={styles.deck} onLayout={onLayout} {...pan.panHandlers}>
      {items.map((item, i) => {
        const level = levelOf(i, index, items.length, circular);
        // Only the top, the peeking cards, one hidden card behind them and the previous card are rendered.
        if (level < -1 || level > deck.peek + 1) return null;
        const at = (l: number) => levelStyle(l, width);
        const [above, here, below] = [at(level + 1), at(level), at(level - 1)];
        const style = {
          opacity: interp([above.opacity, here.opacity, below.opacity]),
          transform: [
            { translateX: interp([above.x, here.x, below.x]) },
            { rotate: interp([above.rotate, here.rotate, below.rotate]).interpolate({ inputRange: [-90, 90], outputRange: ["-90deg", "90deg"] }) },
            { scale: interp([above.scale, here.scale, below.scale]) },
          ],
        };
        return (
          <Animated.View
            key={keyOf(item)}
            pointerEvents={level === 0 ? "auto" : "none"}
            accessibilityElementsHidden={level !== 0}
            style={[
              styles.card,
              { backgroundColor: c.surface, borderColor: card.border, boxShadow: card.shadow, zIndex: level < 0 ? 200 : 100 - level },
              style,
            ]}
          >
            {renderCard(item, i)}
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Margin on both sides leaves room for the peeking cards (they peek out physically to the left).
  deck: { flex: 1, marginHorizontal: deck.peek * deck.peekOffset, userSelect: "none" },
  card: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, overflow: "hidden" },
});
