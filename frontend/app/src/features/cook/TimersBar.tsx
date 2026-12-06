import { Pressable, StyleSheet, Text, View } from "react-native";
import { isFinished, remainingMs, type ActiveTimer } from "@courty/core";
import { fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../theme";
import { formatDuration } from "../../lib/format";

interface Props {
  timers: ActiveTimer[];
  now: number;
  onStop: (id: string) => void;
}

/** Fixed bar of active timers, visible on every step. A finished timer stays until dismissed. */
export function TimersBar({ timers, now, onStop }: Props) {
  const { t } = useTranslation();
  const { c, onAccent } = useTheme();
  if (timers.length === 0) return null;
  return (
    <View style={styles.bar} accessibilityLiveRegion="polite">
      {timers.map((timer) => {
        const done = isFinished(timer, now);
        return (
          <View key={timer.id} style={[styles.chip, { backgroundColor: done ? c.primary : c.apricot }]}>
            <Text style={[styles.text, { color: done ? c.onPrimary : onAccent }]}>
              {t("cook.timerStep", { step: timer.stepId })} · {done ? t("cook.timerDone") : formatDuration(remainingMs(timer, now))}
            </Text>
            <Pressable accessibilityRole="button" onPress={() => onStop(timer.id)} style={styles.stop}>
              <Text style={[styles.stopText, { color: done ? c.onPrimary : onAccent }]}>{done ? t("cook.dismissTimer") : t("cook.cancelTimer")}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space.sm },
  chip: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderRadius: radius.md, paddingStart: space.lg, paddingEnd: space.sm, minHeight: touch.min },
  text: { fontFamily: fonts.heading, fontSize: fontSize.body },
  stop: { minHeight: touch.min, paddingHorizontal: space.md, justifyContent: "center" },
  stopText: { fontFamily: fonts.body, fontSize: fontSize.caption + 1, textDecorationLine: "underline" },
});
