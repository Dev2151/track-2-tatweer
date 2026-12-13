// React binding for the core store. The screens use this hook and nothing else
// from the app logic, so a new front end can replace every file in this folder
// and keep the core.

import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createApp, type AppStore } from "../core/app.ts";
import { shifts } from "../core/data.ts";
import { formatDate, formatLongDate } from "../core/format.ts";
import {
  appliedIdsFor,
  completedShiftsFor,
  inboxFor,
  passportNumber,
  pendingForWorker,
  shiftById,
  supervisors,
  verifiedForWorker,
} from "../core/selectors.ts";
import type { Shift, State } from "../core/types.ts";

const StoreContext = createContext<AppStore | null>(null);

export function AppProvider({
  children,
  store,
}: {
  children: ReactNode;
  store?: AppStore;
}) {
  const ref = useRef<AppStore | null>(store ?? null);
  if (!ref.current) ref.current = createApp();
  const theStore = ref.current;
  return <StoreContext.Provider value={theStore}>{children}</StoreContext.Provider>;
}

export function useApp() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useApp must be used inside AppProvider");
  const state: State = useSyncExternalStore(store.subscribe, store.getState, store.getState);

  return useMemo(
    () => ({
      state,
      shifts,
      verified: verifiedForWorker(state),
      pending: pendingForWorker(state),
      inbox: inboxFor(state),
      completedShifts: completedShiftsFor(state) as Shift[],
      appliedIds: appliedIdsFor(state),
      supervisors: supervisors(),
      actingSupervisor: state.actingSupervisor,
      passportNumber: passportNumber(state.worker.name, state.worker.area),
      shiftById,
      formatDate,
      formatLongDate,
      apply: store.apply,
      submitProof: store.submitProof,
      confirmProof: store.confirmProof,
      declineProof: store.declineProof,
      setActingSupervisor: store.setActingSupervisor,
      reset: store.reset,
    }),
    [state, store],
  );
}
