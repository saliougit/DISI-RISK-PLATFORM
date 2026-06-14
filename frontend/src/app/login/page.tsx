"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Lock, ArrowRight, Loader2, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, setToken } from "@/lib/api"

function CyberAttack() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_center,hsl(210_75%_55%/0.08),transparent_70%)]">
      <svg className="w-full h-full opacity-50" viewBox="0 0 800 900" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="glitch">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" result="noise">
              <animate attributeName="baseFrequency" values="0.9;0.5;0.8;0.3;0.9" dur="3s" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {Array.from({ length: 20 }).map((_, col) => {
          const x = 20 + col * 40
          const chars = "010101101001011010010110"
          const offset = (col * 7) % chars.length
          return (
            <text key={`fall-${col}`} x={x} y={-20} fill={col % 3 === 0 ? "hsl(210 75% 55%)" : col % 3 === 1 ? "hsl(210 75% 55% / 0.6)" : "hsl(210 75% 55% / 0.3)"}
              fontSize="11" fontFamily="monospace" className="animate-[matrixFall_8s_linear_infinite]"
              style={{ animationDelay: `${col * 0.3}s`, opacity: 0.3 + (col % 3) * 0.2 }}>
              {chars.slice(offset, offset + 15)}
            </text>
          )
        })}

        {Array.from({ length: 15 }).map((_, col) => {
          const x = 30 + col * 50
          return (
            <text key={`hexfall-${col}`} x={x} y={-10}
              fill="hsl(210 75% 55% / 0.25)" fontSize="10" fontFamily="monospace"
              className="animate-[matrixFall_12s_linear_infinite]"
              style={{ animationDelay: `${2 + col * 0.4}s` }}>
              {(col % 2 === 0 ? "A1 B2 C3 D4 E5" : "F0 9E 7D 6C 5B").split(" ").join(" ")}
            </text>
          )
        })}

        <g filter="url(#glitch)" className="animate-[fadeIn_2s_ease-in-out_infinite_alternate]">
          <text x="60" y="180" fill="hsl(210 75% 55% / 0.5)" fontSize="10" fontFamily="monospace" className="animate-[glitchText_4s_ease-in-out_infinite]"
            style={{ animationDelay: "0s" }}>
            &gt; SYSTEM SCAN INITIATED
          </text>
          <text x="60" y="200" fill="hsl(210 75% 55% / 0.4)" fontSize="10" fontFamily="monospace" className="animate-[glitchText_4s_ease-in-out_infinite]"
            style={{ animationDelay: "0.5s" }}>
            &gt; ACCESSING CORE DATABASE...
          </text>
          <text x="60" y="220" fill="hsl(0 84% 60% / 0.5)" fontSize="10" fontFamily="monospace" className="animate-[glitchText_4s_ease-in-out_infinite]"
            style={{ animationDelay: "1s" }}>
            &gt; WARNING: UNUSUAL ACTIVITY DETECTED
          </text>
          <text x="60" y="240" fill="hsl(210 75% 55% / 0.35)" fontSize="10" fontFamily="monospace" className="animate-[glitchText_4s_ease-in-out_infinite]"
            style={{ animationDelay: "1.5s" }}>
            &gt; BYPASSING FIREWALL...
          </text>
          <text x="60" y="260" fill="hsl(210 75% 55% / 0.3)" fontSize="10" fontFamily="monospace" className="animate-[glitchText_4s_ease-in-out_infinite]"
            style={{ animationDelay: "2s" }}>
            &gt; ACCESS GRANTED
          </text>
        </g>

        <g className="animate-[ping_2s_ease-in-out_infinite]" style={{ transformOrigin: "400px 100px" }}>
          <rect x="300" y="85" width="200" height="30" rx="2" stroke="hsl(0 84% 60% / 0.6)" strokeWidth="1" fill="hsl(0 84% 60% / 0.05)" />
          <text x="400" y="105" textAnchor="middle" fill="hsl(0 84% 60%)" fontSize="11" fontFamily="monospace" fontWeight="bold">⚠ SECURITY BREACH ⚠</text>
        </g>

        <path d="M0 880 L800 880" stroke="hsl(210 75% 55% / 0.4)" strokeWidth="1" 
          className="animate-[scanline_2s_linear_infinite]" />

        <g className="animate-[pulse_1.5s_ease-in-out_infinite]">
          {[0, 60, 120, 180, 240, 300].map((angle, i) => {
            const rad = (angle * Math.PI) / 180
            const x = 400 + Math.cos(rad) * 180
            const y = 480 + Math.sin(rad) * 180
            return (
              <line key={`al-${i}`} x1="400" y1="480" x2={x} y2={y}
                stroke={`hsl(${i % 2 === 0 ? "0 84% 60%" : "210 75% 55%"})`}
                strokeWidth="0.8" className="animate-[fadeIn_1.5s_ease-in-out_infinite]"
                style={{ animationDelay: `${i * 0.15}s`, opacity: 0.3 }}
              />
            )
          })}
        </g>

        {Array.from({ length: 6 }).map((_, i) => {
          const y = 150 + i * 120
          return (
            <line key={`hl-${i}`} x1="0" y1={y} x2="800" y2={y}
              stroke={`hsl(${i % 2 === 0 ? "210 75% 55%" : "0 84% 60%"} / 0.08)`}
              strokeWidth="0.5"
              className="animate-[pulse_2s_ease-in-out_infinite]"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          )
        })}

        <g className="animate-[pulse_3s_ease-in-out_infinite]">
          <rect x="30" y="620" width="300" height="1" fill="hsl(210 75% 55% / 0.3)" />
          <rect x="30" y="640" width="250" height="1" fill="hsl(210 75% 55% / 0.2)" />
          <rect x="30" y="660" width="350" height="1" fill="hsl(210 75% 55% / 0.15)" />
          <rect x="30" y="680" width="200" height="1" fill="hsl(210 75% 55% / 0.1)" />
        </g>

        {Array.from({ length: 8 }).map((_, i) => (
          <text key={`blink-${i}`} x={50 + i * 95} y={780}
            fill="hsl(210 75% 55% / 0.2)" fontSize="8" fontFamily="monospace"
            className="animate-[pulse_1s_ease-in-out_infinite]"
            style={{ animationDelay: `${i * 0.1}s` }}>
            {`0x${(0x1000 + i * 0x100).toString(16).toUpperCase()}`}
          </text>
        ))}

        {Array.from({ length: 3 }).map((_, i) => (
          <text key={`scan-${i}`} x={650} y={200 + i * 30}
            fill={`hsl(${i === 1 ? "0 84% 60%" : "210 75% 55%"} / 0.4)`}
            fontSize="8" fontFamily="monospace"
            className="animate-[pulse_2s_ease-in-out_infinite]"
            style={{ animationDelay: `${i * 0.3}s` }}>
            {i === 0 ? "SCAN: 47%" : i === 1 ? "THREAT: HIGH" : "NODES: 12/18"}
          </text>
        ))}
      </svg>

      <div className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)"
        }}
      />
    </div>
  )
}

export default function LoginPage() {
  const [show, setShow] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleLogin = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await api("/api/auth/login", {
        method: "POST",
        body: { email, password },
      }) as Record<string, unknown>
      if (res.mfa_required) {
        router.push(`/login/mfa?token=${res.temp_token}`)
      } else if (res.mfa_setup_required) {
        router.push(`/login/mfa-setup?token=${res.temp_token}`)
      } else {
        setToken(res.access_token as string)
        router.push("/dashboard")
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur de connexion")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex relative bg-background">
      <div className="hidden lg:flex w-[55%] flex-col relative bg-gradient-to-br from-primary/[0.06] to-primary/[0.01] border-r border-primary/10 overflow-hidden">
        <CyberAttack />
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="rounded-xl bg-white p-3 shadow-lg">
            <img src="/images/logo_DISI_UCAD.png" alt="DISI UCAD" className="h-16 w-auto max-w-[320px] object-contain" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-background via-background/80 to-transparent pt-32 pb-8 px-12">
          <div className="text-center space-y-3">
            <h1 className="text-lg font-bold tracking-tight">Plateforme de Gestion des Risques Cyber</h1>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="text-[10px] px-3 py-1.5 rounded-full border border-primary/30 text-primary bg-primary/5">EBIOS RM</span>
              <span className="text-[10px] px-3 py-1.5 rounded-full border border-accent/30 text-accent bg-accent/5">CMMI</span>
              <span className="text-[10px] px-3 py-1.5 rounded-full border border-primary/30 text-primary bg-primary/5">ISO 27001</span>
            </div>
            <p className="text-[10px] text-muted-foreground/40">&copy; 2026 DISI / UCAD</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden flex items-center justify-center">
            <div className="rounded-xl bg-white p-2 shadow-md">
              <img src="/images/logo_DISI_UCAD.png" alt="DISI UCAD" className="h-10 w-auto max-w-[200px] object-contain" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
              <Lock className="h-3 w-3" />
              <span>Accès restreint</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Connexion</h2>
            <p className="text-sm text-muted-foreground/60">Personnel autorisé de la DISI</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 p-3 rounded-lg border border-destructive/20">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
            </div>
          )}
          <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleLogin() }}>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium">Email professionnel</Label>
              <Input id="email" type="email" placeholder="prenom.nom@disi.ucad.sn" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 bg-background" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-medium">Mot de passe</Label>
                <button type="button" className="text-[10px] text-muted-foreground/50 hover:text-primary transition-colors">Mot de passe oublié ?</button>
              </div>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 bg-background pr-11" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full h-11 text-sm gap-2" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ArrowRight className="h-3.5 w-3.5" /> Se connecter</>}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
