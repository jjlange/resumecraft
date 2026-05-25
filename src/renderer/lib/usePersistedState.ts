import { useState, useEffect, useRef } from 'react'
import { store } from './store'

export function usePersistedState<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue)
  const loaded = useRef(false)

  // Load on mount
  useEffect(() => {
    store.get<T>(key).then(saved => {
      if (saved !== null && saved !== undefined) setValue(saved)
      loaded.current = true
    })
  }, [key])

  // Save on change (skip initial load)
  useEffect(() => {
    if (!loaded.current) return
    store.set(key, value)
  }, [key, value])

  return [value, setValue] as const
}
