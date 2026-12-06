import { describe, expect, it } from "vitest";
import { createI18n, isRtl, pickLang, resources } from "./index";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" && v !== null ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("i18n", () => {
  it("has the same keys in he and en", () => {
    expect(keys(resources.he.translation).sort()).toEqual(keys(resources.en.translation).sort());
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
  it("translates", () => {
    expect(createI18n("en").t("greeting.dinner")).toBe("Good evening");
    expect(createI18n("he").t("greeting.dinner")).toBe("ערב טוב");
  });
});
