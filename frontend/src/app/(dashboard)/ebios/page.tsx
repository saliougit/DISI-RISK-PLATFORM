"use client"

import { useState, useEffect, useCallback } from "react"
import { BookOpenCheck, Plus, Share2, Loader2, AlertTriangle, Trash2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

// ── Types ─────────────────────────────────────────────────────────────────────

interface BienSupport {
  id: number
  nom: string
  type?: string
  description?: string
  criticite: number
  created_at?: string
}

interface EvenementRedoute {
  id: number
  nom: string
  description?: string
  gravite: number
  biens_supports_ids?: string
  created_at?: string
}

interface SourceRisque {
  id: number
  nom: string
  type?: string
  motivation?: string
  pertinence: number
  created_at?: string
}

interface ScenarioStrategique {
  id: number
  nom: string
  source_risque_id?: number
  objectif_vise?: string
  vraisemblance: number
  gravite: number
  created_at?: string
}

interface ScenarioOperationnel {
  id: number
  nom: string
  mode_operatoire?: string
  bien_support_id?: number
  niveau_menace: number
  scenario_strategique_id?: number
  created_at?: string
}

interface AtelierStat {
  num: number
  progress: number
  count_actual: number
  count_total: number
}

interface EbiosStats {
  ateliers: AtelierStat[]
  biens_supports: number
  evenements_redoutes: number
  sources_risques: number
  scenarios_strategiques: number
  scenarios_operationnels: number
}

const ATELIER_META = [
  { num: 1, titre: "Cadrage et socle de sécurité", desc: "Périmètre, biens supports, événements redoutés" },
  { num: 2, titre: "Sources de risques et objectifs visés", desc: "Identification et caractérisation des SR/OV" },
  { num: 3, titre: "Scénarios stratégiques", desc: "Construction des scénarios, cotation vraisemblance" },
  { num: 4, titre: "Scénarios opérationnels", desc: "Modes opératoires, chemins d'attaque" },
  { num: 5, titre: "Plan de traitement des risques", desc: "Mesures, responsables, délais" },
]

// ── Cartographie SVG ──────────────────────────────────────────────────────────

function Cartographie({ biens, evenements }: { biens: BienSupport[], evenements: EvenementRedoute[] }) {
  const [hovered, setHovered] = useState<string | null>(null)

  const bsX = 120
  const erX = 480
  const bsSpacing = 80
  const erSpacing = 80
  const height = Math.max(biens.length, evenements.length) * bsSpacing + 80

  const links: { bsId: number; erId: number }[] = []
  evenements.forEach(er => {
    try {
      const ids: number[] = JSON.parse(er.biens_supports_ids || "[]")
      ids.forEach(bsId => links.push({ bsId, erId: er.id }))
    } catch {}
  })

  if (biens.length === 0 && evenements.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-12 text-center text-sm text-muted-foreground/60">
        Aucun bien support ou événement redouté — renseignez l&apos;Atelier 1 pour afficher la cartographie.
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card p-6 overflow-x-auto">
      <div className="text-sm font-semibold mb-6">Cartographie — Biens supports ↔ Événements redoutés</div>
      <svg width="650" height={height} className="w-full max-w-2xl mx-auto">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="hsl(210 65% 38% / 0.4)" />
          </marker>
        </defs>

        {links.map(({ bsId, erId }) => {
          const bsIdx = biens.findIndex(b => b.id === bsId)
          const erIdx = evenements.findIndex(e => e.id === erId)
          if (bsIdx === -1 || erIdx === -1) return null
          const isHovered = hovered === `bs-${bsId}` || hovered === `er-${erId}`
          return (
            <line
              key={`${erId}-${bsId}`}
              x1={bsX + 120} y1={60 + bsIdx * bsSpacing}
              x2={erX} y2={60 + erIdx * erSpacing}
              stroke={isHovered ? "hsl(210 65% 38%)" : "hsl(210 65% 38% / 0.25)"}
              strokeWidth={isHovered ? 2 : 1}
              markerEnd="url(#arrow)"
            />
          )
        })}

        <text x={bsX + 60} y={20} textAnchor="middle" fontSize="10" fill="hsl(210 65% 38%)" fontWeight="600">
          BIENS SUPPORTS
        </text>
        {biens.map((bs, i) => (
          <g key={bs.id} onMouseEnter={() => setHovered(`bs-${bs.id}`)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
            <rect x={bsX} y={40 + i * bsSpacing} width="120" height="36" rx="8"
              fill={hovered === `bs-${bs.id}` ? "hsl(210 65% 38%)" : "hsl(210 65% 38% / 0.1)"}
              stroke="hsl(210 65% 38% / 0.3)" strokeWidth="1" />
            <text x={bsX + 60} y={62 + i * bsSpacing} textAnchor="middle"
              fill={hovered === `bs-${bs.id}` ? "white" : "currentColor"} fontSize="11" fontWeight="500">
              {bs.nom.length > 14 ? bs.nom.slice(0, 13) + "…" : bs.nom}
            </text>
          </g>
        ))}

        <text x={erX + 75} y={20} textAnchor="middle" fontSize="10" fill="hsl(0 84% 60%)" fontWeight="600">
          ÉVÉNEMENTS REDOUTÉS
        </text>
        {evenements.map((er, i) => (
          <g key={er.id} onMouseEnter={() => setHovered(`er-${er.id}`)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
            <rect x={erX} y={40 + i * erSpacing} width="150" height="36" rx="8"
              fill={hovered === `er-${er.id}` ? "hsl(0 84% 60%)" : "hsl(0 84% 60% / 0.1)"}
              stroke="hsl(0 84% 60% / 0.3)" strokeWidth="1" />
            <text x={erX + 75} y={62 + i * erSpacing} textAnchor="middle"
              fill={hovered === `er-${er.id}` ? "white" : "currentColor"} fontSize="11" fontWeight="500">
              {er.nom.length > 18 ? er.nom.slice(0, 17) + "…" : er.nom}
            </text>
          </g>
        ))}
      </svg>
      <p className="text-xs text-muted-foreground/60 text-center mt-4">
        Survolez un élément pour voir les dépendances
      </p>
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function EbiosPage() {
  const [stats, setStats] = useState<EbiosStats | null>(null)
  const [biens, setBiens] = useState<BienSupport[]>([])
  const [evenements, setEvenements] = useState<EvenementRedoute[]>([])
  const [sources, setSources] = useState<SourceRisque[]>([])
  const [scenariosStrat, setScenariosStrat] = useState<ScenarioStrategique[]>([])
  const [scenariosOp, setScenariosOp] = useState<ScenarioOperationnel[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [selectedAtelier, setSelectedAtelier] = useState<number | null>(null)

  // Add forms
  const [addSheet, setAddSheet] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState<Record<string, string>>({})

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const [statsData, biensData, erData, srData, ssData, soData] = await Promise.all([
        api<EbiosStats>("/api/ebios/stats"),
        api<BienSupport[]>("/api/ebios/biens-supports"),
        api<EvenementRedoute[]>("/api/ebios/evenements-redoutes"),
        api<SourceRisque[]>("/api/ebios/sources-risques"),
        api<ScenarioStrategique[]>("/api/ebios/scenarios-strategiques"),
        api<ScenarioOperationnel[]>("/api/ebios/scenarios-operationnels"),
      ])
      setStats(statsData)
      setBiens(biensData)
      setEvenements(erData)
      setSources(srData)
      setScenariosStrat(ssData)
      setScenariosOp(soData)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur de chargement")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  function atelierStat(num: number): AtelierStat {
    return stats?.ateliers.find(a => a.num === num) ?? { num, progress: 0, count_actual: 0, count_total: 0 }
  }

  function getEtat(progress: number): string {
    if (progress >= 100) return "Complété"
    if (progress > 0) return "En cours"
    return "Planifié"
  }

  const totalProgress = stats
    ? Math.round(stats.ateliers.reduce((a, b) => a + b.progress, 0) / stats.ateliers.length)
    : 0

  function openAdd(type: string) {
    setForm({})
    setAddSheet(type)
  }

  async function handleAdd() {
    if (!addSheet) return
    setSubmitting(true)
    try {
      if (addSheet === "bien-support") {
        await api("/api/ebios/biens-supports", {
          method: "POST",
          body: { nom: form.nom, type: form.type || null, description: form.description || null, criticite: parseInt(form.criticite || "2") },
        })
      } else if (addSheet === "evenement-redoute") {
        await api("/api/ebios/evenements-redoutes", {
          method: "POST",
          body: {
            nom: form.nom,
            description: form.description || null,
            gravite: parseInt(form.gravite || "2"),
            biens_supports_ids: form.biens_supports_ids || "[]",
          },
        })
      } else if (addSheet === "source-risque") {
        await api("/api/ebios/sources-risques", {
          method: "POST",
          body: { nom: form.nom, type: form.type || null, motivation: form.motivation || null, pertinence: parseInt(form.pertinence || "2") },
        })
      } else if (addSheet === "scenario-strategique") {
        await api("/api/ebios/scenarios-strategiques", {
          method: "POST",
          body: {
            nom: form.nom,
            source_risque_id: form.source_risque_id ? parseInt(form.source_risque_id) : null,
            objectif_vise: form.objectif_vise || null,
            vraisemblance: parseInt(form.vraisemblance || "2"),
            gravite: parseInt(form.gravite || "2"),
          },
        })
      } else if (addSheet === "scenario-operationnel") {
        await api("/api/ebios/scenarios-operationnels", {
          method: "POST",
          body: {
            nom: form.nom,
            mode_operatoire: form.mode_operatoire || null,
            bien_support_id: form.bien_support_id ? parseInt(form.bien_support_id) : null,
            niveau_menace: parseInt(form.niveau_menace || "2"),
            scenario_strategique_id: form.scenario_strategique_id ? parseInt(form.scenario_strategique_id) : null,
          },
        })
      }
      setAddSheet(null)
      await fetchAll()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la création")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(endpoint: string, id: number) {
    if (!confirm("Supprimer cet élément ?")) return
    try {
      await api(`/api/ebios/${endpoint}/${id}`, { method: "DELETE" })
      await fetchAll()
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la suppression")
    }
  }

  const f = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }))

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
        <Button variant="outline" size="sm" onClick={fetchAll}>Réessayer</Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "EBIOS RM" }
      ]} />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Ateliers EBIOS Risk Manager</h2>
          <p className="text-sm text-muted-foreground/60">Méthodologie structurée d&apos;analyse des risques cyber</p>
        </div>
        <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={fetchAll}>
          <RefreshCw className="h-3.5 w-3.5" /> Actualiser
        </Button>
      </div>

      <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
        <div className="flex-1 space-y-1">
          <p className="text-xs font-medium text-muted-foreground/70">Progression globale</p>
          <Progress value={totalProgress} className="h-2" />
        </div>
        <span className="text-lg font-mono font-bold text-primary">{totalProgress}%</span>
      </div>

      <Tabs defaultValue="ateliers">
        <TabsList>
          <TabsTrigger value="ateliers" className="gap-2">
            <BookOpenCheck className="h-4 w-4" /> Ateliers
          </TabsTrigger>
          <TabsTrigger value="cartographie" className="gap-2">
            <Share2 className="h-4 w-4" /> Cartographie
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ateliers" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ATELIER_META.map((a) => {
              const stat = atelierStat(a.num)
              const etat = getEtat(stat.progress)
              return (
                <div
                  key={a.num}
                  onClick={() => setSelectedAtelier(selectedAtelier === a.num ? null : a.num)}
                  className={cn(
                    "rounded-xl border bg-card p-5 cursor-pointer transition-all hover:shadow-md",
                    selectedAtelier === a.num && "ring-1 ring-primary"
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">{a.num}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium">{a.titre}</p>
                        <p className="text-[10px] text-muted-foreground/60">
                          {stat.count_actual}/{stat.count_total} éléments
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={etat === "Complété" ? "low" : etat === "En cours" ? "default" : "outline"}
                      className="text-[10px]"
                    >
                      {etat}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground/70 mb-3">{a.desc}</p>
                  <Progress value={stat.progress} className="h-1.5" />
                </div>
              )
            })}
          </div>

          {/* Atelier Detail Panel */}
          {selectedAtelier === 1 && (
            <div className="space-y-4">
              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold">Biens supports ({biens.length})</h3>
                  <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openAdd("bien-support")}>
                    <Plus className="h-3.5 w-3.5" /> Ajouter
                  </Button>
                </div>
                {biens.length === 0 ? (
                  <p className="text-xs text-muted-foreground/60">Aucun bien support renseigné</p>
                ) : (
                  <div className="space-y-2">
                    {biens.map(b => (
                      <div key={b.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{b.nom}</p>
                          <p className="text-[10px] text-muted-foreground/60">
                            {b.type && `${b.type} · `}Criticité: {b.criticite}
                          </p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete("biens-supports", b.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border bg-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold">Événements redoutés ({evenements.length})</h3>
                  <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openAdd("evenement-redoute")}>
                    <Plus className="h-3.5 w-3.5" /> Ajouter
                  </Button>
                </div>
                {evenements.length === 0 ? (
                  <p className="text-xs text-muted-foreground/60">Aucun événement redouté renseigné</p>
                ) : (
                  <div className="space-y-2">
                    {evenements.map(er => (
                      <div key={er.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{er.nom}</p>
                          <p className="text-[10px] text-muted-foreground/60">Gravité: {er.gravite}</p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete("evenements-redoutes", er.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {selectedAtelier === 2 && (
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Sources de risques ({sources.length})</h3>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openAdd("source-risque")}>
                  <Plus className="h-3.5 w-3.5" /> Ajouter
                </Button>
              </div>
              {sources.length === 0 ? (
                <p className="text-xs text-muted-foreground/60">Aucune source de risque renseignée</p>
              ) : (
                <div className="space-y-2">
                  {sources.map(sr => (
                    <div key={sr.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div>
                        <p className="text-sm font-medium">{sr.nom}</p>
                        <p className="text-[10px] text-muted-foreground/60">
                          {sr.type && `${sr.type} · `}Pertinence: {sr.pertinence}/4
                          {sr.motivation && ` · ${sr.motivation}`}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete("sources-risques", sr.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedAtelier === 3 && (
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Scénarios stratégiques ({scenariosStrat.length})</h3>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openAdd("scenario-strategique")}>
                  <Plus className="h-3.5 w-3.5" /> Ajouter
                </Button>
              </div>
              {scenariosStrat.length === 0 ? (
                <p className="text-xs text-muted-foreground/60">Aucun scénario stratégique renseigné</p>
              ) : (
                <div className="space-y-2">
                  {scenariosStrat.map(ss => {
                    const score = ss.vraisemblance * ss.gravite
                    return (
                      <div key={ss.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{ss.nom}</p>
                          <p className="text-[10px] text-muted-foreground/60">
                            {ss.objectif_vise && `OV: ${ss.objectif_vise} · `}V:{ss.vraisemblance} G:{ss.gravite}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={score >= 12 ? "destructive" : score >= 8 ? "high" : score >= 4 ? "medium" : "low"}
                            className="text-[10px]"
                          >
                            S:{score}
                          </Badge>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete("scenarios-strategiques", ss.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {selectedAtelier === 4 && (
            <div className="rounded-xl border bg-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Scénarios opérationnels ({scenariosOp.length})</h3>
                <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => openAdd("scenario-operationnel")}>
                  <Plus className="h-3.5 w-3.5" /> Ajouter
                </Button>
              </div>
              {scenariosOp.length === 0 ? (
                <p className="text-xs text-muted-foreground/60">Aucun scénario opérationnel renseigné</p>
              ) : (
                <div className="space-y-2">
                  {scenariosOp.map(so => (
                    <div key={so.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{so.nom}</p>
                        <p className="text-[10px] text-muted-foreground/60">
                          Niveau menace: {so.niveau_menace}/4
                          {so.mode_operatoire && ` · ${so.mode_operatoire}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={so.niveau_menace >= 4 ? "destructive" : so.niveau_menace >= 3 ? "high" : "outline"} className="text-[10px]">
                          M:{so.niveau_menace}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete("scenarios-operationnels", so.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedAtelier === 5 && (
            <div className="rounded-xl border bg-card p-5 text-center space-y-3">
              <p className="text-sm font-medium">L&apos;atelier 5 correspond au Plan de Traitement des Risques (PTR)</p>
              <p className="text-xs text-muted-foreground/60">Gérez les actions de traitement dans la section dédiée</p>
              <Button size="sm" className="gap-1.5 text-xs" onClick={() => window.location.href = "/ptr"}>
                Accéder au PTR →
              </Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="cartographie">
          <Cartographie biens={biens} evenements={evenements} />
        </TabsContent>
      </Tabs>

      {/* Add Sheets */}
      <Sheet open={addSheet === "bien-support"} onOpenChange={v => !v && setAddSheet(null)}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Ajouter un bien support</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom <span className="text-destructive">*</span></Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Base Scolarité" value={form.nom || ""} onChange={f("nom")} />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.type || ""} onChange={f("type")}>
                <option value="">Sélectionner...</option>
                <option>Système d&apos;information</option>
                <option>Réseau</option>
                <option>Application</option>
                <option>Données</option>
                <option>Infrastructure</option>
                <option>Personne</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Criticité (1-4)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(n => (
                  <button key={n} onClick={() => setForm(p => ({ ...p, criticite: String(n) }))}
                    className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.criticite === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                  >{n}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={2} placeholder="Description..." value={form.description || ""} onChange={f("description")} />
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleAdd} disabled={submitting || !form.nom}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={addSheet === "evenement-redoute"} onOpenChange={v => !v && setAddSheet(null)}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Ajouter un événement redouté</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom <span className="text-destructive">*</span></Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Fuite de données" value={form.nom || ""} onChange={f("nom")} />
            </div>
            <div className="space-y-2">
              <Label>Gravité (1-4)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(n => (
                  <button key={n} onClick={() => setForm(p => ({ ...p, gravite: String(n) }))}
                    className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.gravite === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                  >{n}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Biens supports associés</Label>
              <div className="space-y-1 max-h-32 overflow-y-auto border rounded-lg p-2">
                {biens.length === 0 ? (
                  <p className="text-xs text-muted-foreground/60">Aucun bien support disponible</p>
                ) : biens.map(b => {
                  const selected: number[] = (() => { try { return JSON.parse(form.biens_supports_ids || "[]") } catch { return [] } })()
                  const isSelected = selected.includes(b.id)
                  return (
                    <label key={b.id} className="flex items-center gap-2 text-sm cursor-pointer p-1 hover:bg-muted/30 rounded">
                      <input type="checkbox" checked={isSelected} onChange={() => {
                        const next = isSelected ? selected.filter(id => id !== b.id) : [...selected, b.id]
                        setForm(p => ({ ...p, biens_supports_ids: JSON.stringify(next) }))
                      }} />
                      {b.nom}
                    </label>
                  )
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={2} placeholder="Description..." value={form.description || ""} onChange={f("description")} />
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleAdd} disabled={submitting || !form.nom}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={addSheet === "source-risque"} onOpenChange={v => !v && setAddSheet(null)}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Ajouter une source de risque</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom <span className="text-destructive">*</span></Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Cybercriminel externe" value={form.nom || ""} onChange={f("nom")} />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.type || ""} onChange={f("type")}>
                <option value="">Sélectionner...</option>
                <option>Cybercriminel externe</option>
                <option>Hacktiviste</option>
                <option>État / service de renseignement</option>
                <option>Concurrent</option>
                <option>Employé malveillant</option>
                <option>Prestataire / fournisseur</option>
                <option>Utilisateur non malveillant</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Motivation</Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Gain financier" value={form.motivation || ""} onChange={f("motivation")} />
            </div>
            <div className="space-y-2">
              <Label>Pertinence (1-4)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(n => (
                  <button key={n} onClick={() => setForm(p => ({ ...p, pertinence: String(n) }))}
                    className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.pertinence === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                  >{n}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleAdd} disabled={submitting || !form.nom}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={addSheet === "scenario-strategique"} onOpenChange={v => !v && setAddSheet(null)}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Ajouter un scénario stratégique</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom <span className="text-destructive">*</span></Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Exfiltration via phishing" value={form.nom || ""} onChange={f("nom")} />
            </div>
            <div className="space-y-2">
              <Label>Source de risque</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.source_risque_id || ""} onChange={f("source_risque_id")}>
                <option value="">Sélectionner...</option>
                {sources.map(sr => <option key={sr.id} value={sr.id}>{sr.nom}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Objectif visé</Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Vol de données" value={form.objectif_vise || ""} onChange={f("objectif_vise")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Vraisemblance (1-4)</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(n => (
                    <button key={n} onClick={() => setForm(p => ({ ...p, vraisemblance: String(n) }))}
                      className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.vraisemblance === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                    >{n}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Gravité (1-4)</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map(n => (
                    <button key={n} onClick={() => setForm(p => ({ ...p, gravite: String(n) }))}
                      className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.gravite === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                    >{n}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleAdd} disabled={submitting || !form.nom}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={addSheet === "scenario-operationnel"} onOpenChange={v => !v && setAddSheet(null)}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Ajouter un scénario opérationnel</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom <span className="text-destructive">*</span></Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Spear phishing via email" value={form.nom || ""} onChange={f("nom")} />
            </div>
            <div className="space-y-2">
              <Label>Scénario stratégique parent</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.scenario_strategique_id || ""} onChange={f("scenario_strategique_id")}>
                <option value="">Sélectionner...</option>
                {scenariosStrat.map(ss => <option key={ss.id} value={ss.id}>{ss.nom}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Bien support ciblé</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.bien_support_id || ""} onChange={f("bien_support_id")}>
                <option value="">Sélectionner...</option>
                {biens.map(b => <option key={b.id} value={b.id}>{b.nom}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Mode opératoire</Label>
              <Textarea rows={2} placeholder="Description du mode opératoire..." value={form.mode_operatoire || ""} onChange={f("mode_operatoire")} />
            </div>
            <div className="space-y-2">
              <Label>Niveau de menace (1-4)</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(n => (
                  <button key={n} onClick={() => setForm(p => ({ ...p, niveau_menace: String(n) }))}
                    className={cn("flex-1 h-9 rounded-md text-xs font-medium transition-all", form.niveau_menace === String(n) ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80")}
                  >{n}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleAdd} disabled={submitting || !form.nom}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null} Créer
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
