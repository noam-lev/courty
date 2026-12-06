import { useCallback, useEffect, useState } from "react";
import { startTimer, type ActiveTimer } from "@courty/core";
import { useServices } from "../../providers/services";
import { TIMERS_KEY, parseTimers, timerId } from "./timers";

/** Active timers, saved through the Storage Port, with a clock that ticks while any timer runs. */
export function useTimers() {
  const { storage, notifier } = useServices();
  const [timers, setTimers] = useState<ActiveTimer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    storage.get(TIMERS_KEY).then((raw) => {
      if (!alive) return;
      setTimers(parseTimers(raw));
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [storage]);

  useEffect(() => {
    if (loaded) void storage.set(TIMERS_KEY, JSON.stringify(timers));
  }, [timers, loaded, storage]);

  useEffect(() => {
    if (timers.length === 0) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [timers.length]);

  const start = useCallback(
    (recipeId: string, stepId: number, durationSec: number) => {
      const timer = startTimer(timerId(recipeId, stepId), recipeId, stepId, durationSec, Date.now());
      setNow(Date.now());
      setTimers((list) => [...list.filter((t) => t.id !== timer.id), timer]);
      void notifier.scheduleTimerEnd(timer);
    },
    [notifier],
  );

  const stop = useCallback(
    (id: string) => {
      setTimers((list) => list.filter((t) => t.id !== id));
      void notifier.cancel(id);
    },
    [notifier],
  );

  return { timers, now, start, stop };
}
