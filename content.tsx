import type { PlasmoCSConfig } from "plasmo"
import { Storage } from "@plasmohq/storage"
import type { AuthKey } from "./types"
import { generateTOTP } from "./utils/otp"

export const config: PlasmoCSConfig = {
  matches: ["<all_urls>"],
  all_frames: true
}

const storage = new Storage()

// 2FA入力フィールドを検出する関数
const detect2FAFields = (): HTMLInputElement[] => {
  const inputs = Array.from(document.querySelectorAll("input"))

  return inputs.filter((input) => {
    // type="text" または type="tel" または type="number" で、6桁程度の入力を期待するフィールド
    const type = input.type.toLowerCase()
    const acceptedTypes = ["text", "tel", "number", ""]

    if (!acceptedTypes.includes(type)) {
      return false
    }

    // maxlength が 6 前後のもの
    const maxLength = input.maxLength
    if (maxLength >= 4 && maxLength <= 8) {
      return true
    }

    // pattern属性に数字のみを示すパターンがあるか
    const pattern = input.pattern
    if (pattern && /\d/.test(pattern)) {
      return true
    }

    // name, id, placeholder, aria-label などに2FA関連のキーワードがあるか
    const attributes = [
      input.name,
      input.id,
      input.placeholder,
      input.getAttribute("aria-label"),
      input.className
    ].join(" ").toLowerCase()

    const keywords = [
      "code",
      "token",
      "otp",
      "2fa",
      "mfa",
      "verification",
      "authenticate",
      "verify",
      "security",
      "認証",
      "コード",
      "確認"
    ]

    return keywords.some((keyword) => attributes.includes(keyword))
  })
}

// コードを自動入力する関数
const autoFillCode = async (input: HTMLInputElement) => {
  try {
    // ストレージから認証キーを取得
    const keys = await storage.get<AuthKey[]>("auth-keys")

    if (!keys || keys.length === 0) {
      console.log("No auth keys found")
      return
    }

    // 現在のURLから適切なキーを選択（今は最初のキーを使用）
    const authKey = keys[0]
    const code = generateTOTP(authKey.secret)

    // 入力フィールドに値を設定
    input.value = code

    // 各種イベントをトリガー（フレームワークが値の変更を検出できるように）
    input.dispatchEvent(new Event("input", { bubbles: true }))
    input.dispatchEvent(new Event("change", { bubbles: true }))

    // フォーカスを外す
    input.blur()

    console.log("Auto-filled 2FA code:", code)
  } catch (error) {
    console.error("Error auto-filling code:", error)
  }
}

// UIオーバーレイを表示する関数
const showAutoFillButton = (input: HTMLInputElement) => {
  // 既存のボタンがあれば削除
  const existingButton = document.getElementById("plasmo-2fa-autofill-btn")
  if (existingButton) {
    existingButton.remove()
  }

  // ボタンを作成
  const button = document.createElement("button")
  button.id = "plasmo-2fa-autofill-btn"
  button.textContent = "2FA自動入力"
  button.style.cssText = `
    position: fixed;
    z-index: 10000;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transition: all 0.2s;
  `

  // 入力フィールドの位置にボタンを配置
  const rect = input.getBoundingClientRect()
  button.style.top = `${rect.bottom + window.scrollY + 5}px`
  button.style.left = `${rect.left + window.scrollX}px`

  // ホバー効果
  button.onmouseenter = () => {
    button.style.background = "#1d4ed8"
    button.style.transform = "scale(1.05)"
  }
  button.onmouseleave = () => {
    button.style.background = "#2563eb"
    button.style.transform = "scale(1)"
  }

  // クリックイベント
  button.onclick = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    await autoFillCode(input)
    button.remove()
  }

  document.body.appendChild(button)

  // 5秒後に自動的に削除
  setTimeout(() => {
    if (button.parentNode) {
      button.remove()
    }
  }, 5000)
}

// ページ読み込み時に2FAフィールドを監視
const initAutoFill = () => {
  // 2FAフィールドを検出
  const fields = detect2FAFields()

  fields.forEach((field) => {
    // フォーカス時にボタンを表示
    field.addEventListener("focus", () => {
      showAutoFillButton(field)
    })

    // Ctrl+Shift+V で自動入力
    field.addEventListener("keydown", async (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === "V") {
        e.preventDefault()
        await autoFillCode(field)
      }
    })
  })

  console.log(`Found ${fields.length} potential 2FA fields`)
}

// ページ読み込み完了時に初期化
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAutoFill)
} else {
  initAutoFill()
}

// 動的に追加されるフィールドにも対応
const observer = new MutationObserver(() => {
  initAutoFill()
})

observer.observe(document.body, {
  childList: true,
  subtree: true
})
