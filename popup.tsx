import { useEffect, useState } from "react"
import { AuthKeyItem } from "./components/AuthKeyItem"
import { AuthKeyForm } from "./components/AuthKeyForm"
import type { AuthKey } from "./types"
import {
  deleteAuthKey,
  getAuthKeys,
  saveAuthKey,
  updateAuthKey
} from "./utils/storage"
import "./style.css"

function IndexPopup() {
  const [authKeys, setAuthKeys] = useState<AuthKey[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingKey, setEditingKey] = useState<AuthKey | null>(null)

  useEffect(() => {
    loadAuthKeys()
  }, [])

  const loadAuthKeys = async () => {
    const keys = await getAuthKeys()
    setAuthKeys(keys)
  }

  const handleSave = async (name: string, secret: string, id?: string) => {
    if (id) {
      // Update existing key
      await updateAuthKey(id, { name, secret })
    } else {
      // Add new key
      const newKey: AuthKey = {
        id: Date.now().toString(),
        name,
        secret,
        createdAt: Date.now()
      }
      await saveAuthKey(newKey)
    }
    await loadAuthKeys()
    setShowForm(false)
    setEditingKey(null)
  }

  const handleEdit = (authKey: AuthKey) => {
    setEditingKey(authKey)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("本当にこの認証キーを削除しますか?")) {
      await deleteAuthKey(id)
      await loadAuthKeys()
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingKey(null)
  }

  return (
    <div className="w-[400px] max-h-[600px] overflow-y-auto bg-gray-100">
      <div className="bg-blue-600 text-white p-4 sticky top-0 z-10 shadow-md">
        <h1 className="text-xl font-bold">2FA 自動入力</h1>
        <p className="text-sm text-blue-100">
          認証コードを管理して自動入力
        </p>
      </div>

      <div className="p-4">
        {showForm && (
          <AuthKeyForm
            authKey={editingKey}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 font-medium mb-4 transition-colors">
            + 新しい認証キーを追加
          </button>
        )}

        {authKeys.length === 0 && !showForm && (
          <div className="text-center py-8 text-gray-500">
            <p className="mb-2">認証キーが登録されていません</p>
            <p className="text-sm">上のボタンから追加してください</p>
          </div>
        )}

        {authKeys.map((authKey) => (
          <AuthKeyItem
            key={authKey.id}
            authKey={authKey}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  )
}

export default IndexPopup
