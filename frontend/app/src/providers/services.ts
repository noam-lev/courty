// Composition root: the only place that picks adapters. Screens receive Ports
// through React context and never touch localStorage, wake lock or Notification.
import { createContext, useContext } from "react";
import { createWebStorage, createWebScreenAwake, createNoopNotifier } from "@courty/adapters-web";
import { createInMemoryRecipeRepository, type RecipeRepository, type Storage, type ScreenAwake, type Notifier } from "@courty/core";
import { recipes, ingredients, equipment, type Equipment } from "@courty/content";

export interface Services {
  repo: RecipeRepository;
  storage: Storage;
  screenAwake: ScreenAwake;
  notifier: Notifier;
  /** Display names of kitchen equipment, for the "what to put on the counter" card. */
  equipment: Equipment[];
}

export function createServices(): Services {
  return {
    repo: createInMemoryRecipeRepository(recipes, ingredients),
    storage: createWebStorage(),
    screenAwake: createWebScreenAwake(),
    notifier: createNoopNotifier(),
    equipment,
  };
}

export const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const value = useContext(ServicesContext);
  if (!value) throw new Error("ServicesContext is missing");
  return value;
}
