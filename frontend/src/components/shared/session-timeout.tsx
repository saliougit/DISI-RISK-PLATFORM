"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle } from "lucide-react"
import { decodeToken } from "@/lib/auth"

function getTokenExpiry(): number | null {
  if (typeof window === "undefined") return null
  const token = localStorage.getItem("token")
  if (!token) return null
  const payload = decodeToken(token)
  if (!payload) return null
  return payload.exp * 1000
}

export function SessionTimeout() {
  const router = useRouter()
  const [showWarning, setShowWarning] = useState(false)

  useEffect(() => {
    const check = () => {
      const exp = getTokenExpiry()
      if (!exp) return
      const remaining = exp - Date.now()
      if (remaining < 5 * 60 * 1000 && remaining > 0) {
        setShowWarning(true)
      }
    }

    check()
    const interval = setInterval(check, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const exp = getTokenExpiry()
    if (!exp) return
    const remaining = exp - Date.now()
    if (remaining <= 0) {
      localStorage.removeItem("token")
      router.push("/login")
    }
  }, [showWarning, router])

  if (!showWarning) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs text-orange-600 backdrop-blur-sm animate-in slide-in-from-bottom-2 duration-300">
      <AlertTriangle className="h-3.5 w-3.5" />
      <span>Session expirera dans moins de 5 minutes</span>
      <button
        className="ml-2 underline hover:no-underline"
        onClick={() => {
          localStorage.removeItem("token")
          router.push("/login")
        }}
      >
        Se déconnecter
      </button>
    </div>
  )
}
