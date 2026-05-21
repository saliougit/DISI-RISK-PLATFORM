"use client"

import { useState } from "react"
import { BookOpenCheck, ArrowRight, Plus, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"

const ateliers = [
  { num: 1, titre: "Cadrage et socle de sécurité", desc: "Périmètre, biens supports, événements redoutés", etat: "Complété", progress: 100, count: "3/3" },
  { num: 2, titre: "Sources de risques et objectifs visés", desc: "Identification et caractérisation des SR/OV", etat: "Complété", progress: 100, count: "5/5" },
  { num: 3, titre: "Scénarios stratégiques", desc: "Construction des scénarios, cotation vraisemblance", etat: "En cours", progress: 65, count: "4/6" },
  { num: 4, titre: "Scénarios opérationnels", desc: "Modes opératoires, chemins d'attaque", etat: "Planifié", progress: 0, count: "0/4" },
  { num: 5, titre: "Plan de traitement des risques", desc: "Mesures, responsables, délais", etat: "Planifié", progress: 0, count: "0/8" },
]

const scenarios = [
  { risque: "Exfiltration de données étudiants", sr: "Cybercriminel externe", ov: "Vol de données", vraisemblance: 3, gravite: 4 },
  { risque: "Phishing ciblé vers le personnel DISI", sr: "Cybercriminel externe", ov: "Compromission identifiants", vraisemblance: 4, gravite: 3 },
  { risque: "Attaque DDoS sur services en ligne", sr: "Hacktiviste", ov: "Indisponibilité services", vraisemblance: 3, gravite: 3 },
]

const biensSupports = [
  { id: "BS1", nom: "Base Scolarité" },
  { id: "BS2", nom: "Messagerie" },
  { id: "BS3", nom: "Portail web" },
  { id: "BS4", nom: "Réseau LAN" },
  { id: "BS5", nom: "Serveurs fichiers" },
]

const evenementsRedoutes = [
  { id: "ER1", nom: "Fuite de données", bs: ["BS1", "BS5"] },
  { id: "ER2", nom: "Indisponibilité SI", bs: ["BS2", "BS3", "BS4"] },
  { id: "ER3", nom: "Compromission comptes", bs: ["BS2"] },
  { id: "ER4", nom: "Chiffrement données", bs: ["BS5"] },
]

function Cartographie() {
  const [hovered, setHovered] = useState<string | null>(null)

  const bsX = 120
  const erX = 500
  const bsSpacing = 100
  const erSpacing = 100

  return (
    <div className="rounded-xl border bg-card p-6 overflow-x-auto">
      <div className="text-sm font-semibold mb-6">Cartographie des dépendances — Biens supports ↔ Événements redoutés</div>
      <svg width="650" height="500" className="w-full max-w-2xl mx-auto">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="hsl(210 65% 38% / 0.3)" />
          </marker>
        </defs>

        {evenementsRedoutes.flatMap(er =>
          er.bs.map(bsId => {
            const bs = biensSupports.find(b => b.id === bsId)
            const bsIdx = biensSupports.indexOf(bs!)
            const erIdx = evenementsRedoutes.indexOf(er)
            const isHovered = hovered === bsId || hovered === er.id
            return (
              <line
                key={`${er.id}-${bsId}`}
                x1={bsX + 60} y1={60 + bsIdx * bsSpacing}
                x2={erX} y2={60 + erIdx * erSpacing}
                stroke={isHovered ? "hsl(210 65% 38%)" : "hsl(210 65% 38% / 0.2)"}
                strokeWidth={isHovered ? 2 : 1}
                markerEnd="url(#arrow)"
              />
            )
          })
        )}

        {biensSupports.map((bs, i) => (
          <g key={bs.id} onMouseEnter={() => setHovered(bs.id)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
            <rect x={bsX} y={40 + i * bsSpacing} width="120" height="40" rx="8"
              fill={hovered === bs.id ? "hsl(210 65% 38%)" : "hsl(210 65% 38% / 0.1)"}
              stroke="hsl(210 65% 38% / 0.3)" strokeWidth="1" />
            <text x={bsX + 60} y={64 + i * bsSpacing} textAnchor="middle"
              fill={hovered === bs.id ? "white" : "currentColor"} fontSize="12" fontWeight="500">
              {bs.nom}
            </text>
          </g>
        ))}

        <text x={bsX + 60} y={20} textAnchor="middle" fontSize="11" fill="hsl(210 65% 38%)" fontWeight="600">
          BIENS SUPPORTS
        </text>

        {evenementsRedoutes.map((er, i) => (
          <g key={er.id} onMouseEnter={() => setHovered(er.id)} onMouseLeave={() => setHovered(null)} className="cursor-pointer">
            <rect x={erX} y={40 + i * erSpacing} width="150" height="40" rx="8"
              fill={hovered === er.id ? "hsl(0 84% 60%)" : "hsl(0 84% 60% / 0.1)"}
              stroke="hsl(0 84% 60% / 0.3)" strokeWidth="1" />
            <text x={erX + 75} y={64 + i * erSpacing} textAnchor="middle"
              fill={hovered === er.id ? "white" : "currentColor"} fontSize="12" fontWeight="500">
              {er.nom}
            </text>
          </g>
        ))}

        <text x={erX + 75} y={20} textAnchor="middle" fontSize="11" fill="hsl(0 84% 60%)" fontWeight="600">
          ÉVÉNEMENTS REDOUTÉS
        </text>
      </svg>
      <p className="text-xs text-muted-foreground/60 text-center mt-4">
        Survolez un bien support ou un événement redouté pour voir les dépendances
      </p>
    </div>
  )
}

export default function EbiosPage() {
  const [selectedAtelier, setSelectedAtelier] = useState<number | null>(null)
  const totalProgress = Math.round(ateliers.reduce((a, b) => a + b.progress, 0) / ateliers.length)

  return (
    <div className="space-y-8">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "EBIOS" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Ateliers EBIOS Risk Manager</h2>
          <p className="text-sm text-muted-foreground/60">Méthodologie structurée d&apos;analyse des risques</p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button size="sm" className="gap-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Nouvelle session</Button>
          </SheetTrigger>
          <SheetContent preventOutsideClose className="flex flex-col">
            <SheetHeader>
              <SheetTitle>Nouvelle session EBIOS</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="space-y-2">
                <Label>Nom de la session</Label>
                <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Atelier 4 — juin 2026" />
              </div>
              <div className="space-y-2">
                <Label>Atelier concerné</Label>
                <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                  {ateliers.map(a => <option key={a.num}>Atelier {a.num} — {a.titre}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea rows={4} placeholder="Observations, participants, décisions..." />
              </div>
            </div>
            <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
              <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
              <Button className="flex-1">Créer</Button>
            </div>
          </SheetContent>
        </Sheet>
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
          <TabsTrigger value="ateliers" className="gap-2"><BookOpenCheck className="h-4 w-4" /> Ateliers</TabsTrigger>
          <TabsTrigger value="cartographie" className="gap-2"><Share2 className="h-4 w-4" /> Cartographie</TabsTrigger>
        </TabsList>

        <TabsContent value="ateliers" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ateliers.map((a) => (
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
                      <p className="text-[10px] text-muted-foreground/60">{a.count} activités</p>
                    </div>
                  </div>
                  <Badge variant={a.etat === "Complété" ? "low" : a.etat === "En cours" ? "default" : "outline"} className="text-[10px]">
                    {a.etat}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground/70 mb-3">{a.desc}</p>
                <Progress value={a.progress} className="h-1.5" />
              </div>
            ))}
          </div>

          {selectedAtelier && (
            <div className="rounded-xl border bg-card p-6">
              <h3 className="text-sm font-semibold mb-4">Scénarios — Atelier {selectedAtelier}</h3>
              <div className="space-y-3">
                {scenarios.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{s.risque}</p>
                      <p className="text-xs text-muted-foreground/60">{s.sr} → {s.ov}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground/60">
                      <span>V:{s.vraisemblance}</span>
                      <span>G:{s.gravite}</span>
                      <Badge variant={s.vraisemblance * s.gravite >= 12 ? "critical" : s.vraisemblance * s.gravite >= 8 ? "high" : "medium"} className="text-[10px]">
                        S:{s.vraisemblance * s.gravite}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="cartographie">
          <Cartographie />
        </TabsContent>
      </Tabs>
    </div>
  )
}
