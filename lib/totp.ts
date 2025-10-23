import { authenticator } from "otplib"
import type { TOTPToken } from "~types"

export function generateToken(secret: string): TOTPToken {
  try {
    const token = authenticator.generate(secret)
    const remainingSeconds = authenticator.timeRemaining()
    return { token, remainingSeconds }
  } catch (error) {
    console.error("Failed to generate TOTP token:", error)
    return { token: "ERROR", remainingSeconds: 0 }
  }
}

export function validateSecret(secret: string): boolean {
  try {
    authenticator.generate(secret)
    return true
  } catch {
    return false
  }
}
