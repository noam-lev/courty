import type { Storage } from "@courty/core";

/** The part of the browser's `localStorage` that we use. Tests pass a fake. */
export interface KeyValueBacking {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * `Storage` Port on top of localStorage. Keys are prefixed so we never touch other sites' or libraries' keys.
 * When localStorage is missing or throws (private mode, quota), values are kept in memory for this session
 * instead of crashing the app. They are lost on reload.
 */
export function createWebStorage(backing: KeyValueBacking | null = defaultBacking(), prefix = "courty:"): Storage {
  const memory = new Map<string, string>();
  const k = (key: string) => prefix + key;

  return {
    async get(key) {
      try {
        const value = backing?.getItem(k(key)) ?? null;
        return value ?? memory.get(key) ?? null;
      } catch {
        return memory.get(key) ?? null;
      }
    },
    async set(key, value) {
      try {
        if (!backing) throw new Error("no backing store");
        backing.setItem(k(key), value);
        memory.delete(key);
      } catch {
        memory.set(key, value);
      }
    },
    async remove(key) {
      memory.delete(key);
      try {
        backing?.removeItem(k(key));
      } catch {
        // Nothing to remove.
      }
    },
  };
}

function defaultBacking(): KeyValueBacking | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null; // Accessing localStorage can throw when storage is blocked.
  }
}
