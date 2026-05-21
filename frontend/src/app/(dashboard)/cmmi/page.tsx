"use client"

import { useState } from "react"
import { TrendingUp, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"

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

const evaluations = [
  { date: "Mai 2026", score: 2.1 },
  { date: "Fév 2026", score: 1.8 },
  { date: "Sept 2025", score: 1.5 },
]

export default function CmmiPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [scores, setScores] = useState<Record<string, number>>({})
  const avg = (domaines.reduce((a, d) => a + d.actuel, 0) / domaines.length).toFixed(1)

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
              <Textarea rows={3} placeholder="Justifications..." />
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1">Enregistrer</Button>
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
              <span className="text-xl font-bold text-primary">{avg}</span>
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
            <p className="text-lg font-semibold text-green-500">+0.3</p>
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
            {[
              { axe: "Formation et sensibilisation", delta: -2 },
              { axe: "Gestion des incidents", delta: -2 },
              { axe: "Gestion des risques", delta: -2 },
            ].map((a) => (
              <div key={a.axe} className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">{a.axe}</span>
                <Badge variant="destructive">{a.delta} / cible</Badge>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <h3 className="text-sm font-semibold mb-3">Historique</h3>
          <div className="space-y-2">
            {evaluations.map((e) => (
              <div key={e.date} className="flex items-center justify-between rounded-lg border p-3">
                <span className="text-sm">{e.date}</span>
                <Badge variant="outline">{e.score}/5</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
