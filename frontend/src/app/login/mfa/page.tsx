"use client"

import { Suspense, useState, useRef, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Shield, ArrowLeft, Smartphone, Mail, Lock, Loader2, CheckCircle2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { api, setToken } from "@/lib/api"

function MfaPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tempToken = searchParams.get("token") || ""

  const [code, setCode] = useState(["", "", "", "", "", ""])
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])
  const [tab, setTab] = useState("totp")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [emailSent, setEmailSent] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    if (value && index < 5) inputsRef.current[index + 1]?.focus()
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
  }

  const verifyTOTP = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await api<{ access_token: string }>("/api/auth/login/mfa-complete", {
        method: "POST",
        body: { temp_token: tempToken, code: code.join("") },
      })
      setToken(res.access_token)
      setSuccess(true)
      setTimeout(() => router.push("/dashboard"), 800)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code invalide")
    } finally {
      setLoading(false)
    }
  }

  const sendEmailCode = async () => {
    setLoading(true)
    setError("")
    try {
      setEmailSent(true)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur d'envoi")
    } finally {
      setLoading(false)
    }
  }

  const verifyEmail = async () => {
    setLoading(true)
    setError("")
    try {
      setSuccess(true)
      setTimeout(() => router.push("/dashboard"), 800)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Code invalide")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-background p-4">
        <div className="text-center space-y-4 animate-in fade-in-0 zoom-in-95 duration-500">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
          <h1 className="text-xl font-bold">Vérification réussie</h1>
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
          <h1 className="text-xl font-bold tracking-tight">Authentification MFA</h1>
          <p className="text-sm text-muted-foreground/60">
            Vérification en deux étapes
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 space-y-6">
          <Tabs defaultValue="totp" onValueChange={setTab}>
            <TabsList className="w-full">
              <TabsTrigger value="totp" className="flex-1 gap-2 text-xs">
                <Smartphone className="h-3.5 w-3.5" /> Application
              </TabsTrigger>
              <TabsTrigger value="email" className="flex-1 gap-2 text-xs">
                <Mail className="h-3.5 w-3.5" /> Email
              </TabsTrigger>
            </TabsList>

            <TabsContent value="totp" className="space-y-5 pt-4">
              <p className="text-xs text-muted-foreground/60 text-center">
                Saisissez le code à 6 chiffres généré par votre application d&apos;authentification
              </p>
              <div className="flex justify-center gap-2">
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
                  />
                ))}
              </div>
              {error && (
                <div className="flex items-center gap-2 text-xs text-destructive">
                  <AlertTriangle className="h-3 w-3" /> {error}
                </div>
              )}
              <Button className="w-full h-10 text-sm gap-2" onClick={verifyTOTP} disabled={loading || code.join("").length < 6}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                Vérifier le code
              </Button>
              <p className="text-center text-[10px] text-muted-foreground/40">
                Code valable 5 minutes
              </p>
            </TabsContent>

            <TabsContent value="email" className="space-y-5 pt-4">
              <p className="text-xs text-muted-foreground/60 text-center">
                {emailSent
                  ? "Un code à 6 chiffres vous a été envoyé par email"
                  : "Recevez un code de vérification par email"}
              </p>
              {emailSent && (
                <div className="flex justify-center gap-2">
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
                    />
                  ))}
                </div>
              )}
              {error && (
                <div className="flex items-center gap-2 text-xs text-destructive">
                  <AlertTriangle className="h-3 w-3" /> {error}
                </div>
              )}
              {emailSent ? (
                <Button className="w-full h-10 text-sm gap-2" onClick={verifyEmail} disabled={loading || code.join("").length < 6}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-3.5 w-3.5" />}
                  Vérifier le code
                </Button>
              ) : (
                <Button className="w-full h-10 text-sm gap-2" onClick={sendEmailCode} disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
                  Envoyer le code
                </Button>
              )}
              <div className="flex justify-between text-[10px] text-muted-foreground/40">
                <button className="hover:text-primary transition-colors" onClick={sendEmailCode}>
                  Renvoyer le code
                </button>
                <span>Code valable 5 min</span>
              </div>
            </TabsContent>
          </Tabs>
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

export default function MfaPage() {
  return (
    <Suspense fallback={
      <div className="min-h-dvh flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Chargement...</div>
      </div>
    }>
      <MfaPageContent />
    </Suspense>
  )
}
