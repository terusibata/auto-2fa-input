import { useState, useEffect } from "react"
import type { AuthKey } from "../types"

interface AuthKeyFormProps {
  authKey?: AuthKey | null
  onSave: (name: string, secret: string, id?: string) => void
  onCancel: () => void
}

export const AuthKeyForm = ({ authKey, onSave, onCancel }: AuthKeyFormProps) => {
  const [name, setName] = useState("")
  const [secret, setSecret] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (authKey) {
      setName(authKey.name)
      setSecret(authKey.secret)
    }
  }, [authKey])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!name.trim()) {
      setError("名前を入力してください")
      return
    }

    if (!secret.trim()) {
      setError("シークレットキーを入力してください")
      return
    }

    // Remove spaces and convert to uppercase
    const cleanSecret = secret.replace(/\s/g, "").toUpperCase()

    // Basic validation for base32 format
    if (!/^[A-Z2-7]+=*$/.test(cleanSecret)) {
      setError("シークレットキーの形式が正しくありません")
      return
    }

    onSave(name, cleanSecret, authKey?.id)
    setName("")
    setSecret("")
  }

  return (
    <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-300">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">
        {authKey ? "認証キーを編集" : "新しい認証キーを追加"}
      </h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            名前
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="例: Google Account"
          />
        </div>
        <div className="mb-3">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            シークレットキー
          </label>
          <input
            type="text"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
            placeholder="例: JBSWY3DPEHPK3PXP"
          />
          <p className="text-xs text-gray-500 mt-1">
            2段階認証アプリで表示されるシークレットキーを入力してください
          </p>
        </div>
        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">
            {error}
          </div>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 font-medium transition-colors">
            {authKey ? "更新" : "追加"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 font-medium transition-colors">
            キャンセル
          </button>
        </div>
      </form>
    </div>
  )
}
