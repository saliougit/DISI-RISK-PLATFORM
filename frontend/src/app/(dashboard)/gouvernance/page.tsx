"use client"

import { useState, useEffect } from "react"
import {
  Building2, Swords, Shield, RefreshCw, TrendingUp, TrendingDown,
  Loader2, Plus, Pencil, Trash2, Bell
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

interface PilierAPI {
  id: number
  titre: string
  desc: string
  statut: string
  progress: number
  actions: string[]
}

interface Pilier extends PilierAPI {
  icon: React.ElementType
}

interface Indicateur {
  nom: string
  type: string
  valeur: string
  seuil: string
  statut: string
}

interface Seuil {
  id?: number
  indicateur: string
  seuil_alerte: string
  description: string
}

interface Alerte {
  id: number
  message: string
  type: string
  niveau: string
  lu: boolean
  created_at: string
}

export default function GouvernancePage() {
  const [piliers, setPiliers] = useState<Pilier[]>([])
  const [indicateurs, setIndicateurs] = useState<Indicateur[]>([])
  const [seuils, setSeuils] = useState<Seuil[]>([])
  const [alertes, setAlertes] = useState<Alerte[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [refreshing, setRefreshing] = useState(false)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingSeuil, setEditingSeuil] = useState<Seuil | null>(null)
  const [formIndicateur, setFormIndicateur] = useState("")
  const [formSeuil, setFormSeuil] = useState("")
  const [formDescription, setFormDescription] = useState("")
  const [saving, setSaving] = useState(false)

  const [alertesLoading, setAlertesLoading] = useState(false)

  const PILIER_ICONS: Record<number, React.ElementType> = {
    1: Building2,
    2: Swords,
    3: Shield,
    4: RefreshCw,
  }

  const defaultPiliers: Pilier[] = [
    { id: 1, icon: Building2, titre: "Pilier 1 — Organisation", desc: "Rôles, responsabilités, PSSI", statut: "En cours", progress: 45, actions: ["Nommer RSSI suppléant", "Mettre à jour la PSSI", "Créer comité SSI"] },
    { id: 2, icon: Swords, titre: "Pilier 2 — Gestion des risques", desc: "EBIOS RM, registre, PTR", statut: "En cours", progress: 60, actions: ["Finaliser ateliers EBIOS", "Mettre à jour registre", "Définir seuils d'acceptation"] },
    { id: 3, icon: Shield, titre: "Pilier 3 — Protection", desc: "Mesures techniques, ISO 27001", statut: "Planifié", progress: 20, actions: ["Déployer MFA", "Auditer pare-feu", "Segmenter réseau"] },
    { id: 4, icon: RefreshCw, titre: "Pilier 4 — Résilience", desc: "CMMI, incidents, amélioration", statut: "Planifié", progress: 15, actions: ["Formaliser procédure", "Tester récupération", "Cycle CMMI"] },
  ]

  const defaultIndicateurs: Indicateur[] = [
    { nom: "Taux de couverture risques critiques", type: "KPI", valeur: "75%", seuil: "90%", statut: "warning" },
    { nom: "Délai moyen traitement risques", type: "KPI", valeur: "45j", seuil: "30j", statut: "critical" },
    { nom: "Actions en retard", type: "KRI", valeur: "3", seuil: "0", statut: "critical" },
    { nom: "Taux d'incidents résolus", type: "KPI", valeur: "68%", seuil: "80%", statut: "warning" },
    { nom: "Score CMMI global", type: "KPI", valeur: "2.4", seuil: "3.5", statut: "warning" },
    { nom: "Risques résiduels acceptables", type: "KPI", valeur: "85%", seuil: "90%", statut: "success" },
  ]

  async function fetchSeuils() {
    try {
      const data = await api<Seuil[]>("/api/kpi/seuils")
      setSeuils(data)
    } catch {
      setSeuils([])
    }
  }

  async function fetchAlertes() {
    setAlertesLoading(true)
    try {
      const data = await api<Alerte[]>("/api/kpi/alertes")
      setAlertes(data)
    } catch {
      setAlertes([])
    } finally {
      setAlertesLoading(false)
    }
  }

  useEffect(() => {
    async function init() {
      setLoading(true)
      setError("")
      try {
        const [rawPiliers, indicateursData] = await Promise.all([
          api<PilierAPI[]>("/api/kpi/piliers").catch(() => null),
          api<Indicateur[]>("/api/kpi/indicateurs").catch(() => defaultIndicateurs),
        ])
        if (rawPiliers) {
          setPiliers(rawPiliers.map(p => ({ ...p, icon: PILIER_ICONS[p.id] || Building2 })))
        } else {
          setPiliers(defaultPiliers)
        }
        setIndicateurs(indicateursData)
        await Promise.all([fetchSeuils(), fetchAlertes()])
      } catch {
        setError("Erreur lors du chargement des données")
        setPiliers(defaultPiliers)
        setIndicateurs(defaultIndicateurs)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  function openAddSheet() {
    setEditingSeuil(null)
    setFormIndicateur("")
    setFormSeuil("")
    setFormDescription("")
    setSheetOpen(true)
  }

  function openEditSheet(s: Seuil) {
    setEditingSeuil(s)
    setFormIndicateur(s.indicateur)
    setFormSeuil(s.seuil_alerte)
    setFormDescription(s.description)
    setSheetOpen(true)
  }

  async function handleSave() {
    setSaving(true)
    try {
      const body = { indicateur: formIndicateur, seuil_alerte: formSeuil, description: formDescription }
      if (editingSeuil && editingSeuil.id) {
        await api(`/api/kpi/seuils/${editingSeuil.id}`, { method: "PUT", body })
      } else {
        await api("/api/kpi/seuils", { method: "POST", body })
      }
      setSheetOpen(false)
      await fetchSeuils()
    } catch {
      setError("Erreur lors de la sauvegarde du seuil")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await api(`/api/kpi/seuils/${id}`, { method: "DELETE" })
      await fetchSeuils()
    } catch {
      setError("Erreur lors de la suppression du seuil")
    }
  }

  async function handleRefreshAlertes() {
    setRefreshing(true)
    await fetchAlertes()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Gouvernance" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gouvernance SI</h2>
          <p className="text-sm text-muted-foreground/60">4 piliers stratégiques pour la cyber-résilience</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1"
            onClick={handleRefreshAlertes}
            disabled={refreshing}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            Actualiser alertes
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Tabs defaultValue="piliers">
        <TabsList>
          <TabsTrigger value="piliers">Piliers</TabsTrigger>
          <TabsTrigger value="indicateurs">KPI / KRI</TabsTrigger>
          <TabsTrigger value="seuils">Seuils d&apos;alerte</TabsTrigger>
          <TabsTrigger value="alertes">
            Alertes
            {alertes.length > 0 && (
              <Badge variant="destructive" className="ml-1.5 text-[10px] px-1 py-0">
                {alertes.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="piliers" className="space-y-6">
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
        </TabsContent>

        <TabsContent value="indicateurs" className="space-y-6">
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Indicateurs KPI / KRI</h3>
              <Button variant="ghost" size="sm" className="text-xs gap-1">Configurer les seuils</Button>
            </div>
            {indicateurs.length === 0 ? (
              <p className="text-sm text-muted-foreground/60">Aucun indicateur disponible</p>
            ) : (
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
            )}
          </div>
        </TabsContent>

        <TabsContent value="seuils" className="space-y-6">
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-sm font-semibold">Seuils d&apos;alerte</h3>
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="default" size="sm" className="text-xs gap-1" onClick={openAddSheet}>
                    <Plus className="h-3.5 w-3.5" />
                    Ajouter
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader>
                    <SheetTitle>{editingSeuil ? "Modifier le seuil" : "Ajouter un seuil"}</SheetTitle>
                  </SheetHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="indicateur">Indicateur</Label>
                      <Input id="indicateur" value={formIndicateur} onChange={e => setFormIndicateur(e.target.value)} placeholder="Nom de l'indicateur" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="seuil">Seuil d&apos;alerte</Label>
                      <Input id="seuil" value={formSeuil} onChange={e => setFormSeuil(e.target.value)} placeholder="Ex: &gt; 90%" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input id="description" value={formDescription} onChange={e => setFormDescription(e.target.value)} placeholder="Description du seuil" />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <SheetClose asChild>
                        <Button variant="outline" className="flex-1">Annuler</Button>
                      </SheetClose>
                      <Button className="flex-1" onClick={handleSave} disabled={saving}>
                        {saving && <Loader2 className="h-4 w-4 animate-spin mr-1" />}
                        {editingSeuil ? "Modifier" : "Ajouter"}
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            {seuils.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground/60">
                Aucun seuil d&apos;alerte configuré
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs text-muted-foreground/60">
                      <th className="p-3 font-medium">Indicateur</th>
                      <th className="p-3 font-medium">Seuil d&apos;alerte</th>
                      <th className="p-3 font-medium">Description</th>
                      <th className="p-3 font-medium w-20">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {seuils.map((s) => (
                      <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="p-3 font-medium">{s.indicateur}</td>
                        <td className="p-3">
                          <Badge variant="outline" className="text-[10px] font-mono">{s.seuil_alerte}</Badge>
                        </td>
                        <td className="p-3 text-muted-foreground/70">{s.description}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => openEditSheet(s)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive hover:text-destructive"
                              onClick={() => s.id && handleDelete(s.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="alertes" className="space-y-6">
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-sm font-semibold">Alertes</h3>
              <Button variant="outline" size="sm" className="text-xs gap-1" onClick={handleRefreshAlertes} disabled={alertesLoading}>
                <RefreshCw className={cn("h-3.5 w-3.5", alertesLoading && "animate-spin")} />
                Actualiser
              </Button>
            </div>
            {alertes.length === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground/60">
                {alertesLoading ? "Chargement..." : "Aucune alerte"}
              </div>
            ) : (
              <div className="divide-y">
                {alertes.map((a) => {
                  const niv = a.niveau || a.type
                  return (
                    <div key={a.id} className={cn("flex items-start gap-3 p-4", "bg-primary/5")}>
                      <Bell className={cn("h-4 w-4 mt-0.5 shrink-0", niv === "critique" ? "text-destructive" : niv === "attention" ? "text-orange-500" : "text-primary")} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{a.message}</p>
                        {a.created_at && (
                          <p className="text-xs text-muted-foreground/60 mt-0.5">{new Date(a.created_at).toLocaleString("fr-FR")}</p>
                        )}
                      </div>
                      <Badge variant={niv === "critique" ? "destructive" : "default"} className="text-[10px] shrink-0">
                        {niv}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
