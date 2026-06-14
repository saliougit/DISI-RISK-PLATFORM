"use client"

import { Suspense, useState, useRef, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Shield, ArrowLeft, Lock, Loader2, CheckCircle2, AlertTriangle, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, setToken } from "@/lib/api"

interface SetupResponse {
  secret: string
  uri: string
  qr_base64: string
}

interface LoginResponse {
  access_token: string
}

function MfaSetupContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tempToken = searchParams.get("token") || ""

  const [step, setStep] = useState<"loading" | "scan" | "verify" | "success">("loading")
  const [qrBase64, setQrBase64] = useState("")
  const [secret, setSecret] = useState("")
  const [code, setCode] = useState(["", "", "", "", "", ""])
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!tempToken) {
      router.push("/login")
      return
    }
    api<SetupResponse>(`/api/auth/mfa/forced-setup?temp_token=${encodeURIComponent(tempToken)}`, {
      method: "POST",
    })
      .then((res) => {
        setQrBase64(res.qr_base64)
        setSecret(res.secret)
        setStep("scan")
      })
      .catch(() => {
        router.push("/login")
      })
  }, [tempToken, router])

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return
    const next = [...code]
    next[index] = value
    setCode(next)
    if (value && index < 5) inputsRef.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (pasted.length === 6) {
      setCode(pasted.split(""))
      inputsRef.current[5]?.focus()
    }
  }

  const copySecret = () => {
    navigator.clipboard.writeText(secret)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const verify = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await api<LoginResponse>(
        `/api/auth/mfa/forced-verify?temp_token=${encodeURIComponent(tempToken)}&code=${code.join("")}`,
        { method: "POST" },
      )
      setToken(res.access_token)
      setStep("success")
      setTimeout(() => router.push("/dashboard"), 1000)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code invalide")
      setCode(["", "", "", "", "", ""])
      inputsRef.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  if (step === "loading") {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (step === "success") {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4 animate-in fade-in-0 zoom-in-95 duration-500">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
          <h1 className="text-xl font-bold">MFA activé avec succès</h1>
          <p className="text-sm text-muted-foreground">Redirection vers le tableau de bord...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-8 animate-in fade-in-0 zoom-in-95 duration-500">
        <div className="text-center space-y-2">
          <div className="inline-flex rounded-lg bg-white p-1.5 shadow-sm mb-2">
            <img src="/images/logo_DISI_UCAD.png" alt="DISI UCAD" className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Configuration MFA obligatoire</h1>
          <p className="text-xs text-muted-foreground/60">
            Votre rôle exige l&apos;authentification à deux facteurs.
            <br />Configurez votre application TOTP avant de continuer.
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 space-y-6">
          {step === "scan" && (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">1</span>
                  Scannez le QR code
                </div>
                <p className="text-xs text-muted-foreground/60 pl-7">
                  Ouvrez Google Authenticator, Authy ou une appli TOTP compatible et scannez ce code.
                </p>
                <div className="flex justify-center py-2">
                  {qrBase64 && (
                    <img
                      src={`data:image/png;base64,${qrBase64}`}
                      alt="QR Code MFA"
                      className="h-44 w-44 rounded-lg border"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground text-[10px] font-bold">2</span>
                  Ou saisissez la clé manuellement
                </div>
                <div className="flex items-center gap-2 pl-7">
                  <code className="flex-1 text-[11px] font-mono bg-muted px-3 py-2 rounded-lg break-all select-all">
                    {secret}
                  </code>
                  <Button variant="outline" size="icon" className="h-8 w-8 shrink-0" onClick={copySecret}>
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>

              <Button className="w-full h-10 text-sm gap-2" onClick={() => setStep("verify")}>
                <Shield className="h-3.5 w-3.5" />
                Continuer vers la vérification
              </Button>
            </>
          )}

          {step === "verify" && (
            <>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">3</span>
                  Saisissez le code généré
                </div>
                <p className="text-xs text-muted-foreground/60 pl-7">
                  Ouvrez votre application et entrez le code à 6 chiffres affiché.
                </p>
              </div>

              <div className="flex justify-center gap-2" onPaste={handlePaste}>
                {code.map((digit, i) => (
                  <Input
                    key={i}
                    ref={(el) => { inputsRef.current[i] = el }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className="h-12 w-10 text-center text-base font-mono"
                    autoFocus={i === 0}
                  />
                ))}
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-destructive">
                  <AlertTriangle className="h-3 w-3" /> {error}
                </div>
              )}

              <div className="space-y-2">
                <Button
                  className="w-full h-10 text-sm gap-2"
                  onClick={verify}
                  disabled={loading || code.join("").length < 6}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                  Vérifier et activer le MFA
                </Button>
                <Button
                  variant="ghost"
                  className="w-full h-8 text-xs text-muted-foreground"
                  onClick={() => { setStep("scan"); setError(""); setCode(["", "", "", "", "", ""]) }}
                >
                  Retour au QR code
                </Button>
              </div>
            </>
          )}
        </div>

        <div className="text-center">
          <a href="/login" className="inline-flex items-center gap-1 text-xs text-muted-foreground/50 hover:text-primary transition-colors">
            <ArrowLeft className="h-3 w-3" /> Retour à la connexion
          </a>
        </div>
      </div>
    </div>
  )
}

export default function MfaSetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <MfaSetupContent />
    </Suspense>
  )
}
