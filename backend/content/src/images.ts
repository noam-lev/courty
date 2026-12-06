// A recipe's `image` is an opaque reference. The app resolves it in ONE place (its image resolver) and shows a
// placeholder when it is null or cannot be loaded. Swapping illustrations or photos is a change to this data
// (and to files in `assets/recipes/`), never to code.
//
// Allowed forms:
//   twemoji:<hex codepoint>   an emoji illustration, for example twemoji:1f373
//   https://...               any image URL (a CDN, a storage bucket)
//   /recipes/<file>           a file from `backend/content/assets/recipes/`, copied into the web app by the build

const TWEMOJI = /^twemoji:[0-9a-f]+(-[0-9a-f]+)*$/;
const URL_FORM = /^https:\/\/\S+$/;
const ASSET = /^\/recipes\/[A-Za-z0-9][A-Za-z0-9._-]*\.(webp|png|jpg|jpeg|svg|avif)$/;

export function isValidImageRef(image: string | null): boolean {
  return image === null || TWEMOJI.test(image) || URL_FORM.test(image) || ASSET.test(image);
}

/** The file name inside `assets/recipes/` for an asset reference, or null for the other forms. */
export function assetFileName(image: string | null): string | null {
  return image !== null && ASSET.test(image) ? image.slice("/recipes/".length) : null;
}
