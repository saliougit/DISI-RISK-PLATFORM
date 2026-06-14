"use client"

import { useState, useEffect } from "react"
import { Clock, Plus, RefreshCw, TrendingDown, Loader2, AlertTriangle, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { useDataTablePagination, PaginationFooter } from "@/components/shared/data-table-pagination"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface ActionPTR {
  id: number
  risque_id: number
  description: string | null
  responsable: string | null
  date_limite: string | null
  statut: string | null
  created_at: string | null
}

interface Risque {
  id: number
  nom: string
  niveau: string
  vraisemblance: number
  impact: number
  risque_residuel_v: number | null
  risque_residuel_i: number | null
}

interface PtrCount {
  total: number
  en_retard: number
  planifiees: number
  en_cours: number
  terminees: number
}

const STATUTS = ["Planifiée", "En cours", "Terminée", "En retard"]

function isEnRetard(action: ActionPTR): boolean {
  if (!action.date_limite) return false
  if (action.statut === "Terminée") return false
  return new Date(action.date_limite) < new Date()
}

export default function PtrPage() {
  const [actions, setActions] = useState<ActionPTR[]>([])
  const [risques, setRisques] = useState<Risque[]>([])
  const [counts, setCounts] = useState<PtrCount>({ total: 0, en_retard: 0, planifiees: 0, en_cours: 0, terminees: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [newRisqueId, setNewRisqueId] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newResponsable, setNewResponsable] = useState("")
  const [newDateLimite, setNewDateLimite] = useState("")

  const [{ currentPage, pageSize, totalPages, startIndex, endIndex, currentItems }, { setCurrentPage, setPageSize }] =
    useDataTablePagination({ items: actions, defaultPageSize: 5 })

  async function fetchData() {
    setLoading(true)
    setError(null)
    try {
      const [actionsData, countData, risquesData] = await Promise.all([
        api<ActionPTR[]>("/api/ptr/"),
        api<PtrCount>("/api/ptr/count"),
        api<Risque[]>("/api/risques/"),
      ])
      setActions(actionsData)
      setCounts(countData)
      setRisques(risquesData)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  async function handleCreate() {
    if (!newRisqueId || !newDescription) return
    setSubmitting(true)
    try {
      await api("/api/ptr/", {
        method: "POST",
        body: {
          risque_id: parseInt(newRisqueId),
          description: newDescription,
          responsable: newResponsable || null,
          date_limite: newDateLimite || null,
        },
      })
      setDrawerOpen(false)
      setNewRisqueId("")
      setNewDescription("")
      setNewResponsable("")
      setNewDateLimite("")
      await fetchData()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la création")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStatutChange(id: number, statut: string) {
    try {
      await api(`/api/ptr/${id}`, { method: "PUT", body: { statut } })
      await fetchData()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur")
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Supprimer cette action ?")) return
    try {
      await api(`/api/ptr/${id}`, { method: "DELETE" })
      await fetchData()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la suppression")
    }
  }

  const getRisqueNom = (id: number) => risques.find(r => r.id === id)?.nom || `Risque #${id}`

  const avancement = counts.total > 0 ? Math.round((counts.terminees / counts.total) * 100) : 0

  const risquesAvecResiduel = risques.filter(
    r => r.risque_residuel_v !== null && r.risque_residuel_i !== null
  )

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
        <Button variant="outline" size="sm" onClick={fetchData}>Réessayer</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Plan de traitement" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Plan de Traitement des Risques</h2>
          <p className="text-sm text-muted-foreground/60">{counts.total} actions planifiées</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Actualiser
          </Button>
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" onClick={() => setDrawerOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Nouvelle action
          </Button>
        </div>
      </div>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Nouvelle action PTR</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Risque associé <span className="text-destructive">*</span></Label>
              <select
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                value={newRisqueId}
                onChange={e => setNewRisqueId(e.target.value)}
              >
                <option value="">Sélectionner un risque...</option>
                {risques.map(r => (
                  <option key={r.id} value={r.id}>{r.nom}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Description de l&apos;action <span className="text-destructive">*</span></Label>
              <Textarea
                rows={3}
                placeholder="Description de la mesure de traitement..."
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Responsable</Label>
                <input
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  placeholder="RSSI / DISI"
                  value={newResponsable}
                  onChange={e => setNewResponsable(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Échéance</Label>
                <input
                  type="date"
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  value={newDateLimite}
                  onChange={e => setNewDateLimite(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild>
              <Button variant="outline" className="flex-1">Annuler</Button>
            </SheetClose>
            <Button className="flex-1" onClick={handleCreate} disabled={submitting || !newRisqueId || !newDescription}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">{counts.total}</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Actions totales</p>
            <p className="text-lg font-semibold">{counts.terminees} terminées</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">En cours</p>
            <p className="text-lg font-semibold">{counts.en_cours} actions</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-destructive" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">En retard</p>
            <p className="text-lg font-semibold text-destructive">{counts.en_retard} actions</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground/70">Avancement global du PTR</p>
            <Progress value={avancement} className="h-2" />
          </div>
          <span className="text-2xl font-bold text-primary font-mono">{avancement}%</span>
        </div>
      </div>

      {risquesAvecResiduel.length > 0 && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4">Risque résiduel — Comparatif</h3>
          <div className="grid gap-4 md:grid-cols-2">
            {risquesAvecResiduel.slice(0, 4).map((r) => {
              const scoreInitial = r.vraisemblance * r.impact
              const scoreResiduel = (r.risque_residuel_v || 0) * (r.risque_residuel_i || 0)
              const reduction = scoreInitial > 0 ? Math.round((1 - scoreResiduel / scoreInitial) * 100) : 0
              return (
                <div key={r.id} className="rounded-lg border p-4 space-y-3">
                  <p className="text-xs font-medium truncate">{r.nom}</p>
                  <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[10px] text-muted-foreground/60">
                        <span>Initial: {scoreInitial}</span>
                        <span>Résiduel: {scoreResiduel}</span>
                      </div>
                      <div className="flex gap-1 items-center">
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-destructive rounded-full" style={{ width: `${(scoreInitial / 16) * 100}%` }} />
                        </div>
                        <TrendingDown className="h-3.5 w-3.5 text-green-500" />
                        <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${(scoreResiduel / 16) * 100}%` }} />
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-green-600 font-bold">{reduction}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {actions.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center text-sm text-muted-foreground/60">
          Aucune action planifiée. Cliquez sur &quot;Nouvelle action&quot; pour commencer.
        </div>
      ) : (
        <div className="space-y-3">
          {currentItems.map((a) => {
            const retard = isEnRetard(a)
            return (
              <div key={a.id} className="rounded-xl border bg-card p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{getRisqueNom(a.risque_id)}</p>
                    {retard && (
                      <Badge variant="destructive" className="text-[10px] gap-1 shrink-0">
                        <Clock className="h-3 w-3" /> Dépassé
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <select
                      className="text-xs rounded-md border border-input bg-background px-2 py-1"
                      value={a.statut || "Planifiée"}
                      onChange={e => handleStatutChange(a.id, e.target.value)}
                    >
                      {STATUTS.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(a.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground/70 mb-1">{a.description}</p>
                <div className="flex gap-4 text-[10px] text-muted-foreground/50">
                  {a.responsable && <span>Resp: {a.responsable}</span>}
                  {a.date_limite && (
                    <span className={cn(retard && "text-destructive")}>
                      Échéance: {new Date(a.date_limite).toLocaleDateString("fr-FR")}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <PaginationFooter
        totalItems={actions.length}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />
    </div>
  )
}
