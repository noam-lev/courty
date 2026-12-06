import { describe, expect, it } from "vitest";
import { twemojiUrl } from "./twemoji";

describe("twemojiUrl", () => {
  it("builds the CDN url from the convention", () => {
    expect(twemojiUrl("twemoji:1f373")).toBe("https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/72x72/1f373.png");
  });
  it("returns null for no image or an unknown format", () => {
    expect(twemojiUrl(null)).toBeNull();
    expect(twemojiUrl("https://example.com/x.png")).toBeNull();
    expect(twemojiUrl("twemoji:../x")).toBeNull();
  });
});
