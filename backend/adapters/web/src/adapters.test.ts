import { describe, expect, it } from "vitest";
import { startTimer } from "@courty/core";
import {
  createNoopNotifier, createWebScreenAwake, createWebStorage,
  type KeyValueBacking, type VisibilitySource, type WakeLockLike, type WakeLockSentinelLike,
} from "./index";

function fakeBacking(): KeyValueBacking & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

describe("createWebStorage", () => {
  it("sets, gets and removes with a prefix", async () => {
    const backing = fakeBacking();
    const s = createWebStorage(backing);
    await s.set("favorites", "[1]");
    expect(backing.data.get("courty:favorites")).toBe("[1]");
    expect(await s.get("favorites")).toBe("[1]");
    await s.remove("favorites");
    expect(await s.get("favorites")).toBeNull();
    expect(backing.data.size).toBe(0);
  });

  it("returns null for a missing key", async () => {
    expect(await createWebStorage(fakeBacking()).get("nope")).toBeNull();
  });

  it("falls back to memory when there is no localStorage", async () => {
    const s = createWebStorage(null);
    await s.set("a", "1");
    expect(await s.get("a")).toBe("1");
    await s.remove("a");
    expect(await s.get("a")).toBeNull();
  });

  it("falls back to memory when writing throws (quota, private mode)", async () => {
    const broken: KeyValueBacking = {
      getItem: () => null,
      setItem: () => { throw new Error("QuotaExceededError"); },
      removeItem: () => {},
    };
    const s = createWebStorage(broken);
    await s.set("a", "1");
    expect(await s.get("a")).toBe("1");
  });
});

function fakeWakeLock() {
  const sentinels: (WakeLockSentinelLike & { releaseCalls: number })[] = [];
  const wakeLock: WakeLockLike = {
    async request() {
      const sentinel = {
        released: false,
        releaseCalls: 0,
        async release() { sentinel.releaseCalls++; sentinel.released = true; },
      };
      sentinels.push(sentinel);
      return sentinel;
    },
  };
  return { wakeLock, sentinels };
}

function fakeVisibility() {
  let listener: (() => void) | null = null;
  const source: VisibilitySource & { visibilityState: string } = {
    visibilityState: "visible",
    addEventListener: (_t, l) => { listener = l; },
    removeEventListener: () => { listener = null; },
  };
  return { source, fire: () => listener?.(), hasListener: () => listener !== null };
}

describe("createWebScreenAwake", () => {
  it("requests the lock and releases it", async () => {
    const { wakeLock, sentinels } = fakeWakeLock();
    const { source, hasListener } = fakeVisibility();
    const release = await createWebScreenAwake(wakeLock, source).acquire();
    expect(sentinels).toHaveLength(1);
    expect(hasListener()).toBe(true);
    release();
    release(); // releasing twice is safe
    expect(sentinels[0]!.releaseCalls).toBe(1);
    expect(hasListener()).toBe(false);
  });

  it("asks again when the tab becomes visible after the browser dropped the lock", async () => {
    const { wakeLock, sentinels } = fakeWakeLock();
    const { source, fire } = fakeVisibility();
    await createWebScreenAwake(wakeLock, source).acquire();
    sentinels[0]!.released = true; // the browser released it when the tab was hidden
    fire();
    await Promise.resolve();
    await Promise.resolve();
    expect(sentinels).toHaveLength(2);
  });

  it("does not ask again after release", async () => {
    const { wakeLock, sentinels } = fakeWakeLock();
    const { source, fire } = fakeVisibility();
    const release = await createWebScreenAwake(wakeLock, source).acquire();
    release();
    fire();
    expect(sentinels).toHaveLength(1);
  });

  it("works without the API", async () => {
    const release = await createWebScreenAwake(null, null).acquire();
    expect(() => release()).not.toThrow();
  });

  it("works when the browser refuses the request", async () => {
    const refusing: WakeLockLike = { request: async () => { throw new Error("NotAllowedError"); } };
    const release = await createWebScreenAwake(refusing, null).acquire();
    expect(() => release()).not.toThrow();
  });
});

describe("createNoopNotifier", () => {
  it("accepts calls and does nothing", async () => {
    const n = createNoopNotifier();
    await expect(n.scheduleTimerEnd(startTimer("t", "r", 1, 60, 0))).resolves.toBeUndefined();
    await expect(n.cancel("t")).resolves.toBeUndefined();
  });
});
