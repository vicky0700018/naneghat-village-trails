import { useSyncExternalStore } from "react";
import { buildSeed } from "./seed";
import type { DB, Lang, Session } from "./types";

/** A value kept in localStorage; the server and the first client render use `initial()`. */
function localStore<T>(key: string, initial: () => T, merge?: (saved: Partial<T>, base: T) => T) {
  let cache: T | undefined;
  let base: T | undefined;
  const subs = new Set<() => void>();
  const getBase = () => (base ??= initial());
  const read = (): T => {
    if (cache !== undefined) return cache;
    let value = getBase();
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<T>;
        value = merge ? merge(saved, value) : (saved as T);
      }
    } catch {
      /* unreadable storage: fall back to the starting data */
    }
    cache = value;
    return value;
  };
  const write = (next: T): boolean => {
    cache = next;
    let ok = true;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      ok = false;
    }
    subs.forEach((f) => f());
    return ok;
  };
  const subscribe = (f: () => void) => {
    subs.add(f);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined;
        f();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      subs.delete(f);
      window.removeEventListener("storage", onStorage);
    };
  };
  const reset = () => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    cache = getBase();
    subs.forEach((f) => f());
  };
  return { read, write, subscribe, getBase, reset, use: () => useSyncExternalStore(subscribe, read, getBase) };
}

const dbStore = localStore<DB>("ng_db_v1", buildSeed, (saved, base) => ({
  ...base,
  ...saved,
  settings: { ...base.settings, ...saved.settings, sections: { ...base.settings.sections, ...saved.settings?.sections } },
}));
const langStore = localStore<Lang>("ng_lang", () => "en");
const sessionStore = localStore<Session | null>("ng_session", () => null);

export const useDb = dbStore.use;
export const getDb = dbStore.read;
export const resetDb = dbStore.reset;

/** Returns false when the browser refused to save (storage full). */
export function mutate(fn: (db: DB) => DB): boolean {
  return dbStore.write(fn(dbStore.read()));
}

type ArrayKeys = { [K in keyof DB]: DB[K] extends { id: string }[] ? K : never }[keyof DB];
export type Coll = ArrayKeys;
export type Item<K extends Coll> = DB[K][number];

export function upsert<K extends Coll>(coll: K, item: Item<K>): boolean {
  return mutate((db) => {
    const list = db[coll] as Item<K>[];
    const exists = list.some((x) => x.id === item.id);
    const next = exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
    return { ...db, [coll]: next };
  });
}
export function patch<K extends Coll>(coll: K, id: string, change: Partial<Item<K>>): boolean {
  return mutate((db) => ({
    ...db,
    [coll]: (db[coll] as Item<K>[]).map((x) => (x.id === id ? { ...x, ...change } : x)),
  }));
}
export function remove<K extends Coll>(coll: K, id: string): boolean {
  return mutate((db) => ({ ...db, [coll]: (db[coll] as Item<K>[]).filter((x) => x.id !== id) }));
}

export const useLangValue = langStore.use;
export const setLang = (l: Lang) => langStore.write(l);
export const useSession = sessionStore.use;
export const setSession = (s: Session | null) => sessionStore.write(s);

const noop = () => () => {};
/** False on the server and during hydration, true afterwards. */
export const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
