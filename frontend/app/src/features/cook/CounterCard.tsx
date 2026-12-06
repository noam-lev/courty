import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { resolveText, type Ingredient, type Recipe } from "@courty/core";
import { fontSize, fonts, radius, space } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../theme";
import { useLanguage } from "../../providers/language";
import { useServices } from "../../providers/services";
import { formatAmount } from "../../lib/format";

/** Opening card: what to put on the counter before the first step. */
export function CounterCard({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation();
  const { c, onAccent } = useTheme();
  const { lang } = useLanguage();
  const { repo, equipment } = useServices();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  useEffect(() => {
    let alive = true;
    repo.getIngredients(recipe.ingredients.map((i) => i.ref)).then((list) => alive && setIngredients(list));
    return () => {
      alive = false;
    };
  }, [repo, recipe]);

  const tools = useMemo(() => {
    const ids = new Set(recipe.steps.flatMap((s) => s.equipment));
    return equipment.filter((e) => ids.has(e.id));
  }, [recipe, equipment]);

  const name = (ref: string) => {
    const ing = ingredients.find((i) => i.id === ref);
    return ing ? resolveText(ing.names, lang).text : "";
  };

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: c.text }]}>{t("cook.counterTitle")}</Text>
      <Text style={[styles.hint, { color: c.textMuted }]}>
        {t("cook.counterHint")} {t("cook.servings", { count: recipe.servings })}
      </Text>

      {tools.length > 0 ? (
        <>
          <Text style={[styles.section, { color: c.primary }]}>{t("cook.equipment")}</Text>
          <View style={styles.chips}>
            {tools.map((e) => (
              <View key={e.id} style={[styles.chip, { backgroundColor: c.sage }]}>
                <Text style={[styles.chipText, { color: onAccent }]}>{resolveText(e.names, lang).text}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Text style={[styles.section, { color: c.primary }]}>{t("cook.ingredients")}</Text>
      {recipe.ingredients.map((line) => {
        // A piece has no unit word ("2 garlic cloves", not "2 piece garlic cloves").
        const unit = line.unit === "piece" ? "" : t(`cook.unit.${line.unit}`);
        return (
          <View key={line.ref} style={styles.row}>
            <View style={[styles.dot, { backgroundColor: c.sage }]} />
            <Text style={[styles.item, { color: c.text }]}>
              {[formatAmount(line.amount), unit, name(line.ref)].filter(Boolean).join(" ")}
              {line.note ? <Text style={{ color: c.textMuted }}> ({resolveText(line.note, lang).text})</Text> : null}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.lg, gap: space.xs },
  title: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle },
  hint: { fontFamily: fonts.body, fontSize: fontSize.caption + 1 },
  section: { fontFamily: fonts.heading, fontSize: fontSize.body, marginTop: space.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space.xs + 2 },
  chip: { paddingHorizontal: space.md, paddingVertical: 2, borderRadius: radius.sm },
  chipText: { fontFamily: fonts.body, fontSize: fontSize.caption + 1 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: space.md },
  dot: { width: 8, height: 8, borderRadius: radius.pill, marginTop: 7 },
  item: { flex: 1, fontFamily: fonts.body, fontSize: fontSize.caption + 2, lineHeight: 19 },
});
