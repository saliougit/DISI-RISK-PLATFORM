"use client"

import { useState, useEffect } from "react"
import { Plus, Search, History, Paperclip, Edit3, Trash2, RefreshCw, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useDataTablePagination, PaginationFooter } from "@/components/shared/data-table-pagination"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface Risk {
  id: number
  nom: string
  source: string
  actif: string
  vraisemblance: number
  impact: number
  v?: number
  i?: number
  niveau: string
  statut: string
  atelier?: string
  description?: string
  mesures?: string
  responsable?: string
}

interface HistoriqueItem {
  id: number
  champ_modifie: string
  ancienne_valeur: string | null
  nouvelle_valeur: string | null
  modifie_par: number | null
  date_modification: string
}

function NewRiskDrawer({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (v: boolean) => void; onSuccess: () => void }) {
  const [nom, setNom] = useState("")
  const [v, setV] = useState(2)
  const [i, setI] = useState(2)
  const [source, setSource] = useState("")
  const [actif, setActif] = useState("")
  const [atelier, setAtelier] = useState("")
  const [responsable, setResponsable] = useState("")
  const [traitement, setTraitement] = useState("")
  const [description, setDescription] = useState("")
  const [mesures, setMesures] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const resetForm = () => {
    setNom("")
    setV(2)
    setI(2)
    setSource("")
    setActif("")
    setAtelier("")
    setResponsable("")
    setTraitement("")
    setDescription("")
    setMesures("")
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await api("/api/risques/", {
        method: "POST",
        body: {
          nom,
          source,
          actif,
          atelier,
          vraisemblance: v,
          impact: i,
          responsable,
          traitement,
          description,
          mesures,
        },
      })
      resetForm()
      onSuccess()
      onOpenChange(false)
    } catch {
      console.error("Erreur lors de la création du risque")
    } finally {
      setSubmitting(false)
    }
  }

  const niveau = v * i >= 12 ? "Critique" : v * i >= 8 ? "Élevé" : v * i >= 4 ? "Moyen" : "Faible"

  return (
    <Sheet open={open} onOpenChange={(val) => { if (!val) resetForm(); onOpenChange(val) }}>
      <SheetContent preventOutsideClose className="flex flex-col sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Nouveau risque</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="risk-name" className="text-xs font-medium">Nom du risque <span className="text-destructive">*</span></Label>
            <Input id="risk-name" placeholder="Ex: Exfiltration de données" value={nom} onChange={(e) => setNom(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Source</Label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cybercriminal">Cybercriminel externe</SelectItem>
                  <SelectItem value="hacktiviste">Hacktiviste</SelectItem>
                  <SelectItem value="etat">État tiers</SelectItem>
                  <SelectItem value="employe">Employé malveillant</SelectItem>
                  <SelectItem value="utilisateur">Utilisateur négligent</SelectItem>
                  <SelectItem value="facteur">Facteur organisationnel</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Actif</Label>
              <Select value={actif} onValueChange={setActif}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bd-etudiants">BD Étudiants</SelectItem>
                  <SelectItem value="messagerie">Messagerie</SelectItem>
                  <SelectItem value="reseau">Réseau</SelectItem>
                  <SelectItem value="plateforme">Plateforme</SelectItem>
                  <SelectItem value="donnees">Données finan.</SelectItem>
                  <SelectItem value="serveurs">Serveurs</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium">Atelier EBIOS</Label>
            <Select value={atelier} onValueChange={setAtelier}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="atelier1">Atelier 1 — Cadrage</SelectItem>
                <SelectItem value="atelier2">Atelier 2 — Sources</SelectItem>
                <SelectItem value="atelier3">Atelier 3 — Stratégique</SelectItem>
                <SelectItem value="atelier4">Atelier 4 — Opérationnel</SelectItem>
                <SelectItem value="atelier5">Atelier 5 — PTR</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3">
            <Label className="text-xs font-medium">Cotation du risque</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground/70 mb-2">Vraisemblance</p>
                <div className="flex gap-1">
                  {[1,2,3,4].map(val => (
                    <button key={val} onClick={() => setV(val)}
                      className={cn("flex-1 h-9 rounded-lg text-xs font-medium transition-all", v === val ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}>{val}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground/70 mb-2">Impact</p>
                <div className="flex gap-1">
                  {[1,2,3,4].map(val => (
                    <button key={val} onClick={() => setI(val)}
                      className={cn("flex-1 h-9 rounded-lg text-xs font-medium transition-all", i === val ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}>{val}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
              <span>Score: {v}×{i} = <strong>{v*i}</strong></span>
              <Badge variant={niveau === "Critique" ? "critical" : niveau === "Élevé" ? "high" : niveau === "Moyen" ? "medium" : "low"}>{niveau}</Badge>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="responsable" className="text-xs font-medium">Responsable</Label>
            <Input id="responsable" placeholder="RSSI / DISI" value={responsable} onChange={(e) => setResponsable(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-medium">Traitement</Label>
            <Select value={traitement} onValueChange={setTraitement}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reduction">Réduction</SelectItem>
                <SelectItem value="acceptation">Acceptation</SelectItem>
                <SelectItem value="transfert">Transfert</SelectItem>
                <SelectItem value="evitement">Évitement</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-xs font-medium">Description</Label>
            <Textarea id="description" rows={3} placeholder="Décrivez le risque..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mesures" className="text-xs font-medium">Mesures existantes</Label>
            <Textarea id="mesures" rows={2} placeholder="Mesures déjà en place..." value={mesures} onChange={(e) => setMesures(e.target.value)} />
          </div>
        </div>
        <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
          <SheetClose asChild><Button variant="outline" className="flex-1 rounded-lg">Annuler</Button></SheetClose>
          <Button className="flex-1 rounded-lg" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Création..." : "Créer le risque"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

const PAGE_SIZE = 5

export default function RisquesPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editDrawerOpen, setEditDrawerOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [risques, setRisques] = useState<Risk[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [historique, setHistorique] = useState<HistoriqueItem[]>([])
  const [historiqueLoading, setHistoriqueLoading] = useState(false)
  const [editRisque, setEditRisque] = useState<Risk | null>(null)

  const [search, setSearch] = useState("")
  const [niveau, setNiveau] = useState("all")
  const [atelier, setAtelier] = useState("all")
  const [statut, setStatut] = useState("all")
  const [trigger, setTrigger] = useState(0)

  const [{ currentPage, pageSize, totalPages, startIndex, endIndex, currentItems }, { setCurrentPage, setPageSize }] = useDataTablePagination({
    items: risques,
    defaultPageSize: 5,
  })

  const risque = risques.find(r => r.id === selectedId)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (search) params.set("search", search)
        if (niveau && niveau !== "all") params.set("niveau", niveau)
        if (atelier && atelier !== "all") params.set("atelier", atelier)
        if (statut && statut !== "all") params.set("statut", statut)
        const qs = params.toString()
        const path = `/api/risques/${qs ? `?${qs}` : ""}`
        const data = await api<Risk[]>(path)
        setRisques(data)
        const countPath = `/api/risques/count${qs ? `?${qs}` : ""}`
        const countRes = await api<{ total: number }>(countPath)
        setTotalCount(countRes.total)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erreur lors du chargement")
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [trigger])

  const handleRefresh = () => {
    setCurrentPage(1)
    setTrigger(t => t + 1)
  }

  const handleApply = () => {
    setCurrentPage(1)
    setTrigger(t => t + 1)
  }

  const handleReset = () => {
    setSearch("")
    setNiveau("all")
    setAtelier("all")
    setStatut("all")
    setCurrentPage(1)
    setTrigger(t => t + 1)
  }

  const handleSelectRisque = async (id: number) => {
    if (selectedId === id) {
      setSelectedId(null)
      setHistorique([])
      return
    }
    setSelectedId(id)
    setHistorique([])
    setHistoriqueLoading(true)
    try {
      const data = await api<HistoriqueItem[]>(`/api/risques/${id}/historique`)
      setHistorique(data)
    } catch {
      setHistorique([])
    } finally {
      setHistoriqueLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer ce risque ?")) return
    try {
      await api(`/api/risques/${id}`, { method: "DELETE" })
      setSelectedId(null)
      handleRefresh()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la suppression")
    }
  }

  const handleEditStatut = async (id: number, newStatut: string) => {
    try {
      await api(`/api/risques/${id}`, { method: "PUT", body: { statut: newStatut } })
      handleRefresh()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la mise à jour")
    }
  }

  const handleExport = async () => {
    const token = localStorage.getItem("token")
    try {
      const res = await fetch(`/api/risques/export/excel`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error("Erreur lors de l'export")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "risques.xlsx"
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      console.error("Erreur lors de l'export Excel")
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Risques" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Registre des risques</h2>
          <p className="text-sm text-muted-foreground/60">{totalCount} risques identifiés</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            <span>Exporter Excel</span>
          </Button>
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={handleRefresh} disabled={loading}>
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            <span>Actualiser</span>
          </Button>
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" onClick={() => setDrawerOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Nouveau risque
          </Button>
        </div>
      </div>

      <NewRiskDrawer open={drawerOpen} onOpenChange={setDrawerOpen} onSuccess={handleRefresh} />

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/40" />
          <Input
            placeholder="Rechercher un risque..."
            className="pl-9 h-10 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-[140px]">
          <Select value={niveau} onValueChange={setNiveau}>
            <SelectTrigger className="h-10 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="Critique">Critique</SelectItem>
              <SelectItem value="Élevé">Élevé</SelectItem>
              <SelectItem value="Moyen">Moyen</SelectItem>
              <SelectItem value="Faible">Faible</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-[140px]">
          <Select value={atelier} onValueChange={setAtelier}>
            <SelectTrigger className="h-10 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="Atelier 1">Atelier 1</SelectItem>
              <SelectItem value="Atelier 2">Atelier 2</SelectItem>
              <SelectItem value="Atelier 3">Atelier 3</SelectItem>
              <SelectItem value="Atelier 4">Atelier 4</SelectItem>
              <SelectItem value="Atelier 5">Atelier 5</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-[140px]">
          <Select value={statut} onValueChange={setStatut}>
            <SelectTrigger className="h-10 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="À traiter">À traiter</SelectItem>
              <SelectItem value="En cours">En cours</SelectItem>
              <SelectItem value="Traité">Traité</SelectItem>
              <SelectItem value="Accepté">Accepté</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" className="rounded-lg text-xs" onClick={handleApply}>Appliquer</Button>
        <Button size="sm" variant="outline" className="rounded-lg text-xs" onClick={handleReset}>Réinitialiser</Button>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden space-y-2 p-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground/40" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12 text-sm text-destructive">
            {error}
          </div>
        ) : currentItems.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-sm text-muted-foreground/60">
            Aucun risque trouvé
          </div>
        ) : (
          currentItems.map((r) => (
            <div
              key={r.id}
              onClick={() => handleSelectRisque(r.id)}
              className={cn(
                "flex items-center gap-4 px-4 py-3 transition-colors cursor-pointer border rounded-lg",
                "hover:bg-muted/30",
                selectedId === r.id && "bg-muted/50"
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{r.nom}</p>
                <p className="text-xs text-muted-foreground/60">{r.source} · {r.actif}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-mono text-muted-foreground/40">{r.vraisemblance}/{r.impact}</span>
                <Badge variant={r.niveau === "Critique" ? "critical" : r.niveau === "Élevé" ? "high" : r.niveau === "Moyen" ? "medium" : "low"} className="text-[10px] px-2">
                  {r.niveau}
                </Badge>
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-medium",
                  r.statut === "Traité" ? "bg-green-500/10 text-green-600" :
                  r.statut === "En cours" ? "bg-primary/10 text-primary" :
                  r.statut === "Accepté" ? "bg-yellow-500/10 text-yellow-600" :
                  "bg-muted text-muted-foreground/60"
                )}>
                  {r.statut}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedId && risque && (
        <div className="rounded-xl border bg-card p-6 animate-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold">{risque.nom}</h3>
            <div className="flex items-center gap-2">
              <select
                className="text-xs rounded-lg border border-input bg-background px-2 py-1"
                value={risque.statut}
                onChange={(e) => { e.stopPropagation(); handleEditStatut(risque.id, e.target.value) }}
                onClick={(e) => e.stopPropagation()}
              >
                <option value="À traiter">À traiter</option>
                <option value="En cours">En cours</option>
                <option value="Traité">Traité</option>
                <option value="Accepté">Accepté</option>
              </select>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(risque.id) }}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs mb-4">
            <div><span className="text-muted-foreground/60">Source</span><p className="font-medium">{risque.source || "—"}</p></div>
            <div><span className="text-muted-foreground/60">Actif</span><p className="font-medium">{risque.actif || "—"}</p></div>
            <div><span className="text-muted-foreground/60">Score</span><p className="font-medium font-mono">{risque.vraisemblance}×{risque.impact} = {(risque.vraisemblance || 0) * (risque.impact || 0)}</p></div>
            <div><span className="text-muted-foreground/60">Responsable</span><p className="font-medium">{risque.responsable || "—"}</p></div>
          </div>

          <Tabs defaultValue="description">
            <TabsList>
              <TabsTrigger value="description" className="text-xs">Description</TabsTrigger>
              <TabsTrigger value="historique" className="text-xs gap-1"><History className="h-3 w-3" /> Historique</TabsTrigger>
              <TabsTrigger value="pieces" className="text-xs gap-1"><Paperclip className="h-3 w-3" /> Pièces</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="pt-4 space-y-3">
              {risque.description ? (
                <p className="text-sm text-muted-foreground/80">{risque.description}</p>
              ) : (
                <p className="text-xs text-muted-foreground/50 italic">Aucune description renseignée.</p>
              )}
              {risque.mesures && (
                <div>
                  <p className="text-xs font-medium mb-1">Mesures existantes</p>
                  <p className="text-sm text-muted-foreground/80">{risque.mesures}</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="historique" className="pt-4 space-y-2">
              {historiqueLoading ? (
                <div className="flex justify-center py-4"><RefreshCw className="h-4 w-4 animate-spin text-muted-foreground/40" /></div>
              ) : historique.length === 0 ? (
                <p className="text-xs text-muted-foreground/50 text-center py-4">Aucune modification enregistrée</p>
              ) : historique.map((h) => (
                <div key={h.id} className="flex items-start gap-3 text-sm rounded border p-3">
                  <History className="h-3.5 w-3.5 text-muted-foreground/40 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium">{h.champ_modifie}</p>
                    <p className="text-[10px] text-muted-foreground/60">{new Date(h.date_modification).toLocaleDateString("fr-FR")}</p>
                    {h.ancienne_valeur && <p className="text-[10px] text-muted-foreground/60"><span className="line-through">{h.ancienne_valeur}</span> → {h.nouvelle_valeur}</p>}
                  </div>
                </div>
              ))}
            </TabsContent>
            <TabsContent value="pieces" className="pt-4">
              <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-8">
                <div className="text-center">
                  <Paperclip className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground/60">Glissez des fichiers ou cliquez</p>
                  <Button variant="outline" size="sm" className="mt-2 text-xs">Ajouter</Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}

      <PaginationFooter
        totalItems={totalCount}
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
