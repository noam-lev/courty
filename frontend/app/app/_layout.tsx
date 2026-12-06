import { useMemo } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { SecularOne_400Regular } from "@expo-google-fonts/secular-one";
import { VarelaRound_400Regular } from "@expo-google-fonts/varela-round";
import { fonts } from "@courty/ui-tokens";
import { ServicesContext, createServices } from "../src/providers/services";
import { LanguageProvider } from "../src/providers/language";
import { ThemeProvider, useTheme } from "../src/theme";

function Shell() {
  const { c, scheme } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.background, overflow: "hidden" }}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }} />
    </View>
  );
}

export default function RootLayout() {
  const services = useMemo(createServices, []);
  const [loaded] = useFonts({
    [fonts.heading]: SecularOne_400Regular,
    [fonts.body]: VarelaRound_400Regular,
  });
  if (!loaded) return null;
  return (
    <ServicesContext.Provider value={services}>
      <LanguageProvider>
        <ThemeProvider>
          <Shell />
        </ThemeProvider>
      </LanguageProvider>
    </ServicesContext.Provider>
  );
}
