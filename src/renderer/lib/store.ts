import localforage from 'localforage'

localforage.config({ name: 'ResumeCraft' })

export const store = {
  get: <T>(key: string) => localforage.getItem<T>(key),
  set: <T>(key: string, value: T) => localforage.setItem(key, value),
  delete: (key: string) => localforage.removeItem(key),
}
