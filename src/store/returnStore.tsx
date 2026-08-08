import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { ReturnField, ReturnStatus } from "../types";
import { returns as seedReturns } from "../data/returns";
import { recompute } from "../lib/recompute";

/* ============================================================
   Shared, persistent return state.
   Field-level work (verify / approve / edit) and the return's
   lifecycle stage live here — NOT in component state — so every role
   sees the same thing, and it survives logging out and back in.
   This is what makes the client → preparer → reviewer → filed flow
   actually interconnected.
   ============================================================ */

export interface ReturnState {
  fields: ReturnField[];
  status: ReturnStatus;
  filedOn?: string;
}
type Store = Record<string, ReturnState>;

// bump the version suffix if the seed shape changes, to invalidate old state
const KEY = "ggcpa_returnstate_v1";

function buildInitial(): Store {
  const base: Store = {};
  for (const r of seedReturns) {
    base[r.id] = {
      fields: r.fields ? recompute(r.fields.map((f) => ({ ...f }))) : [],
      status: r.status,
    };
  }
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved) {
      const s = JSON.parse(saved) as Store;
      for (const k in s) base[k] = s[k];
    }
  } catch {
    /* ignore malformed storage */
  }
  return base;
}

interface Ctx {
  getState: (id: string) => ReturnState;
  liveStatus: (id: string) => ReturnStatus;
  patchField: (id: string, fieldId: string, patch: Partial<ReturnField>) => void;
  setStatus: (id: string, status: ReturnStatus) => void;
  fileReturn: (id: string) => void;
}

const ReturnStoreContext = createContext<Ctx>(null!);
export function useReturnStore() {
  return useContext(ReturnStoreContext);
}

export function ReturnStoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(buildInitial);

  const commit = useCallback((updater: (prev: Store) => Store) => {
    setStore((prev) => {
      const next = updater(prev);
      try {
        sessionStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore quota errors */
      }
      return next;
    });
  }, []);

  const getState = useCallback(
    (id: string): ReturnState => store[id] ?? { fields: [], status: "in_prep" },
    [store]
  );
  const liveStatus = useCallback((id: string): ReturnStatus => store[id]?.status ?? "in_prep", [store]);

  const patchField = useCallback(
    (id: string, fieldId: string, patch: Partial<ReturnField>) => {
      commit((prev) => {
        const cur = prev[id];
        if (!cur) return prev;
        const fields = recompute(cur.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)));
        return { ...prev, [id]: { ...cur, fields } };
      });
    },
    [commit]
  );

  const setStatus = useCallback(
    (id: string, status: ReturnStatus) => {
      commit((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], status } } : prev));
    },
    [commit]
  );

  const fileReturn = useCallback(
    (id: string) => {
      commit((prev) =>
        prev[id] ? { ...prev, [id]: { ...prev[id], status: "filed", filedOn: new Date().toISOString() } } : prev
      );
    },
    [commit]
  );

  return (
    <ReturnStoreContext.Provider value={{ getState, liveStatus, patchField, setStatus, fileReturn }}>
      {children}
    </ReturnStoreContext.Provider>
  );
}
