import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { resolveText, type Recipe, type Step } from "@courty/core";
import { fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../theme";
import { useLanguage } from "../../providers/language";
import { useServices } from "../../providers/services";
import { CardDeck, type CardDeckHandle } from "../../components/CardDeck";
import { Icon } from "../../components/Icon";
import { CounterCard } from "./CounterCard";
import { StepCard } from "./StepCard";
import { TimersBar } from "./TimersBar";
import { timerId, timersFor } from "./timers";
import { useTimers } from "./useTimers";

type Item = { key: string; step: Step | null };

/** Cooking mode: an opening "what to put on the counter" card, then one card per step. */
export function CookScreen({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation();
  const { c } = useTheme();
  const { lang, rtl } = useLanguage();
  const { screenAwake } = useServices();
  const router = useRouter();
  const { timers, now, start, stop } = useTimers();
  const [index, setIndex] = useState(0);
  const deckRef = useRef<CardDeckHandle | null>(null);

  // Keep the screen on while cooking; release when leaving.
  useEffect(() => {
    let release: (() => void) | undefined;
    let leaving = false;
    void screenAwake.acquire().then((r) => {
      if (leaving) r();
      else release = r;
    });
    return () => {
      leaving = true;
      release?.();
    };
  }, [screenAwake]);

  const items: Item[] = [{ key: "counter", step: null }, ...recipe.steps.map((step) => ({ key: `step-${step.id}`, step }))];
  const total = recipe.steps.length;
  const left = total - index; // steps still to do after this card (index 0 is the counter card, so all of them)
  const last = index === total;
  const mine = timersFor(timers, recipe.id);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/"));
  const onNext = () => (last ? router.replace("/") : deckRef.current?.next());

  const prevButton = (
    <Pressable
      key="prev"
      accessibilityRole="button"
      accessibilityLabel={t("cook.previous")}
      disabled={index === 0}
      onPress={() => deckRef.current?.prev()}
      style={[styles.prev, { backgroundColor: c.surface, opacity: index === 0 ? 0.4 : 1 }]}
    >
      <Icon name="chevron-left" color={c.primary} size={26} />
    </Pressable>
  );
  const nextButton = (
    <Pressable key="next" accessibilityRole="button" onPress={onNext} style={[styles.next, { backgroundColor: c.primary }]}>
      <Text style={[styles.nextText, { color: c.onPrimary }]}>{last ? t("cook.done") : index === 0 ? t("cook.start") : t("cook.next")}</Text>
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" onPress={goBack} style={[styles.back, { backgroundColor: c.surface }]}>
          <Text style={[styles.backText, { color: c.primary }]}>{t("common.back")}</Text>
        </Pressable>
        <Text style={[styles.recipeTitle, { color: c.textMuted }]} numberOfLines={1}>
          {resolveText(recipe.title, lang).text}
        </Text>
      </View>

      <View style={styles.progress}>
        <View style={styles.progressText}>
          <Text style={[styles.stepOf, { color: c.text }]} accessibilityRole="header">
            {index === 0 ? t("cook.counterTitle") : t("cook.stepOf", { current: index, total })}
          </Text>
          <Text style={[styles.remaining, { color: c.textMuted }]}>{last ? t("cook.lastStep") : t("cook.remaining", { count: left })}</Text>
        </View>
        <View style={[styles.track, { backgroundColor: c.surface }]}>
          <View style={[styles.fill, { backgroundColor: c.primary, width: `${(index / total) * 100}%` }]} />
        </View>
      </View>

      <TimersBar timers={mine} now={now} onStop={stop} />

      <View style={styles.deckArea}>
        <CardDeck
          items={items}
          index={index}
          onIndexChange={setIndex}
          keyOf={(item) => item.key}
          controlRef={deckRef}
          renderCard={(item) =>
            item.step ? (
              <StepCard
                step={item.step}
                timerRunning={mine.some((tm) => tm.id === timerId(recipe.id, item.step!.id))}
                onStartTimer={(sec) => item.step && start(recipe.id, item.step.id, sec)}
              />
            ) : (
              <CounterCard recipe={recipe} />
            )
          }
        />
      </View>

      <View style={styles.nav}>{rtl ? [nextButton, prevButton] : [prevButton, nextButton]}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.xl, gap: space.md, maxWidth: 560, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: space.md },
  back: { minHeight: touch.min, paddingHorizontal: space.xl, borderRadius: radius.pill, justifyContent: "center" },
  backText: { fontFamily: fonts.body, fontSize: fontSize.body },
  recipeTitle: { flex: 1, fontFamily: fonts.body, fontSize: fontSize.body },
  progress: { gap: space.sm },
  progressText: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: space.md },
  stepOf: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle },
  remaining: { fontFamily: fonts.body, fontSize: fontSize.body },
  track: { height: 10, borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: 10, borderRadius: radius.pill },
  deckArea: { flex: 1, minHeight: 260, marginHorizontal: -space.xl, paddingHorizontal: space.xl, marginVertical: -space.lg, paddingVertical: space.lg, overflow: "hidden" },
  nav: { flexDirection: "row", alignItems: "center", gap: space.md },
  prev: { width: touch.cooking, height: touch.cooking, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  next: { flex: 1, minHeight: touch.cooking, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  nextText: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle - 3 },
});
