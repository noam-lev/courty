// The three discovery cards (SPEC §7.1). Card names come from frontend/i18n through the `card.*` keys.
import type { Card } from "@courty/core";
import type { Meal } from "@courty/ui-tokens";
import { resources } from "@courty/i18n";

const title = (key: "easy" | "fast" | "elaborate") => ({
  he: resources.he.translation.card[key],
  en: resources.en.translation.card[key],
});

/** Easy, fast, elaborate, each limited to the meal that fits the hour. */
export function homeCards(meal: Meal): Card[] {
  const requireTags = [meal];
  return [
    { id: "easy", title: title("easy"), query: { effort: ["quick"], requireTags } },
    { id: "fast", title: title("fast"), query: { maxTotalMin: 30, requireTags } },
    { id: "elaborate", title: title("elaborate"), query: { effort: ["elaborate"], requireTags } },
  ];
}
