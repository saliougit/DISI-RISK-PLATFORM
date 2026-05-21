"use client"

import { Building2, Swords, Shield, RefreshCw, TrendingUp, TrendingDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"

const piliers = [
  { icon: Building2, titre: "Pilier 1 — Organisation", desc: "Rôles, responsabilités, PSSI", statut: "En cours", progress: 45, actions: ["Nommer RSSI suppléant", "Mettre à jour la PSSI", "Créer comité SSI"] },
  { icon: Swords, titre: "Pilier 2 — Gestion des risques", desc: "EBIOS RM, registre, PTR", statut: "En cours", progress: 60, actions: ["Finaliser ateliers EBIOS", "Mettre à jour registre", "Définir seuils d'acceptation"] },
  { icon: Shield, titre: "Pilier 3 — Protection", desc: "Mesures techniques, ISO 27001", statut: "Planifié", progress: 20, actions: ["Déployer MFA", "Auditer pare-feu", "Segmenter réseau"] },
  { icon: RefreshCw, titre: "Pilier 4 — Résilience", desc: "CMMI, incidents, amélioration", statut: "Planifié", progress: 15, actions: ["Formaliser procédure", "Tester récupération", "Cycle CMMI"] },
]

const indicateurs = [
  { nom: "Taux de couverture risques critiques", type: "KPI", valeur: "75%", seuil: "90%", statut: "warning" },
  { nom: "Délai moyen traitement risques", type: "KPI", valeur: "45j", seuil: "30j", statut: "critical" },
  { nom: "Actions en retard", type: "KRI", valeur: "3", seuil: "0", statut: "critical" },
  { nom: "Taux d'incidents résolus", type: "KPI", valeur: "68%", seuil: "80%", statut: "warning" },
  { nom: "Score CMMI global", type: "KPI", valeur: "2.4", seuil: "3.5", statut: "warning" },
  { nom: "Risques résiduels acceptables", type: "KPI", valeur: "85%", seuil: "90%", statut: "success" },
]

export default function GouvernancePage() {
  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Gouvernance" }
      ]} />
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Gouvernance SI</h2>
        <p className="text-sm text-muted-foreground/60">4 piliers stratégiques pour la cyber-résilience</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {piliers.map((p, i) => (
          <div key={i} className="rounded-xl border bg-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <p.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{p.titre}</p>
                  <p className="text-xs text-muted-foreground/60">{p.desc}</p>
                </div>
              </div>
              <Badge variant={p.statut === "En cours" ? "default" : "outline"} className="text-[10px]">{p.statut}</Badge>
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground/60">Avancement</span>
                <span className="font-mono">{p.progress}%</span>
              </div>
              <Progress value={p.progress} className="h-1.5" />
            </div>
            <div className="space-y-1.5">
              {p.actions.map((a, j) => (
                <div key={j} className="flex items-center gap-2 text-xs text-muted-foreground/70">
                  <div className="h-1 w-1 rounded-full bg-primary shrink-0" />
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold">Indicateurs KPI / KRI</h3>
          <Button variant="ghost" size="sm" className="text-xs gap-1">Configurer les seuils</Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {indicateurs.map((ind, i) => (
            <div key={i} className={cn(
              "rounded-lg border p-4",
              ind.statut === "critical" && "border-destructive/20",
              ind.statut === "warning" && "border-primary/20"
            )}>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={ind.type === "KPI" ? "default" : "secondary"} className="text-[10px]">{ind.type}</Badge>
                <span className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full",
                  ind.statut === "critical" ? "bg-destructive/10 text-destructive" :
                  ind.statut === "warning" ? "bg-primary/10 text-primary" :
                  "bg-green-500/10 text-green-600"
                )}>
                  {ind.statut === "critical" ? "Critique" : ind.statut === "warning" ? "Attention" : "OK"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground/70 mb-1">{ind.nom}</p>
              <div className="flex items-end gap-2">
                <span className="text-xl font-bold">{ind.valeur}</span>
                <span className="text-[10px] text-muted-foreground/60 pb-0.5">Seuil: {ind.seuil}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
