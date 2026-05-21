"use client"

import { useState, useEffect, useCallback } from "react"
import { Plus, Bug, Clock, CheckCircle2, RefreshCw, BarChart3, List, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useDataTablePagination, PaginationFooter } from "@/components/shared/data-table-pagination"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface Incident {
  id: number
  titre: string
  type: string
  gravite: string
  statut: string
  date_creation?: string
  date?: string
  description?: string
  actif?: string
  risque?: string
}

interface Stats {
  total: number
  par_statut: Record<string, number>
  par_mois: { annee: number; mois: number; count: number }[]
  par_type: { type: string; count: number }[]
  delai_moyen_resolution: number
}

const STATUT_OPTIONS = ["Ouvert", "En cours", "Résolu"]
const TYPE_OPTIONS = ["Ransomware", "Phishing", "DDoS", "BYOD", "Intrusion", "Fuite", "Autre"]
const GRAVITE_OPTIONS = ["Faible", "Moyenne", "Élevée", "Critique"]

const TYPE_COLORS: Record<string, string> = {
  Ransomware: "bg-red-500",
  Phishing: "bg-blue-500",
  DDoS: "bg-purple-500",
  BYOD: "bg-orange-500",
  Intrusion: "bg-yellow-500",
  Fuite: "bg-pink-500",
  Autre: "bg-gray-500",
}

function SignalerDrawer({
  open,
  onOpenChange,
  editingIncident,
  onSaved,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  editingIncident: Incident | null
  onSaved: () => void
}) {
  const [titre, setTitre] = useState("")
  const [type, setType] = useState("Phishing")
  const [actif, setActif] = useState("BD Étudiants")
  const [gravite, setGravite] = useState("")
  const [risque, setRisque] = useState("Aucun")
  const [description, setDescription] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editingIncident) {
      setTitre(editingIncident.titre || "")
      setType(editingIncident.type || "Phishing")
      setActif(editingIncident.actif || "BD Étudiants")
      setGravite(editingIncident.gravite || "")
      setRisque(editingIncident.risque || "Aucun")
      setDescription(editingIncident.description || "")
    } else {
      setTitre("")
      setType("Phishing")
      setActif("BD Étudiants")
      setGravite("")
      setRisque("Aucun")
      setDescription("")
    }
  }, [editingIncident, open])

  const handleSubmit = async () => {
    setSaving(true)
    try {
      const body = { titre, type, actif_affecte: actif, gravite, risque, description }
      if (editingIncident) {
        await api(`/api/incidents/${editingIncident.id}`, { method: "PUT", body })
      } else {
        await api("/api/incidents/", { method: "POST", body })
      }
      onSaved()
      onOpenChange(false)
    } catch {
      // handled by parent
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent preventOutsideClose className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{editingIncident ? "Modifier l'incident" : "Signaler un incident"}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="space-y-2">
            <Label>Titre <span className="text-destructive">*</span></Label>
            <input
              className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="Ex: Tentative de phishing"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
                {TYPE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Actif affecté</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={actif} onChange={(e) => setActif(e.target.value)}>
                <option>BD Étudiants</option><option>Messagerie</option><option>Réseau</option>
                <option>Plateforme</option><option>Poste de travail</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Gravité</Label>
            <div className="flex gap-2">
              {GRAVITE_OPTIONS.map((g) => (
                <button key={g} onClick={() => setGravite(g)} className={cn(
                  "flex-1 h-9 rounded-md text-xs font-medium transition-all",
                  gravite === g
                    ? g === "Critique" ? "bg-destructive text-white" : g === "Élevée" ? "bg-primary text-white" : g === "Moyenne" ? "bg-yellow-500 text-white" : "bg-green-500 text-white"
                    : "bg-muted hover:bg-muted/80"
                )}>{g}</button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Risque lié</Label>
            <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={risque} onChange={(e) => setRisque(e.target.value)}>
              <option>Aucun</option>
              <option>Exfiltration de données</option>
              <option>Phishing ciblé</option>
              <option>Attaque DDoS</option>
              <option>Intrusion BYOD</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Description <span className="text-destructive">*</span></Label>
            <Textarea rows={4} placeholder="Décrivez l'incident..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
          <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
          <Button className="flex-1" onClick={handleSubmit} disabled={saving}>
            {saving ? "Enregistrement..." : editingIncident ? "Modifier" : "Signaler"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function IncidentsPage() {
  const [view, setView] = useState<"liste" | "stats">("liste")
  const [filters, setFilters] = useState({ statut: "", type: "", gravite: "" })
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingIncident, setEditingIncident] = useState<Incident | null>(null)

  const fetchIncidents = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const params = new URLSearchParams()
      if (filters.statut) params.set("statut", filters.statut)
      if (filters.type) params.set("type", filters.type)
      if (filters.gravite) params.set("gravite", filters.gravite)
      const qs = params.toString()
      const data = await api<Incident[]>(`/api/incidents/${qs ? `?${qs}` : ""}`)
      setIncidents(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur lors du chargement")
    } finally {
      setLoading(false)
    }
  }, [filters])

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const data = await api<Stats>("/api/incidents/stats")
      setStats(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur lors du chargement")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (view === "liste") fetchIncidents()
    else fetchStats()
  }, [view, fetchIncidents, fetchStats])

  const handleRefresh = () => {
    if (view === "liste") fetchIncidents()
    else fetchStats()
  }

  const [{ currentPage, pageSize, totalPages, startIndex, endIndex, currentItems }, { setCurrentPage, setPageSize }] = useDataTablePagination({
    items: incidents,
    defaultPageSize: 5,
  })

  const maxCount = stats?.par_mois?.length ? Math.max(...stats.par_mois.map((m) => m.count)) : 1

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Incidents" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Incidents</h2>
          <p className="text-sm text-muted-foreground/60">Signalement et suivi des incidents de sécurité</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            <span>Actualiser</span>
          </Button>
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" onClick={() => { setEditingIncident(null); setDrawerOpen(true) }}>
            <Plus className="h-3.5 w-3.5" /> Signaler
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b pb-2">
        <button
          onClick={() => setView("liste")}
          className={cn(
            "px-4 py-2 text-sm font-medium rounded-t-md transition-colors",
            view === "liste" ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <List className="h-4 w-4 inline mr-1.5" />Liste
        </button>
        <button
          onClick={() => setView("stats")}
          className={cn(
            "px-4 py-2 text-sm font-medium rounded-t-md transition-colors",
            view === "stats" ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <BarChart3 className="h-4 w-4 inline mr-1.5" />Statistiques
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 flex items-center gap-3 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
          <Button variant="outline" size="sm" className="ml-auto text-xs" onClick={handleRefresh}>Réessayer</Button>
        </div>
      )}

      {view === "liste" ? (
        <>
          <div className="flex gap-3 flex-wrap">
            <select
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs"
              value={filters.statut}
              onChange={(e) => setFilters((f) => ({ ...f, statut: e.target.value }))}
            >
              <option value="">Tous les statuts</option>
              {STATUT_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <select
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs"
              value={filters.type}
              onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
            >
              <option value="">Tous les types</option>
              {TYPE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <select
              className="h-9 rounded-lg border border-input bg-background px-3 text-xs"
              value={filters.gravite}
              onChange={(e) => setFilters((f) => ({ ...f, gravite: e.target.value }))}
            >
              <option value="">Toutes les gravités</option>
              {GRAVITE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="rounded-xl border bg-card p-8 flex items-center justify-center text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />Chargement...
            </div>
          ) : (
            <>
              <div className="rounded-xl border bg-card overflow-hidden space-y-2 p-4">
                {currentItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Aucun incident trouvé</p>
                ) : currentItems.map((inc) => (
                  <div
                    key={inc.id}
                    onClick={() => { setEditingIncident(inc); setDrawerOpen(true) }}
                    className="flex items-center gap-4 px-4 py-3 transition-colors cursor-pointer hover:bg-muted/30 border rounded-lg"
                  >
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                      inc.gravite === "Critique" ? "bg-destructive/10" : inc.gravite === "Élevée" ? "bg-primary/10" : "bg-muted"
                    )}>
                      <Bug className={cn(
                        "h-4 w-4",
                        inc.gravite === "Critique" ? "text-destructive" : inc.gravite === "Élevée" ? "text-primary" : "text-muted-foreground/60"
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{inc.titre}</p>
                      <p className="text-xs text-muted-foreground/60">{inc.type} · {inc.date || inc.date_creation}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={inc.gravite === "Critique" ? "critical" : inc.gravite === "Élevée" ? "high" : "medium"} className="text-[10px]">{inc.gravite}</Badge>
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-medium",
                        inc.statut === "Résolu" ? "bg-green-500/10 text-green-600" :
                        inc.statut === "En cours" ? "bg-primary/10 text-primary" :
                        "bg-muted text-muted-foreground/60"
                      )}>
                        {inc.statut}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <PaginationFooter
                totalItems={incidents.length}
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                startIndex={startIndex}
                endIndex={endIndex}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </>
          )}
        </>
      ) : (
        <>
          {loading ? (
            <div className="rounded-xl border bg-card p-8 flex items-center justify-center text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />Chargement des statistiques...
            </div>
          ) : stats ? (
            <div className="space-y-6">
              <div className="grid grid-cols-4 gap-4">
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Bug className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground/60">Total</p>
                    <p className="text-lg font-semibold">{stats.total}</p>
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                    <Bug className="h-4 w-4 text-destructive" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground/60">Ouverts</p>
                    <p className="text-lg font-semibold text-destructive">{stats.par_statut?.Ouvert ?? 0}</p>
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground/60">En cours</p>
                    <p className="text-lg font-semibold text-primary">{stats.par_statut?.["En cours"] ?? 0}</p>
                  </div>
                </div>
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground/60">Résolus</p>
                    <p className="text-lg font-semibold text-green-500">{stats.par_statut?.Résolu ?? 0}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6 space-y-4">
                <h3 className="text-sm font-semibold">Incidents par mois</h3>
                <div className="space-y-2">
                  {stats.par_mois?.map((m) => (
                    <div key={`${m.annee}-${m.mois}`} className="flex items-center gap-2">
                      <span className="text-xs w-16">{`${m.mois}/${m.annee}`}</span>
                      <div className="flex-1 h-5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(m.count / maxCount) * 100}%` }} />
                      </div>
                      <span className="text-xs w-6 text-right">{m.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border bg-card p-6 space-y-4">
                <h3 className="text-sm font-semibold">Incidents par type</h3>
                <div className="flex flex-wrap gap-2">
                  {stats.par_type?.map((t) => (
                    <div key={t.type} className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-muted/30">
                      <span className={cn("h-3 w-3 rounded-full", TYPE_COLORS[t.type] || "bg-gray-500")} />
                      <span className="text-xs font-medium">{t.type}</span>
                      <span className="text-xs text-muted-foreground">({t.count})</span>
                    </div>
                  ))}
                </div>
              </div>

              {stats.delai_moyen_resolution != null && (
                <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground/60">Délai moyen de résolution</p>
                    <p className="text-lg font-semibold">{Math.round(stats.delai_moyen_resolution)} h</p>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </>
      )}

      <SignalerDrawer
        open={drawerOpen}
        onOpenChange={(v) => { setDrawerOpen(v); if (!v) setEditingIncident(null) }}
        editingIncident={editingIncident}
        onSaved={() => { if (view === "liste") fetchIncidents(); else fetchStats() }}
      />
    </div>
  )
}
