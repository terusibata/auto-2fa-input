import { useEffect, useState } from "react"
import type { AuthKey } from "../types"
import { generateTOTP, getRemainingTime } from "../utils/otp"

interface AuthKeyItemProps {
  authKey: AuthKey
  onEdit: (authKey: AuthKey) => void
  onDelete: (id: string) => void
}

export const AuthKeyItem = ({ authKey, onEdit, onDelete }: AuthKeyItemProps) => {
  const [code, setCode] = useState("")
  const [remainingTime, setRemainingTime] = useState(30)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const updateCode = () => {
      const newCode = generateTOTP(authKey.secret)
      setCode(newCode)
      setRemainingTime(getRemainingTime())
    }

    updateCode()
    const interval = setInterval(updateCode, 1000)

    return () => clearInterval(interval)
  }, [authKey.secret])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const progressPercentage = (remainingTime / 30) * 100

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-3 border border-gray-200">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-800">{authKey.name}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(authKey)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium">
            編集
          </button>
          <button
            onClick={() => onDelete(authKey.id)}
            className="text-red-600 hover:text-red-800 text-sm font-medium">
            削除
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1">
          <div
            className="text-3xl font-mono font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
            onClick={handleCopy}
            title="クリックしてコピー">
            {code}
          </div>
          <div className="mt-2 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                remainingTime <= 5 ? "bg-red-500" : "bg-blue-500"
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
        <div className="text-right">
          <div className={`text-2xl font-bold ${remainingTime <= 5 ? "text-red-500" : "text-gray-700"}`}>
            {remainingTime}
          </div>
          <div className="text-xs text-gray-500">秒</div>
        </div>
      </div>

      {copied && (
        <div className="mt-2 text-sm text-green-600 font-medium">
          コピーしました!
        </div>
      )}
    </div>
  )
}
