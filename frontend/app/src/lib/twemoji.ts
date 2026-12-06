// Recipe images use the convention `twemoji:<hex codepoint>` (SPEC §6.1). CC BY 4.0, credit is on the About screen.
const CDN = "https://cdn.jsdelivr.net/gh/jdecked/twemoji@latest/assets/72x72";

export function twemojiUrl(image: string | null): string | null {
  if (!image || !image.startsWith("twemoji:")) return null;
  const code = image.slice("twemoji:".length);
  return /^[0-9a-f]+(-[0-9a-f]+)*$/.test(code) ? `${CDN}/${code}.png` : null;
}
