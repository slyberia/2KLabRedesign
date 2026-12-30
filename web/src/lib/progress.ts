import { useCallback, useEffect, useRef, useState } from "react";
import { useAccount } from "../shell/account";
import { api } from "./api";

/** Progress keys the server accepts (lib/accounts.js). */
export interface ProgressValues {
  rep: number | null;
  lifetime: number | null;
  crew: number | null;
  spec9: boolean;
  seasons: number;
  /** "section.task" -> done */
  starter: Record<string, boolean>;
}
type Key = keyof ProgressValues;
type Entry = { v: unknown; at: number };
type Store = Partial<Record<Key, Entry>>;

const LS = "nba2klab.progress";
const DEFAULTS: ProgressValues = { rep: null, lifetime: null, crew: null, spec9: false, seasons: 0, starter: {} };
const SAVE_DELAY = 400;
const RETRY_DELAY = 5000;

/**
 * The browser copy of progress, tagged with the account it belongs to (null = signed out).
 * The tag is what keeps one person's progress out of another account on a shared device:
 * a copy owned by a different account is never merged, and signing out clears it.
 */
interface LocalCopy { owner: string | null; progress: Store }

function readLocal(): LocalCopy {
  try {
    const o = JSON.parse(localStorage.getItem(LS) ?? "null");
    if (o && typeof o === "object") {
      // the static build stored the progress object itself, untagged
      return "progress" in o ? { owner: o.owner ?? null, progress: o.progress ?? {} } : { owner: null, progress: o };
    }
  } catch { /* unreadable or blocked storage */ }
  return { owner: null, progress: {} };
}
function writeLocal(c: LocalCopy) {
  try { localStorage.setItem(LS, JSON.stringify(c)); } catch { /* storage blocked */ }
}

export type SaveStatus =
  | { kind: "local" }
  | { kind: "local-signin" }
  | { kind: "syncing" }
  | { kind: "saving" }
  | { kind: "saved"; name: string }
  | { kind: "error"; message: string };

/**
 * Rewards progress. Signed out: kept in this browser. Signed in: saved to the demo account; the
 * server merges per key (newer `at` wins), so progress marked while signed out joins the account
 * on sign-in. Unsaved keys stay pending until the server confirms them, and are retried.
 */
export function useProgress() {
  const { user, available } = useAccount();
  const [store, setStore] = useState<Store>(() => {
    const local = readLocal();
    return local.owner === null ? local.progress : {};
  });
  const [status, setStatus] = useState<SaveStatus>({ kind: "local" });
  const owner = useRef<string | null>(null);
  const pending = useRef<Store>({});
  const storeRef = useRef(store);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [synced, setSynced] = useState(false);
  const syncedRef = useRef(false);
  const generation = useRef(0);
  const inFlight = useRef<number | null>(null);
  const currentUser = useRef(user);
  currentUser.current = user;

  const show = useCallback((next: Store) => {
    storeRef.current = next;
    writeLocal({ owner: owner.current, progress: next });
    setStore(next);
  }, []);

  const push = useCallback(async () => {
    const keys = Object.keys(pending.current) as Key[];
    if (!user || currentUser.current?.id !== user.id || owner.current !== user.id || !syncedRef.current || !keys.length) return;
    const epoch = generation.current;
    if (inFlight.current === epoch) return;
    inFlight.current = epoch;
    const active = () => generation.current === epoch && currentUser.current?.id === user.id;
    const body: Store = { ...pending.current };
    setStatus({ kind: "saving" });
    try {
      const d = await api<{ progress: Store }>("/api/progress", { method: "PUT", body: { progress: body } });
      if (!active()) return;
      for (const k of keys) if (pending.current[k] === body[k]) delete pending.current[k];
      show({ ...d.progress, ...pending.current });
      setStatus({ kind: "saved", name: user.name });
      clearTimeout(timer.current);
      if (Object.keys(pending.current).length) timer.current = setTimeout(push, SAVE_DELAY);
    } catch (x) {
      if (!active()) return;
      setStatus({ kind: "error", message: `Couldn’t save: ${(x as Error).message}. Retrying…` });
      clearTimeout(timer.current);
      timer.current = setTimeout(push, RETRY_DELAY);
    } finally {
      if (inFlight.current === epoch) inFlight.current = null;
    }
  }, [user, show]);

  // Every account transition invalidates older requests and retry timers. Even an interrupted first
  // sync retains this account's local changes and retries rather than keeping them anonymous.
  useEffect(() => {
    if (available === null) return;
    const epoch = ++generation.current;
    const active = () => generation.current === epoch && currentUser.current?.id === user?.id;
    clearTimeout(timer.current);
    syncedRef.current = false;
    setSynced(false);
    const local = readLocal();
    pending.current = {};
    if (!user) {
      const anonymous = owner.current || local.owner ? {} : local.progress;
      owner.current = null;
      show(anonymous);
      syncedRef.current = true;
      setSynced(true);
      setStatus(available === false ? { kind: "local" } : { kind: "local-signin" });
    } else {
      owner.current = user.id;
      show(local.owner === null || local.owner === user.id ? local.progress : {});
      const sync = async () => {
        if (!active()) return;
        setStatus({ kind: "syncing" });
        const sent = { ...storeRef.current, ...pending.current };
        try {
          const d = await api<{ progress: Store }>("/api/progress", { method: "PUT", body: { progress: sent } });
          if (!active()) return;
          for (const k of Object.keys(pending.current) as Key[]) if (pending.current[k] === sent[k]) delete pending.current[k];
          show({ ...d.progress, ...pending.current });
          syncedRef.current = true;
          setSynced(true);
          setStatus({ kind: "saved", name: user.name });
          if (Object.keys(pending.current).length) timer.current = setTimeout(push, SAVE_DELAY);
        } catch (x) {
          if (!active()) return;
          setStatus({ kind: "error", message: `Couldn’t sync: ${(x as Error).message}. Retrying…` });
          timer.current = setTimeout(sync, RETRY_DELAY);
        }
      };
      void sync();
    }
    return () => {
      generation.current++;
      clearTimeout(timer.current);
    };
  }, [user, available, push, show]);

  const get = useCallback(<K extends Key>(k: K): ProgressValues[K] => {
    const e = store[k];
    return (e ? e.v : DEFAULTS[k]) as ProgressValues[K];
  }, [store]);

  const set = useCallback(<K extends Key>(k: K, v: ProgressValues[K]) => {
    const entry: Entry = { v, at: Date.now() };
    const id = currentUser.current?.id ?? null;
    // A render can precede the effect resetting the owner. Never edit the previous user's copy.
    if (id !== owner.current) return;
    const next = { ...storeRef.current, [k]: entry };
    show(next);
    if (id) {
      pending.current[k] = entry;
      if (syncedRef.current) {
        clearTimeout(timer.current);
        timer.current = setTimeout(push, SAVE_DELAY);
      }
    }
  }, [push, show]);

  return { get, set, status, synced };
}

export type Progress = ReturnType<typeof useProgress>;
