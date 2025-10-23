import { useEffect, useState } from "react"
import type { TOTPAccount } from "~types"
import { generateToken } from "~lib/totp"

interface AccountItemProps {
  account: TOTPAccount
  onEdit: (account: TOTPAccount) => void
  onDelete: (id: string) => void
}

export default function AccountItem({ account, onEdit, onDelete }: AccountItemProps) {
  const [token, setToken] = useState("------")
  const [remaining, setRemaining] = useState(30)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const updateToken = () => {
      const { token: newToken, remainingSeconds } = generateToken(account.secret)
      setToken(newToken)
      setRemaining(remainingSeconds)
    }

    updateToken()
    const interval = setInterval(updateToken, 1000)

    return () => clearInterval(interval)
  }, [account.secret])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(token)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const progressPercentage = (remaining / 30) * 100

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800">{account.name}</h3>
          <p className="text-xs text-gray-500 mt-1">
            Secret: {account.secret.substring(0, 8)}...
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(account)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            編集
          </button>
          <button
            onClick={() => onDelete(account.id)}
            className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            削除
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleCopy}
          className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-mono text-3xl font-bold py-3 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
        >
          {token.substring(0, 3)} {token.substring(3, 6)}
        </button>
        <div className="flex flex-col items-center">
          <div className="relative w-12 h-12">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                className="text-gray-200"
              />
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - progressPercentage / 100)}`}
                className="text-blue-500 transition-all duration-1000"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-semibold text-gray-700">{remaining}</span>
            </div>
          </div>
        </div>
      </div>

      {copied && (
        <div className="mt-2 text-center text-sm text-green-600 font-medium">
          コピーしました！
        </div>
      )}
    </div>
  )
}
