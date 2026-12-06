import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { resolveText, type Ingredient, type MealPick } from "@courty/core";
import { fontSize, fonts, radius, space } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../theme";
import { useLanguage } from "../../providers/language";
import { useServices } from "../../providers/services";
import { twemojiUrl } from "../../lib/twemoji";

const MAX_CHIPS = 4;

/** The content of one card in the home deck. `recipe: null` is an empty state, not an error. */
export function RecipeCard({ pick }: { pick: MealPick }) {
  const { t } = useTranslation();
  const { c, onAccent } = useTheme();
  const { lang } = useLanguage();
  const { repo } = useServices();
  const { card, recipe } = pick;
  const [names, setNames] = useState<Ingredient[]>([]);

  useEffect(() => {
    let alive = true;
    if (recipe) repo.getIngredients(recipe.ingredients.map((i) => i.ref)).then((list) => alive && setNames(list));
    return () => {
      alive = false;
    };
  }, [repo, recipe]);

  const tagBg = card.id === "easy" ? c.primary : card.id === "fast" ? c.sage : c.apricot;
  const tagFg = card.id === "easy" ? c.onPrimary : onAccent;
  const image = recipe ? twemojiUrl(recipe.image) : null;

  return (
    <View style={styles.body}>
      <View style={[styles.tag, { backgroundColor: tagBg }]}>
        <Text style={[styles.tagText, { color: tagFg }]}>{t(`card.${card.id as "easy" | "fast" | "elaborate"}`)}</Text>
      </View>

      {recipe ? (
        <>
          <View style={styles.art}>{image ? <Image source={{ uri: image }} style={styles.image} resizeMode="contain" accessibilityIgnoresInvertColors /> : null}</View>
          <Text style={[styles.title, { color: c.text }]} numberOfLines={2}>
            {resolveText(recipe.title, lang).text}
          </Text>
          <Text style={[styles.meta, { color: c.textMuted }]}>
            {t("home.minutes", { count: recipe.times.totalMin })} · {t("home.ingredients", { count: recipe.ingredients.length })}
          </Text>
          <View style={styles.chips}>
            {names.slice(0, MAX_CHIPS).map((ing) => (
              <View key={ing.id} style={[styles.chip, { backgroundColor: c.sage }]}>
                <Text style={[styles.chipText, { color: onAccent }]}>{resolveText(ing.names, lang).text}</Text>
              </View>
            ))}
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={[styles.meta, { color: c.textMuted, textAlign: "center" }]}>{t("home.noRecipe")}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: space.xl, gap: space.md },
  tag: { alignSelf: "flex-start", paddingHorizontal: space.lg, paddingVertical: space.xs + 2, borderRadius: radius.pill },
  tagText: { fontFamily: fonts.body, fontSize: fontSize.caption + 1 },
  // The illustration takes whatever height is left, so a small screen shrinks it and nothing is cut off.
  art: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%", maxWidth: 220, maxHeight: 220 },
  title: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle },
  meta: { fontFamily: fonts.body, fontSize: fontSize.body },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  chip: { paddingHorizontal: space.md, paddingVertical: space.xs + 1, borderRadius: radius.sm },
  chipText: { fontFamily: fonts.body, fontSize: fontSize.caption },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
});
