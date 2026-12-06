import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { suggestMeal, type MealSuggestion } from "@courty/core";
import { mealForHour, fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../src/theme";
import { useLanguage } from "../src/providers/language";
import { useServices } from "../src/providers/services";
import { CardDeck, type CardDeckHandle } from "../src/components/CardDeck";
import { Icon } from "../src/components/Icon";
import { homeCards } from "../src/features/home/cards";
import { RecipeCard } from "../src/features/home/RecipeCard";

export default function Home() {
  const { t } = useTranslation();
  const { c } = useTheme();
  const { rtl } = useLanguage();
  const { repo } = useServices();
  const router = useRouter();
  const meal = mealForHour(new Date().getHours());
  const cards = useMemo(() => homeCards(meal), [meal]);

  const [suggestion, setSuggestion] = useState<MealSuggestion | null>(null);
  const [index, setIndex] = useState(0);
  const [searching, setSearching] = useState(false);
  const deckRef = useRef<CardDeckHandle | null>(null);

  const load = useCallback(
    async (seenIds: string[]) => {
      const next = await suggestMeal(repo, cards, seenIds);
      setSuggestion(next);
      setIndex(0);
    },
    [repo, cards],
  );

  useEffect(() => {
    void load([]);
  }, [load]);

  const picks = suggestion?.picks ?? [];
  const current = picks[index];

  // Right is always next, left is always previous, so the order flips with the writing direction.
  const prevButton = (
    <Pressable key="prev" accessibilityRole="button" accessibilityLabel={t("home.previous")} onPress={() => deckRef.current?.prev()} style={[styles.arrow, { backgroundColor: c.surface }]}>
      <Icon name="chevron-left" color={c.primary} />
    </Pressable>
  );
  const nextButton = (
    <Pressable key="next" accessibilityRole="button" accessibilityLabel={t("home.next")} onPress={() => deckRef.current?.next()} style={[styles.arrow, { backgroundColor: c.surface }]}>
      <Icon name="chevron-right" color={c.primary} />
    </Pressable>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        {searching ? (
          <TextInput
            autoFocus
            returnKeyType="search"
            placeholder={t("home.searchPlaceholder")}
            placeholderTextColor={c.textMuted}
            style={[styles.search, { color: c.text, backgroundColor: c.surface, borderColor: c.sage }]}
          />
        ) : (
          <View style={styles.titles}>
            <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">
              {t(`greeting.${meal}`)}
            </Text>
            <Text style={[styles.subtitle, { color: c.textMuted }]}>{t(`question.${meal}`)}</Text>
          </View>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={searching ? t("home.searchClose") : t("home.searchOpen")}
          onPress={() => setSearching((s) => !s)}
          style={[styles.round, { backgroundColor: c.surface }]}
        >
          <Icon name={searching ? "close" : "search"} color={c.primary} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("home.about")} onPress={() => router.push("/about")} style={[styles.round, { backgroundColor: c.surface }]}>
          <Text style={[styles.roundText, { color: c.primary }]}>i</Text>
        </Pressable>
      </View>

      {suggestion === null ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.primary} />
          <Text style={[styles.subtitle, { color: c.textMuted }]}>{t("common.loading")}</Text>
        </View>
      ) : (
        <>
          <View style={styles.deckArea}>
            <CardDeck
              items={picks}
              index={index}
              onIndexChange={setIndex}
              keyOf={(p) => p.card.id}
              renderCard={(p) => <RecipeCard pick={p} />}
              circular
              controlRef={deckRef}
            />
          </View>

          <View style={styles.nav}>
            {rtl ? [nextButton, prevButton] : [prevButton, nextButton]}
            <View style={styles.dots} accessibilityLabel={t("home.position", { current: index + 1, total: picks.length })}>
              {picks.map((p, i) => (
                <View key={p.card.id} style={[styles.dot, { backgroundColor: i === index ? c.primary : c.textMuted, opacity: i === index ? 1 : 0.35 }]} />
              ))}
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            disabled={!current?.recipe}
            onPress={() => current?.recipe && router.push({ pathname: "/recipe/[id]", params: { id: current.recipe.id } })}
            style={[styles.primary, { backgroundColor: c.primary, opacity: current?.recipe ? 1 : 0.4 }]}
          >
            <Text style={[styles.primaryText, { color: c.onPrimary }]}>{t("home.letsCook")}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => void load(suggestion.seenIds)} style={[styles.secondary, { borderColor: c.primary }]}>
            <Text style={[styles.secondaryText, { color: c.primary }]}>{t("home.threeNew")}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.xl, gap: space.md, maxWidth: 560, width: "100%", alignSelf: "center" },
  top: { flexDirection: "row", alignItems: "center", gap: space.sm, height: 72 },
  titles: { flex: 1 },
  title: { fontFamily: fonts.heading, fontSize: fontSize.screenTitle },
  subtitle: { fontFamily: fonts.body, fontSize: fontSize.body, marginTop: space.xs },
  search: { flex: 1, minHeight: touch.min, borderRadius: radius.pill, borderWidth: 2, paddingHorizontal: space.xl, fontFamily: fonts.body, fontSize: fontSize.body, outlineWidth: 0 },
  round: { width: touch.min, height: touch.min, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  roundText: { fontFamily: fonts.heading, fontSize: fontSize.body },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.md },
  // Stretches to the screen edges and clips there, so a card that flew off is cut by the screen, not shown beside the deck.
  // The padding keeps the card shadows from being clipped.
  deckArea: { flex: 1, minHeight: 280, marginHorizontal: -space.xl, paddingHorizontal: space.xl, marginVertical: -space.lg, paddingVertical: space.lg, overflow: "hidden" },
  nav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.md },
  arrow: { width: touch.min, height: touch.min, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  dots: { flexDirection: "row", gap: space.sm, position: "absolute", alignSelf: "center", start: 0, end: 0, justifyContent: "center", pointerEvents: "none" },
  dot: { width: 8, height: 8, borderRadius: radius.pill },
  primary: { minHeight: touch.cooking, borderRadius: radius.md, alignItems: "center", justifyContent: "center" },
  primaryText: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle - 3 },
  secondary: { minHeight: touch.min, borderRadius: radius.md, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  secondaryText: { fontFamily: fonts.body, fontSize: fontSize.body },
});
