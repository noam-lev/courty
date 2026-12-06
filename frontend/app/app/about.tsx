import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { fontSize, fonts, illustrations, radius, space, touch } from "@courty/ui-tokens";
import { languages, useTranslation } from "@courty/i18n";
import { useTheme } from "../src/theme";
import { useLanguage } from "../src/providers/language";

export default function About() {
  const { t } = useTranslation();
  const { c } = useTheme();
  const { lang, setLang } = useLanguage();
  const router = useRouter();
  return (
    <View style={styles.screen}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={[styles.back, { backgroundColor: c.surface }]}>
        <Text style={[styles.btnText, { color: c.primary }]}>{t("common.back")}</Text>
      </Pressable>

      <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">
        {t("about.title")}
      </Text>
      <Text style={[styles.body, { color: c.textMuted }]}>{t("about.tagline")}</Text>

      <Text style={[styles.section, { color: c.text }]}>{t("about.language")}</Text>
      <View style={styles.row}>
        {languages.map((l) => (
          <Pressable
            key={l}
            accessibilityRole="button"
            accessibilityState={{ selected: l === lang }}
            onPress={() => setLang(l)}
            style={[styles.chip, { backgroundColor: l === lang ? c.primary : c.surface }]}
          >
            <Text style={[styles.btnText, { color: l === lang ? c.onPrimary : c.text }]}>{t(`language.${l}`)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.section, { color: c.text }]}>{t("about.creditTitle")}</Text>
      <Pressable accessibilityRole="link" onPress={() => Linking.openURL(illustrations.source)}>
        <Text style={[styles.body, { color: c.textMuted }]}>{t("about.credit")}</Text>
      </Pressable>
      <Text style={[styles.body, { color: c.textMuted, marginTop: space.lg }]}>{t("about.allergenDisclaimer")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space.xl, gap: space.md },
  back: { alignSelf: "flex-start", minHeight: touch.min, paddingHorizontal: space.xl, borderRadius: radius.pill, justifyContent: "center" },
  title: { fontFamily: fonts.heading, fontSize: fontSize.screenTitle },
  section: { fontFamily: fonts.heading, fontSize: fontSize.cardTitle, marginTop: space.lg },
  body: { fontFamily: fonts.body, fontSize: fontSize.body, lineHeight: 24 },
  row: { flexDirection: "row", gap: space.md },
  chip: { minHeight: touch.min, paddingHorizontal: space.xl, borderRadius: radius.pill, justifyContent: "center" },
  btnText: { fontFamily: fonts.body, fontSize: fontSize.body },
});
