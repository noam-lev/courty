// Placeholder until cooking mode (F04) lands: shows the recipe title and a way back.
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { resolveText, type Recipe } from "@courty/core";
import { fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../src/theme";
import { useLanguage } from "../../src/providers/language";
import { useServices } from "../../src/providers/services";

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { c } = useTheme();
  const { lang } = useLanguage();
  const { repo } = useServices();
  const router = useRouter();
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    void repo.getRecipe(id).then(setRecipe);
  }, [repo, id]);

  return (
    <View style={styles.screen}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={[styles.back, { backgroundColor: c.surface }]}>
        <Text style={[styles.btn, { color: c.primary }]}>{t("common.back")}</Text>
      </Pressable>
      {recipe ? (
        <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">
          {resolveText(recipe.title, lang).text}
        </Text>
      ) : null}
      <Text style={[styles.btn, { color: c.textMuted }]}>{t("recipe.comingSoon")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.xl, gap: space.md },
  back: { alignSelf: "flex-start", minHeight: touch.min, paddingHorizontal: space.xl, borderRadius: radius.pill, justifyContent: "center" },
  title: { fontFamily: fonts.heading, fontSize: fontSize.screenTitle },
  btn: { fontFamily: fonts.body, fontSize: fontSize.body },
});
