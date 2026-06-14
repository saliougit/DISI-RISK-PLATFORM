"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Bug, Info, Plus, ArrowRight, Loader2, FileText, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertsList, type AlertItem } from "@/components/shared/alerts-list"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"
import Link from "next/link"

interface DashboardStats {
  risques_identifies: number
  score_cmmi: number
  incidents_ouverts: number
  avancement_ptr: number
  repartition_par_type: { label: string; value: number; color: string }[]
}

interface KpiAlerte {
  id: number
  type: "critique" | "attention" | "info"
  niveau: string
  message: string
  lu: boolean
  created_at: string
}

interface RisqueRecent {
  nom: string
  niveau: string
  source: string
  score: number
}

const alerteStyle: Record<string, { bg: string; border: string; text: string; icon: typeof AlertTriangle }> = {
  critique: {
    bg: "bg-destructive/10",
    border: "border-destructive/20",
    text: "text-destructive",
    icon: AlertTriangle,
  },
  attention: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    text: "text-orange-600",
    icon: AlertCircle,
  },
  info: {
    bg: "bg-primary/10",
    border: "border-primary/20",
    text: "text-primary",
    icon: Info,
  },
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [alertes, setAlertes] = useState<KpiAlerte[]>([])
  const [risquesRecents, setRisquesRecents] = useState<RisqueRecent[]>([])
  const [alerts, setAlerts] = useState<AlertItem[]>([])

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError(null)
        const [statsData, alertesData, risquesData] = await Promise.all([
          api<DashboardStats>("/api/dashboard/stats"),
          api<KpiAlerte[]>("/api/kpi/alertes"),
          api<RisqueRecent[]>("/api/dashboard/risques-recents"),
        ])
        setStats(statsData)
        setAlertes(alertesData)
        setRisquesRecents(risquesData)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur de chargement")
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleDismissAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id))
  }

  const handleGenerateRapport = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
    const res = await fetch("/api/rapport/generate", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "rapport_ssi.html"
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <p className="text-sm text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Réessayer</Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-sm text-muted-foreground/60">Synthèse opérationnelle de la sécurité SI</p>
        </div>
        <div className="flex gap-2">
          <Link href="/risques">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Nouveau risque
            </Button>
          </Link>
          <Link href="/incidents">
            <Button size="sm" className="gap-1.5 text-xs bg-primary text-primary-foreground">
              Signaler un incident
            </Button>
          </Link>
        </div>
      </div>

      {alertes.length > 0 && (
        <div className="space-y-2">
          {alertes.map((alerte) => {
            const style = alerteStyle[alerte.type] || alerteStyle.info
            const Icon = style.icon
            return (
              <div
                key={alerte.id}
                className={cn("flex items-center gap-3 rounded-xl border px-4 py-3", style.bg, style.border, style.text)}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <p className="text-sm font-medium">{alerte.message}</p>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href="/incidents">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <AlertTriangle className="h-3.5 w-3.5" /> Signaler un incident
          </Button>
        </Link>
        <Link href="/risques">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Ajouter un risque
          </Button>
        </Link>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={handleGenerateRapport}>
          <FileText className="h-3.5 w-3.5" /> Générer le rapport
        </Button>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 flex items-center gap-4 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(38_92%_50%/0.15)]">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 ring-1 ring-primary/20">
            <AlertTriangle className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Risques identifiés</p>
            <p className="text-xl font-bold">{stats?.risques_identifies ?? 0}</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(38_92%_50%/0.15)]">
          <p className="text-xs text-muted-foreground/60 mb-2">Score CMMI</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-primary">{stats?.score_cmmi?.toFixed(1) ?? "0.0"}</span>
            <span className="text-xs text-muted-foreground/60">/5</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((stats?.score_cmmi ?? 0) / 5) * 100}%` }} />
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 flex items-center gap-4 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(0_84%_60%/0.15)]">
          <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 ring-1 ring-destructive/20">
            <Bug className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Incidents ouverts</p>
            <p className="text-xl font-bold text-destructive">{stats?.incidents_ouverts ?? 0}</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(142_71%_45%/0.15)]">
          <p className="text-xs text-muted-foreground/60 mb-2">Avancement PTR</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-green-500">{stats?.avancement_ptr ?? 0}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: `${stats?.avancement_ptr ?? 0}%` }} />
          </div>
        </div>
      </div>

      <AlertsList alerts={alerts} onDismiss={handleDismissAlert} />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-xl border bg-card p-6">
          <h3 className="text-sm font-semibold mb-4">Matrice des risques</h3>
          <div className="space-y-1">
            {[4, 3, 2, 1].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <span className="w-20 text-[10px] text-muted-foreground/60 text-right">
                  {v === 4 ? "Très probable" : v === 3 ? "Probable" : v === 2 ? "Peu probable" : "Improbable"}
                </span>
                <div className="flex-1 grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((i) => {
                    const score = v * i
                    const cellClass = score >= 12 ? "bg-destructive/20 text-destructive" : score >= 8 ? "bg-primary/20 text-primary" : score >= 4 ? "bg-yellow-500/10 text-yellow-600" : "bg-muted text-muted-foreground/40"
                    return (
                      <div key={i} className={cn("h-8 rounded flex items-center justify-center text-xs font-mono font-bold", cellClass)}>
                        {score}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-1">
              <span className="w-20 text-[10px] text-muted-foreground/60 text-right">Impact →</span>
              <div className="flex-1 grid grid-cols-4 gap-1">
                {["1", "2", "3", "4"].map((l) => (
                  <div key={l} className="text-[10px] text-muted-foreground/40 text-center">{l}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-4 text-[10px] text-muted-foreground/60">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-destructive/20" /> Critique</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-primary/20" /> Élevé</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-yellow-500/10" /> Moyen</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-muted" /> Faible</span>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border bg-card p-6">
            <h3 className="text-sm font-semibold mb-4">Répartition par type</h3>
            <div className="space-y-3">
              {(stats?.repartition_par_type ?? []).map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.label}</span>
                    <span className="text-muted-foreground/60">{item.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all", item.color || "bg-primary")} style={{ width: `${Math.min((item.value / Math.max(...(stats?.repartition_par_type ?? []).map(t => t.value), 1)) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Score CMMI</h3>
              <span className="text-[10px] text-muted-foreground/60">Objectif: 3.5</span>
            </div>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold tracking-tight text-primary">{stats?.score_cmmi?.toFixed(1) ?? "0.0"}</span>
              <span className="text-xs text-muted-foreground/60 pb-1">/ 5</span>
            </div>
            <div className="h-2 rounded-full bg-muted mt-3 overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((stats?.score_cmmi ?? 0) / 5) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-sm font-semibold">Risques récents</h3>
            <p className="text-xs text-muted-foreground/60">Les 5 risques les plus récents</p>
          </div>
          <Link href="/risques">
            <Button variant="ghost" size="sm" className="text-xs gap-1">Voir tout <ArrowRight className="h-3 w-3" /></Button>
          </Link>
        </div>
        <div className="divide-y">
          {risquesRecents.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors">
              <div>
                <p className="text-sm font-medium">{r.nom}</p>
                <p className="text-xs text-muted-foreground/60">{r.source}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-muted-foreground/40">S:{r.score}</span>
                <Badge variant={r.niveau === "Critique" ? "critical" : "high"} className="text-[10px] px-2 py-0">
                  {r.niveau}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
