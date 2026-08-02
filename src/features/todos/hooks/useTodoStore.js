import { useSyncExternalStore } from "react";
import { getState, subscribe } from "../store/todoStore";

export function useTodoStore() {
  return useSyncExternalStore(subscribe, getState, getState);
}
