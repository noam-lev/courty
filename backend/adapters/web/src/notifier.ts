import type { Notifier } from "@courty/core";

/**
 * `Notifier` for v1: does nothing. Timers are shown inside the app while it is open. Real notifications
 * (Notification API, native local notifications) are v2. See SPEC section 5.
 */
export function createNoopNotifier(): Notifier {
  return {
    async scheduleTimerEnd() {},
    async cancel() {},
  };
}
