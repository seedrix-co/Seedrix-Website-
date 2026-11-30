import { useSyncExternalStore } from "react";
import { INTENTS, type IntentId } from "@/data/site";

/** What the visitor told us they want (hero chips). Pre-fills the contact form. */
const KEY = "seedrix-intent";
const listeners = new Set<() => void>();

export function setIntent(id: IntentId) {
  sessionStorage.setItem(KEY, id);
  const match = INTENTS.find((i) => i.id === id);
  if (match) sessionStorage.setItem("seedrix-service", match.service);
  listeners.forEach((l) => l());
}

export function setService(service: string) {
  const match = INTENTS.find((i) => i.service === service);
  sessionStorage.setItem("seedrix-service", service);
  if (match) sessionStorage.setItem(KEY, match.id);
  listeners.forEach((l) => l());
}

function read() {
  return (sessionStorage.getItem("seedrix-service") ?? INTENTS.find((i) => i.id === sessionStorage.getItem(KEY))?.service) || "";
}

export function useIntentService() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => ""
  );
}
