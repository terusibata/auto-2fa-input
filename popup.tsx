import { useEffect, useState } from "react"
import type { TOTPAccount } from "~types"
import { getAccounts, saveAccount, updateAccount, deleteAccount } from "~lib/storage"
import AccountItem from "~components/AccountItem"
import AccountForm from "~components/AccountForm"
import "~style.css"

function IndexPopup() {
  const [accounts, setAccounts] = useState<TOTPAccount[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingAccount, setEditingAccount] = useState<TOTPAccount | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    setLoading(true)
    const loadedAccounts = await getAccounts()
    setAccounts(loadedAccounts)
    setLoading(false)
  }

  const handleSave = async (name: string, secret: string) => {
    if (editingAccount) {
      await updateAccount(editingAccount.id, { name, secret })
    } else {
      await saveAccount({ name, secret })
    }
    await loadAccounts()
    setShowForm(false)
    setEditingAccount(null)
  }

  const handleEdit = (account: TOTPAccount) => {
    setEditingAccount(account)
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm("このアカウントを削除しますか？")) {
      await deleteAccount(id)
      await loadAccounts()
    }
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingAccount(null)
  }

  return (
    <div className="w-[400px] min-h-[500px] bg-gray-50 p-4">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">2FA Authenticator</h1>
        <p className="text-sm text-gray-600">
          2段階認証コードを管理・自動入力
        </p>
      </div>

      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium mb-4"
        >
          + 新しいアカウントを追加
        </button>
      )}

      {showForm && (
        <div className="mb-4">
          <AccountForm
            account={editingAccount}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-8 text-gray-500">
          読み込み中...
        </div>
      ) : accounts.length === 0 && !showForm ? (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">
            アカウントが登録されていません
          </p>
          <p className="text-sm text-gray-400">
            上のボタンから追加してください
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => (
            <AccountItem
              key={account.id}
              account={account}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default IndexPopup
