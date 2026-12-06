import { describe, expect, it } from "vitest";
import { assetFileName, isValidImageRef } from "./images";

describe("image references", () => {
  it.each([null, "twemoji:1f373", "twemoji:1f468-200d-1f373", "https://example.com/a.jpg", "/recipes/shakshuka.webp"])(
    "accepts %s",
    (ref) => expect(isValidImageRef(ref)).toBe(true),
  );

  it.each(["", "twemoji:", "twemoji:XYZ", "http://example.com/a.jpg", "recipes/a.webp", "/recipes/../x.webp", "/other/a.webp", "/recipes/a.exe"])(
    "rejects %s",
    (ref) => expect(isValidImageRef(ref)).toBe(false),
  );

  it("names the asset file only for the /recipes/ form", () => {
    expect(assetFileName("/recipes/a.webp")).toBe("a.webp");
    expect(assetFileName("twemoji:1f373")).toBeNull();
    expect(assetFileName(null)).toBeNull();
  });
});
