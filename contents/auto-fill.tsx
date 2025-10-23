import type { PlasmoCSConfig } from "plasmo"
import { useEffect, useState } from "react"
import { getAccounts } from "~lib/storage"
import { generateToken } from "~lib/totp"
import type { TOTPAccount } from "~types"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: true
}

const AUTO_FILL_BUTTON_ID = "totp-auto-fill-button"

function findTOTPInputs(): HTMLInputElement[] {
  const inputs = document.querySelectorAll<HTMLInputElement>(
    'input[type="text"], input[type="number"], input[type="tel"], input[inputmode="numeric"]'
  )

  const totpInputs: HTMLInputElement[] = []

  inputs.forEach((input) => {
    const id = input.id?.toLowerCase() || ""
    const name = input.name?.toLowerCase() || ""
    const placeholder = input.placeholder?.toLowerCase() || ""
    const ariaLabel = input.getAttribute("aria-label")?.toLowerCase() || ""
    const autocomplete = input.autocomplete?.toLowerCase() || ""

    const keywords = [
      "code",
      "token",
      "otp",
      "2fa",
      "mfa",
      "verify",
      "verification",
      "authenticat",
      "security",
      "6",
      "digit"
    ]

    const textContent =
      `${id} ${name} ${placeholder} ${ariaLabel} ${autocomplete}`.toLowerCase()

    if (keywords.some((keyword) => textContent.includes(keyword))) {
      // Check if it looks like a code input
      if (
        input.maxLength === 6 ||
        input.pattern?.includes("6") ||
        placeholder.match(/\d{6}/) ||
        input.inputMode === "numeric"
      ) {
        totpInputs.push(input)
      }
    }
  })

  return totpInputs
}

function AutoFillButton() {
  const [accounts, setAccounts] = useState<TOTPAccount[]>([])
  const [showMenu, setShowMenu] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const [targetInput, setTargetInput] = useState<HTMLInputElement | null>(null)

  useEffect(() => {
    loadAccounts()

    const interval = setInterval(() => {
      checkForInputs()
    }, 2000)

    checkForInputs()

    return () => clearInterval(interval)
  }, [])

  const loadAccounts = async () => {
    const loadedAccounts = await getAccounts()
    setAccounts(loadedAccounts)
  }

  const checkForInputs = () => {
    const inputs = findTOTPInputs()

    inputs.forEach((input) => {
      if (!input.dataset.totpButtonAdded) {
        input.dataset.totpButtonAdded = "true"
        addButtonToInput(input)
      }
    })
  }

  const addButtonToInput = (input: HTMLInputElement) => {
    const existingButton = input.parentElement?.querySelector(`#${AUTO_FILL_BUTTON_ID}`)
    if (existingButton) return

    const button = document.createElement("button")
    button.id = AUTO_FILL_BUTTON_ID
    button.textContent = "🔑"
    button.style.cssText = `
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      z-index: 10000;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      cursor: pointer;
      font-size: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    `

    button.addEventListener("click", (e) => {
      e.preventDefault()
      e.stopPropagation()
      setTargetInput(input)
      const rect = button.getBoundingClientRect()
      setPosition({
        top: rect.bottom + window.scrollY + 5,
        left: rect.left + window.scrollX
      })
      setShowMenu(true)
    })

    if (input.parentElement) {
      const parentStyle = window.getComputedStyle(input.parentElement)
      if (parentStyle.position === "static") {
        input.parentElement.style.position = "relative"
      }
      input.parentElement.appendChild(button)
    }
  }

  const fillCode = (account: TOTPAccount) => {
    if (!targetInput) return

    const { token } = generateToken(account.secret)
    targetInput.value = token
    targetInput.dispatchEvent(new Event("input", { bubbles: true }))
    targetInput.dispatchEvent(new Event("change", { bubbles: true }))
    setShowMenu(false)
  }

  if (!showMenu || accounts.length === 0) return null

  return (
    <div
      style={{
        position: "absolute",
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 10001,
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: "8px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        minWidth: "200px",
        maxWidth: "300px"
      }}
    >
      <div style={{ padding: "8px", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ fontSize: "14px", fontWeight: "600", color: "#374151" }}>
          アカウントを選択
        </div>
      </div>
      {accounts.map((account) => (
        <button
          key={account.id}
          onClick={() => fillCode(account)}
          style={{
            width: "100%",
            padding: "12px",
            textAlign: "left",
            border: "none",
            background: "white",
            cursor: "pointer",
            fontSize: "14px",
            color: "#374151",
            borderBottom: "1px solid #f3f4f6"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f3f4f6"
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white"
          }}
        >
          <div style={{ fontWeight: "600" }}>{account.name}</div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
            {generateToken(account.secret).token}
          </div>
        </button>
      ))}
      <button
        onClick={() => setShowMenu(false)}
        style={{
          width: "100%",
          padding: "8px",
          textAlign: "center",
          border: "none",
          background: "white",
          cursor: "pointer",
          fontSize: "12px",
          color: "#6b7280",
          borderRadius: "0 0 8px 8px"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#f3f4f6"
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "white"
        }}
      >
        キャンセル
      </button>
    </div>
  )
}

export default AutoFillButton
