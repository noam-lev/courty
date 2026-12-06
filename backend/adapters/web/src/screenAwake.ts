import type { ScreenAwake } from "@courty/core";

/** The part of the Screen Wake Lock API that we use. Tests pass a fake. */
export interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
}
export interface WakeLockLike {
  request(type: "screen"): Promise<WakeLockSentinelLike>;
}
export interface VisibilitySource {
  readonly visibilityState: string;
  addEventListener(type: "visibilitychange", listener: () => void): void;
  removeEventListener(type: "visibilitychange", listener: () => void): void;
}

const noop = () => {};

/**
 * `ScreenAwake` Port using the Screen Wake Lock API. The browser drops the lock whenever the tab is hidden,
 * so we ask for it again when the tab becomes visible while it is still wanted.
 * If the API is missing or refused (old browser, battery saver), `acquire` still works and does nothing.
 */
export function createWebScreenAwake(
  wakeLock: WakeLockLike | null = defaultWakeLock(),
  visibility: VisibilitySource | null = typeof document === "undefined" ? null : document,
): ScreenAwake {
  return {
    async acquire() {
      if (!wakeLock) return noop;

      let wanted = true;
      let sentinel: WakeLockSentinelLike | null = null;

      const request = async () => {
        try {
          sentinel = await wakeLock.request("screen");
          if (!wanted) await sentinel.release().catch(noop); // released while the request was in flight
        } catch {
          sentinel = null;
        }
      };

      const onVisible = () => {
        if (wanted && visibility?.visibilityState === "visible" && (sentinel === null || sentinel.released)) {
          void request();
        }
      };

      await request();
      visibility?.addEventListener("visibilitychange", onVisible);

      return () => {
        if (!wanted) return;
        wanted = false;
        visibility?.removeEventListener("visibilitychange", onVisible);
        void sentinel?.release().catch(noop);
      };
    },
  };
}

function defaultWakeLock(): WakeLockLike | null {
  return typeof navigator !== "undefined" && "wakeLock" in navigator ? navigator.wakeLock : null;
}
