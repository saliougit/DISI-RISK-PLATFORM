"use client"

import { useState, useRef } from "react"
import { Shield, ArrowLeft, Smartphone, Mail, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function MfaPage() {
  const [code, setCode] = useState(["", "", "", "", "", ""])
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return
    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backward" && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus()
    }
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
          <Tabs defaultValue="totp">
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
              <Button className="w-full h-10 text-sm gap-2">
                <Lock className="h-3.5 w-3.5" /> Vérifier le code
              </Button>
              <p className="text-center text-[10px] text-muted-foreground/40">
                Code valable 5 minutes
              </p>
            </TabsContent>

            <TabsContent value="email" className="space-y-5 pt-4">
              <p className="text-xs text-muted-foreground/60 text-center">
                Un code à 6 chiffres vous a été envoyé à l&apos;adresse email associée à votre compte.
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
              <Button className="w-full h-10 text-sm gap-2">
                <Lock className="h-3.5 w-3.5" /> Vérifier le code
              </Button>
              <div className="flex justify-between text-[10px] text-muted-foreground/40">
                <button className="hover:text-primary transition-colors">Renvoyer le code</button>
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
