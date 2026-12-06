import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Recipe } from "@courty/core";
import { fontSize, fonts, radius, space, touch } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../../src/theme";
import { useServices } from "../../src/providers/services";
import { CookScreen } from "../../src/features/cook/CookScreen";

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { c } = useTheme();
  const { repo } = useServices();
  const router = useRouter();
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    void repo.getRecipe(id).then((r) => alive && setRecipe(r));
    return () => {
      alive = false;
    };
  }, [repo, id]);

  if (recipe === undefined) return null;
  if (recipe === null) {
    return (
      <View style={styles.missing}>
        <Text style={[styles.text, { color: c.text }]}>{t("cook.notFound")}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={[styles.back, { backgroundColor: c.surface }]}>
          <Text style={[styles.text, { color: c.primary }]}>{t("common.back")}</Text>
        </Pressable>
      </View>
    );
  }
  return <CookScreen recipe={recipe} />;
}

const styles = StyleSheet.create({
  missing: { flex: 1, padding: space.xl, gap: space.lg, alignItems: "flex-start" },
  back: { minHeight: touch.min, paddingHorizontal: space.xl, borderRadius: radius.pill, justifyContent: "center" },
  text: { fontFamily: fonts.body, fontSize: fontSize.body },
});
