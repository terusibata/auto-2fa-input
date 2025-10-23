import { Storage } from "@plasmohq/storage"
import type { TOTPAccount } from "~types"

const storage = new Storage()
const ACCOUNTS_KEY = "totp_accounts"

export async function getAccounts(): Promise<TOTPAccount[]> {
  const accounts = await storage.get<TOTPAccount[]>(ACCOUNTS_KEY)
  return accounts || []
}

export async function saveAccount(account: Omit<TOTPAccount, "id" | "createdAt">): Promise<TOTPAccount> {
  const accounts = await getAccounts()
  const newAccount: TOTPAccount = {
    ...account,
    id: crypto.randomUUID(),
    createdAt: Date.now()
  }
  accounts.push(newAccount)
  await storage.set(ACCOUNTS_KEY, accounts)
  return newAccount
}

export async function updateAccount(id: string, updates: Partial<Omit<TOTPAccount, "id" | "createdAt">>): Promise<void> {
  const accounts = await getAccounts()
  const index = accounts.findIndex(acc => acc.id === id)
  if (index !== -1) {
    accounts[index] = { ...accounts[index], ...updates }
    await storage.set(ACCOUNTS_KEY, accounts)
  }
}

export async function deleteAccount(id: string): Promise<void> {
  const accounts = await getAccounts()
  const filtered = accounts.filter(acc => acc.id !== id)
  await storage.set(ACCOUNTS_KEY, filtered)
}
