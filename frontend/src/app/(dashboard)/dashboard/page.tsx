"use client"

import { useState } from "react"
import { AlertTriangle, Bug, TrendingUp, Plus, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertsList, type AlertItem } from "@/components/shared/alerts-list"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"

const risquesRecents = [
  { nom: "Exfiltration de données étudiants", niveau: "Critique", source: "Cybercriminel externe", score: 12 },
  { nom: "Phishing ciblé vers le personnel DISI", niveau: "Critique", source: "Cybercriminel externe", score: 12 },
  { nom: "Attaque DDoS sur services en ligne", niveau: "Élevé", source: "Hacktiviste", score: 9 },
  { nom: "Intrusion via BYOD non maîtrisé", niveau: "Élevé", source: "Utilisateur négligent", score: 12 },
  { nom: "Absence procédure gestion incidents", niveau: "Élevé", source: "Facteur organisationnel", score: 12 },
]

const initialAlerts: AlertItem[] = [
  { 
    id: "critical-1",
    variant: "critical", 
    title: "Risques critiques détectés",
    message: "2 risques critiques non traités — action immédiate requise",
    action: { label: "Voir", onClick: () => {} }
  },
  { 
    id: "warning-1",
    variant: "warning", 
    title: "Actions en retard",
    message: "3 actions en retard dans le plan de traitement",
    action: { label: "Voir", onClick: () => {} }
  },
]

export default function DashboardPage() {
  const [alerts, setAlerts] = useState<AlertItem[]>(initialAlerts)

  const handleDismissAlert = (id: string) => {
    setAlerts(alerts.filter(a => a.id !== id))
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
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Nouveau risque
          </Button>
          <Button size="sm" className="gap-1.5 text-xs bg-primary text-primary-foreground">
            Signaler un incident
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-5 flex items-center gap-4 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(38_92%_50%/0.15)]">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 ring-1 ring-primary/20">
            <AlertTriangle className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Risques identifiés</p>
            <p className="text-xl font-bold">12</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(38_92%_50%/0.15)]">
          <p className="text-xs text-muted-foreground/60 mb-2">Score CMMI</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-primary">2.4</span>
            <span className="text-xs text-muted-foreground/60">/5</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: "48%" }} />
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 flex items-center gap-4 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(0_84%_60%/0.15)]">
          <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 ring-1 ring-destructive/20">
            <Bug className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Incidents ouverts</p>
            <p className="text-xl font-bold text-destructive">3</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-[0_0_24px_-8px_hsl(142_71%_45%/0.15)]">
          <p className="text-xs text-muted-foreground/60 mb-2">Avancement PTR</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold tracking-tight text-green-500">42%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden">
            <div className="h-full rounded-full bg-green-500 transition-all" style={{ width: "42%" }} />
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
              {[
                { label: "Ransomware", value: 4, color: "bg-destructive" },
                { label: "Phishing", value: 3, color: "bg-primary" },
                { label: "DDoS", value: 2, color: "bg-blue-500" },
                { label: "BYOD", value: 2, color: "bg-purple-500" },
                { label: "Interne", value: 1, color: "bg-green-500" },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{item.label}</span>
                    <span className="text-muted-foreground/60">{item.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all", item.color)} style={{ width: `${(item.value / 4) * 100}%` }} />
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
              <span className="text-4xl font-bold tracking-tight text-primary">2.4</span>
              <span className="text-xs text-muted-foreground/60 pb-1">/ 5</span>
            </div>
            <div className="h-2 rounded-full bg-muted mt-3 overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: "48%" }} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h3 className="text-sm font-semibold">Derniers risques</h3>
            <p className="text-xs text-muted-foreground/60">Les 5 risques les plus récents</p>
          </div>
          <Button variant="ghost" size="sm" className="text-xs gap-1">Voir tout <ArrowRight className="h-3 w-3" /></Button>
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
