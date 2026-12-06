import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { mealForHour, fontSize, fonts, space, touch, radius } from "@courty/ui-tokens";
import { useTranslation } from "@courty/i18n";
import { useTheme } from "../src/theme";

export default function Home() {
  const { t } = useTranslation();
  const { c } = useTheme();
  const router = useRouter();
  const meal = mealForHour(new Date().getHours());
  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <View style={styles.titles}>
          <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">
            {t(`greeting.${meal}`)}
          </Text>
          <Text style={[styles.subtitle, { color: c.textMuted }]}>{t(`question.${meal}`)}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("home.about")}
          onPress={() => router.push("/about")}
          style={[styles.round, { backgroundColor: c.surface }]}
        >
          <Text style={[styles.roundText, { color: c.primary }]}>i</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.xl },
  top: { flexDirection: "row", alignItems: "center", gap: space.md },
  titles: { flex: 1 },
  title: { fontFamily: fonts.heading, fontSize: fontSize.screenTitle },
  subtitle: { fontFamily: fonts.body, fontSize: fontSize.body, marginTop: space.xs },
  round: { width: touch.min, height: touch.min, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  roundText: { fontFamily: fonts.heading, fontSize: fontSize.body },
});
