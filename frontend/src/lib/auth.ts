export type UserRole = "admin" | "rssi" | "consultant"

interface TokenPayload {
  sub: string
  role: UserRole
  exp: number
  [key: string]: unknown
}

export function decodeToken(token: string): TokenPayload | null {
  try {
    const payload = token.split(".")[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

export function getUserRole(): UserRole | null {
  if (typeof window === "undefined") return null
  const token = localStorage.getItem("token")
  if (!token) return null
  const payload = decodeToken(token)
  return payload?.role || null
}

export function isConsultant(): boolean {
  return getUserRole() === "consultant"
}

export function canWrite(): boolean {
  const role = getUserRole()
  return role === "admin" || role === "rssi"
}

export function clearToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
  }
}
