"use client"

import { useState } from "react"
import { Plus, Bug, Clock, CheckCircle2, RefreshCw, History } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useDataTablePagination, PaginationFooter } from "@/components/shared/data-table-pagination"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { cn } from "@/lib/utils"

const allIncidents = [
  { id: 1, titre: "Tentative de phishing signalée", type: "Phishing", gravite: "Moyenne", date: "15/05", statut: "En cours" },
  { id: 2, titre: "Connexion suspecte depuis IP étrangère", type: "Intrusion", gravite: "Élevée", date: "12/05", statut: "Ouvert" },
  { id: 3, titre: "Défacement page d'accueil ENT", type: "Défacement", gravite: "Critique", date: "10/05", statut: "Résolu" },
  { id: 4, titre: "Ralentissement réseau inhabituel", type: "DDoS", gravite: "Moyenne", date: "08/05", statut: "Résolu" },
  { id: 5, titre: "Perte de données sur poste administratif", type: "BYOD", gravite: "Élevée", date: "05/05", statut: "En cours" },
  { id: 6, titre: "Scan de ports détecté", type: "Intrusion", gravite: "Faible", date: "03/05", statut: "Résolu" },
  { id: 7, titre: "Email frauduleux direction", type: "Phishing", gravite: "Élevée", date: "01/05", statut: "Ouvert" },
]

const timeline = [
  { date: "10/05 08:30", action: "Détection par équipe technique", auteur: "Équipe DISI" },
  { date: "10/05 08:45", action: "Mise hors ligne de la page", auteur: "Admin réseau" },
  { date: "10/05 09:15", action: "Analyse forensique initiale", auteur: "RSSI" },
  { date: "10/05 11:00", action: "Restauration depuis sauvegarde", auteur: "Admin sys." },
  { date: "10/05 14:00", action: "Déploiement du correctif", auteur: "Admin sys." },
  { date: "10/05 16:30", action: "Retour en production", auteur: "RSSI" },
]

function SignalerDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [gravite, setGravite] = useState("")

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent preventOutsideClose className="flex flex-col">
        <SheetHeader><SheetTitle>Signaler un incident</SheetTitle></SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="space-y-2">
            <Label>Titre <span className="text-destructive">*</span></Label>
            <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" placeholder="Ex: Tentative de phishing" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option>Ransomware</option><option>Phishing</option><option>DDoS</option>
                <option>BYOD</option><option>Intrusion</option><option>Fuite</option><option>Autre</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label>Actif affecté</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                <option>BD Étudiants</option><option>Messagerie</option><option>Réseau</option>
                <option>Plateforme</option><option>Poste de travail</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Gravité</Label>
            <div className="flex gap-2">
              {["Faible","Moyenne","Élevée","Critique"].map((g) => (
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
            <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
              <option>Aucun</option>
              <option>Exfiltration de données</option>
              <option>Phishing ciblé</option>
              <option>Attaque DDoS</option>
              <option>Intrusion BYOD</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Description <span className="text-destructive">*</span></Label>
            <Textarea rows={4} placeholder="Décrivez l'incident..." />
          </div>
        </div>
        <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
          <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
          <Button className="flex-1">Signaler</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function IncidentsPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleRefresh = async () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => setIsLoading(false), 1000)
  }

  const [{ currentPage, pageSize, totalPages, startIndex, endIndex, currentItems }, { setCurrentPage, setPageSize }] = useDataTablePagination({
    items: allIncidents,
    defaultPageSize: 5,
  })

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
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
            <span>Actualiser</span>
          </Button>
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" onClick={() => setDrawerOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Signaler
          </Button>
        </div>
      </div>

      <SignalerDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
            <Bug className="h-4 w-4 text-destructive" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Ouverts</p>
            <p className="text-lg font-semibold text-destructive">{allIncidents.filter(i => i.statut === "Ouvert").length}</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">En cours</p>
            <p className="text-lg font-semibold text-primary">{allIncidents.filter(i => i.statut === "En cours").length}</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Résolus</p>
            <p className="text-lg font-semibold text-green-500">{allIncidents.filter(i => i.statut === "Résolu").length}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card overflow-hidden space-y-2 p-4">
        {currentItems.map((inc) => (
          <div
            key={inc.id}
            onClick={() => setSelected(selected === inc.id ? null : inc.id)}
            className={cn(
              "flex items-center gap-4 px-4 py-3 transition-colors cursor-pointer hover:bg-muted/30 border rounded-lg",
              selected === inc.id && "bg-muted/50"
            )}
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
              <p className="text-xs text-muted-foreground/60">{inc.type} · {inc.date}</p>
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
        totalItems={allIncidents.length}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        startIndex={startIndex}
        endIndex={endIndex}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {selected === 3 && (
        <div className="rounded-xl border bg-card p-6 animate-in slide-in-from-bottom-2">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <History className="h-4 w-4" />
            Timeline — Défacement ENT
          </h3>
          <div className="space-y-0">
            {timeline.map((t, i) => (
              <div key={i} className="flex gap-4 pb-4 relative">
                <div className="flex flex-col items-center">
                  <div className={cn("rounded-full p-0.5", i === timeline.length - 1 ? "bg-green-500" : "bg-primary")}>
                    {i === timeline.length - 1 ? <CheckCircle2 className="h-3 w-3 text-white" /> : <Clock className="h-3 w-3 text-white" />}
                  </div>
                  {i < timeline.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium">{t.action}</p>
                  <p className="text-[10px] text-muted-foreground/60">{t.date} · {t.auteur}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
