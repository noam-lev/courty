import { Pressable, StyleSheet, Text, View } from "react-native";
import { resolveText, type Step } from "@courty/core";
import { fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../theme";
import { useLanguage } from "../../providers/language";
import { formatDuration, splitLines } from "../../lib/format";

interface Props {
  step: Step;
  /** True while a timer for this step is running. */
  timerRunning: boolean;
  onStartTimer: (durationSec: number) => void;
}

/** One cooking step: optional title, one line per instruction, and a timer button when the step has one. */
export function StepCard({ step, timerRunning, onStartTimer }: Props) {
  const { t } = useTranslation();
  const { c, onAccent } = useTheme();
  const { lang } = useLanguage();
  const lines = splitLines(resolveText(step.text, lang).text);

  return (
    <View style={styles.body}>
      {step.title ? <Text style={[styles.title, { color: c.text }]}>{resolveText(step.title, lang).text}</Text> : null}
      <View style={styles.lines}>
        {lines.map((line, i) => (
          <View key={i} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: c.sage }]} />
            <Text style={[styles.text, { color: c.text }]}>{line}</Text>
          </View>
        ))}
      </View>
      {step.timer ? (
        <Pressable
          accessibilityRole="button"
          disabled={timerRunning}
          onPress={() => step.timer && onStartTimer(step.timer.durationSec)}
          style={[styles.timer, { backgroundColor: c.apricot, opacity: timerRunning ? 0.5 : 1 }]}
        >
          <Text style={[styles.timerText, { color: onAccent }]}>{t("cook.startTimer", { time: formatDuration(step.timer.durationSec * 1000) })}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: space.xl, gap: space.lg, justifyContent: "center" },
  title: { fontFamily: fonts.heading, fontSize: fontSize.stepTitle },
  lines: { gap: space.lg },
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  dot: { width: 10, height: 10, borderRadius: radius.pill, marginTop: 10 },
  text: { flex: 1, fontFamily: fonts.body, fontSize: fontSize.stepBody, lineHeight: 30 },
  timer: { minHeight: touch.cooking, borderRadius: radius.md, alignItems: "center", justifyContent: "center", paddingHorizontal: space.xl, marginTop: space.md },
  timerText: { fontFamily: fonts.heading, fontSize: fontSize.body + 2 },
});
