import { useState } from "react"
import type { TOTPAccount } from "~types"
import { validateSecret } from "~lib/totp"

interface AccountFormProps {
  account?: TOTPAccount
  onSave: (name: string, secret: string) => void
  onCancel: () => void
}

export default function AccountForm({ account, onSave, onCancel }: AccountFormProps) {
  const [name, setName] = useState(account?.name || "")
  const [secret, setSecret] = useState(account?.secret || "")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      setError("アカウント名を入力してください")
      return
    }

    if (!secret.trim()) {
      setError("シークレットキーを入力してください")
      return
    }

    if (!validateSecret(secret)) {
      setError("無効なシークレットキーです")
      return
    }

    onSave(name, secret)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {account ? "アカウントを編集" : "新しいアカウントを追加"}
      </h3>

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            アカウント名
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例: Google, GitHub"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="secret" className="block text-sm font-medium text-gray-700 mb-1">
            シークレットキー
          </label>
          <input
            type="text"
            id="secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value.replace(/\s/g, ""))}
            placeholder="例: JBSWY3DPEHPK3PXP"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
          <p className="text-xs text-gray-500 mt-1">
            Base32形式のシークレットキーを入力してください
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
          >
            {account ? "更新" : "追加"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors font-medium"
          >
            キャンセル
          </button>
        </div>
      </form>
    </div>
  )
}
