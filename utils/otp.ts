import * as OTPAuth from "otpauth"

export const generateTOTP = (secret: string): string => {
  try {
    const totp = new OTPAuth.TOTP({
      issuer: "2FA Extension",
      label: "User",
      algorithm: "SHA1",
      digits: 6,
      period: 30,
      secret: secret
    })
    return totp.generate()
  } catch (error) {
    console.error("Error generating TOTP:", error)
    return "000000"
  }
}

export const getRemainingTime = (): number => {
  const now = Math.floor(Date.now() / 1000)
  return 30 - (now % 30)
}
