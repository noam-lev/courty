// Theme from @courty/ui-tokens, light or dark by the device setting.
import { createContext, useContext, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { colors, cardShadow, type ColorScheme, type Palette } from "@courty/ui-tokens";

interface Theme {
  scheme: ColorScheme;
  c: Palette;
  card: { border: string; shadow: string };
  /** Readable text color on sage and apricot backgrounds, in both schemes. */
  onAccent: string;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme: ColorScheme = useColorScheme() === "dark" ? "dark" : "light";
  const value: Theme = { scheme, c: colors[scheme], card: cardShadow[scheme], onAccent: scheme === "light" ? colors.light.text : colors.dark.onPrimary };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("ThemeProvider is missing");
  return value;
}
