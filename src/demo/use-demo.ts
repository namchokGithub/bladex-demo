import { useSyncExternalStore } from 'react'
import { getSnapshot, subscribe } from './service'

export function useDemo() {
  return useSyncExternalStore(subscribe, getSnapshot)
}
