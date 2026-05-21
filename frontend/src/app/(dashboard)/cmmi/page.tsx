"use client"

import { useState, useEffect } from "react"
import { TrendingUp, Plus, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

const domaines = [
  { nom: "Gestion des risques", actuel: 2, cible: 4 },
  { nom: "Politique de sécurité", actuel: 2, cible: 4 },
  { nom: "Formation et sensibilisation", actuel: 1, cible: 3 },
  { nom: "Gestion des accès", actuel: 2, cible: 4 },
  { nom: "Gestion des incidents", actuel: 1, cible: 3 },
  { nom: "Continuité d'activité", actuel: 3, cible: 4 },
  { nom: "Conformité", actuel: 2, cible: 3 },
  { nom: "Sécurité physique", actuel: 4, cible: 5 },
]

interface Evaluation {
  date: string
  score: number
}

interface AxeAmelioration {
  domaine: string
  actuel: number
  cible: number
  ecart: number
}

interface Evolution {
  date: string
  score: number
}

export default function CmmiPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [scores, setScores] = useState<Record<string, number>>({})
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)

  const [evaluations, setEvaluations] = useState<Evaluation[]>([])
  const [axes, setAxes] = useState<AxeAmelioration[]>([])
  const [evolution, setEvolution] = useState<Evolution[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const avg = (domaines.reduce((a, d) => a + d.actuel, 0) / domaines.length).toFixed(1)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError("")
        const [evals, axesData, evolData] = await Promise.all([
          api<Evaluation[]>("/api/cmmi/evaluations"),
          api<AxeAmelioration[]>("/api/cmmi/axes-amelioration"),
          api<Evolution[]>("/api/cmmi/evolution"),
        ])
        setEvaluations(evals)
        setAxes(axesData)
        setEvolution(evolData)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur de chargement")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  async function handleSave() {
    try {
      setSaving(true)
      await api("/api/cmmi/evaluations", {
        method: "POST",
        body: {
          scores_json: JSON.stringify(scores),
          cible_json: JSON.stringify(domaines.reduce((acc, d) => ({ ...acc, [d.nom]: d.cible }), {})),
          notes,
        },
      })
      setDrawerOpen(false)
      setScores({})
      setNotes("")
      const [evals, axesData, evolData] = await Promise.all([
        api<Evaluation[]>("/api/cmmi/evaluations"),
        api<AxeAmelioration[]>("/api/cmmi/axes-amelioration"),
        api<Evolution[]>("/api/cmmi/evolution"),
      ])
      setEvaluations(evals)
      setAxes(axesData)
      setEvolution(evolData)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur lors de l'enregistrement")
    } finally {
      setSaving(false)
    }
  }

  function getPriorityLabel(ecart: number) {
    if (ecart >= 2) return { label: "Haute", color: "destructive" as const }
    if (ecart >= 1) return { label: "Moyenne", color: "high" as const }
    return { label: "Faible", color: "low" as const }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>Réessayer</Button>
      </div>
    )
  }

  const latestEval = evaluations.length > 0 ? evaluations[0] : null
  const evolutionChange = evolution.length >= 2
    ? (evolution[0].score - evolution[evolution.length - 1].score).toFixed(1)
    : null

  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "CMMI" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Maturité SSI — CMMI</h2>
          <p className="text-sm text-muted-foreground/60">8 domaines d&apos;évaluation</p>
        </div>
        <Button size="sm" className="gap-1.5 text-xs" onClick={() => setDrawerOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Nouvelle évaluation
        </Button>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Nouvelle évaluation CMMI</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {domaines.map((d) => (
              <div key={d.nom} className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">{d.nom}</span>
                  <span className="text-[10px] text-muted-foreground/60">Cible: {d.cible}</span>
                </div>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setScores({...scores, [d.nom]: n})}
                      className={cn(
                        "flex-1 h-9 rounded-md text-xs font-medium transition-all",
                        scores[d.nom] === n ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
                      )}
                    >{n}</button>
                  ))}
                </div>
              </div>
            ))}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea rows={3} placeholder="Justifications..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1" disabled={saving}>Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Enregistrer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Score global</p>
            <div className="flex items-baseline gap-0.5">
              <span className="text-xl font-bold text-primary">{latestEval ? latestEval.score.toFixed(1) : avg}</span>
              <span className="text-[10px] text-muted-foreground/60">/5</span>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">N</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Niveau actuel</p>
            <p className="text-lg font-semibold">2 — Géré</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">→</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Objectif 2026</p>
            <p className="text-lg font-semibold">3.5 / 5</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Évolution</p>
            <p className={cn("text-lg font-semibold", evolutionChange && Number(evolutionChange) >= 0 ? "text-green-500" : "text-red-500")}>
              {evolutionChange ? `${Number(evolutionChange) >= 0 ? "+" : ""}${evolutionChange}` : "—"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h3 className="text-sm font-semibold mb-6">Grille d&apos;évaluation</h3>
        <div className="space-y-5">
          {domaines.map((d) => (
            <div key={d.nom} className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span>{d.nom}</span>
                <span className="text-[10px] text-muted-foreground/60">{d.actuel}/{d.cible}</span>
              </div>
              <div className="relative h-2 rounded-full bg-muted overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-primary/10 rounded-full" style={{ width: `${(d.cible / 5) * 100}%` }} />
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(d.actuel / 5) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6">
          <h3 className="text-sm font-semibold mb-3">Axes d&apos;amélioration</h3>
          <div className="space-y-2">
            {axes.length === 0 && (
              <p className="text-sm text-muted-foreground/60">Aucun axe d&apos;amélioration</p>
            )}
            {axes
              .sort((a, b) => b.ecart - a.ecart)
              .map((a) => {
                const { label, color } = getPriorityLabel(a.ecart)
                return (
                  <div key={a.domaine} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{a.domaine}</p>
                      <p className="text-[10px] text-muted-foreground/60">
                        {a.actuel} → {a.cible} (écart: {a.ecart})
                      </p>
                    </div>
                    <Badge variant={color}>{label}</Badge>
                  </div>
                )
              })}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <h3 className="text-sm font-semibold mb-3">Historique</h3>
          {evolution.length === 0 ? (
            <p className="text-sm text-muted-foreground/60">Aucune évaluation</p>
          ) : (
            <>
              <div className="space-y-2 mb-4">
                {evolution.map((e) => (
                  <div key={e.date} className="flex items-center justify-between rounded-lg border p-3">
                    <span className="text-sm">{e.date}</span>
                    <Badge variant="outline">{e.score}/5</Badge>
                  </div>
                ))}
              </div>
              <div className="relative h-24">
                {(() => {
                  const maxScore = Math.max(...evolution.map(e => e.score), 5)
                  const minScore = Math.min(...evolution.map(e => e.score), 0)
                  const range = maxScore - minScore || 1
                  const points = evolution.map((e, i) => ({
                    x: `${(i / (evolution.length - 1)) * 100}%`,
                    y: `${((maxScore - e.score) / range) * 100}%`,
                  }))
                  return (
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <polyline
                        points={points.map(p => `${parseFloat(p.x)},${parseFloat(p.y)}`).join(" ")}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  )
                })()}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
