import { useSyncExternalStore } from 'react'

export function createStore(initial) {
  let state = initial
  const listeners = new Set()
  return {
    get: () => state,
    set(partial) {
      const next = typeof partial === 'function' ? partial(state) : partial
      state = { ...state, ...next }
      listeners.forEach((l) => l())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export const appStore = createStore({
  planetIndex: 2,
  missionIndex: 0,
  galaxyId: null,
  soundOn: false,
  loaded: false,
  activeSection: 'explore',
  loadTasks: { fonts: false, scene: false },
  webglError: false,
})

export function useAppStore(selector) {
  return useSyncExternalStore(appStore.subscribe, () => selector(appStore.get()))
}

export function completeLoadTask(name) {
  const tasks = appStore.get().loadTasks
  if (tasks[name]) return
  appStore.set({ loadTasks: { ...tasks, [name]: true } })
}
