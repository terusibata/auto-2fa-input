import { Storage } from "@plasmohq/storage"
import type { AuthKey } from "../types"

const storage = new Storage()
const STORAGE_KEY = "auth-keys"

export const getAuthKeys = async (): Promise<AuthKey[]> => {
  const keys = await storage.get<AuthKey[]>(STORAGE_KEY)
  return keys || []
}

export const saveAuthKey = async (authKey: AuthKey): Promise<void> => {
  const keys = await getAuthKeys()
  keys.push(authKey)
  await storage.set(STORAGE_KEY, keys)
}

export const updateAuthKey = async (
  id: string,
  updatedKey: Partial<AuthKey>
): Promise<void> => {
  const keys = await getAuthKeys()
  const index = keys.findIndex((key) => key.id === id)
  if (index !== -1) {
    keys[index] = { ...keys[index], ...updatedKey }
    await storage.set(STORAGE_KEY, keys)
  }
}

export const deleteAuthKey = async (id: string): Promise<void> => {
  const keys = await getAuthKeys()
  const filteredKeys = keys.filter((key) => key.id !== id)
  await storage.set(STORAGE_KEY, filteredKeys)
}
