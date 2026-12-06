import { describe, expect, it } from "vitest";
import { createI18n, isRtl, pickLang, resources } from "./index";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("i18n", () => {
  it("has the same keys in he and en", () => {
    // Plural forms differ per language (Hebrew has "two"), so compare the base keys.
    const base = (list: string[]) => [...new Set(list.map((k) => k.replace(/_(zero|one|two|few|many|other)$/, "")))].sort();
    expect(base(keys(resources.he.translation))).toEqual(base(keys(resources.en.translation)));
  });
  it("picks a language from the device locale", () => {
    expect(pickLang("he-IL")).toBe("he");
    expect(pickLang("iw")).toBe("he");
    expect(pickLang("en-US")).toBe("en");
    expect(pickLang("fr-FR")).toBe("he");
    expect(pickLang(null)).toBe("he");
  });
  it("only Hebrew is RTL", () => {
    expect(isRtl("he")).toBe(true);
    expect(isRtl("en")).toBe(false);
  });
  it("pluralizes ingredient counts", () => {
    expect(createI18n("he").t("home.ingredients", { count: 2 })).toBe("שני מרכיבים");
    expect(createI18n("he").t("home.ingredients", { count: 7 })).toBe("7 מרכיבים");
    expect(createI18n("en").t("home.ingredients", { count: 1 })).toBe("1 ingredient");
  });
  it("translates", () => {
    expect(createI18n("en").t("greeting.dinner")).toBe("Good evening");
    expect(createI18n("he").t("greeting.dinner")).toBe("ערב טוב");
  });
});
