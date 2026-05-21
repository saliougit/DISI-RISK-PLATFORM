"use client"

import { useState } from "react"
import { Clock, Plus, RefreshCw, TrendingDown, TrendingUp, Minus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { useDataTablePagination, PaginationFooter } from "@/components/shared/data-table-pagination"
import { cn } from "@/lib/utils"

const allActions = [
  { risque: "Exfiltration de données étudiants", mesure: "Chiffrement BDD + MFA accès", resp: "RSSI / DISI", date: "30/06/2026", statut: "En cours", retard: false },
  { risque: "Phishing ciblé vers le personnel DISI", mesure: "Campagne sensibilisation + MFA", resp: "RSSI / DISI", date: "15/07/2026", statut: "Planifiée", retard: false },
  { risque: "Attaque DDoS sur services en ligne", mesure: "Solution anti-DDoS + surcapacité", resp: "RSSI / DISI", date: "01/06/2026", statut: "En cours", retard: true },
  { risque: "Intrusion via BYOD", mesure: "Politique BYOD + solution NAC", resp: "Direction DISI", date: "30/08/2026", statut: "Planifiée", retard: false },
  { risque: "Absence procédure gestion incidents", mesure: "Rédiger procédure PSIRT", resp: "Direction DISI", date: "15/05/2026", statut: "En cours", retard: true },
  { risque: "PSSI obsolete", mesure: "Révision complète PSSI", resp: "Direction DISI", date: "31/07/2026", statut: "En cours", retard: false },
  { risque: "Compromission plateforme e-learning", mesure: "Audit sécurité + correctifs", resp: "RSSI / DISI", date: "15/08/2026", statut: "Planifiée", retard: false },
  { risque: "Ransomware poste administratif", mesure: "Solution anti-ransomware + backups", resp: "Admin réseau", date: "01/09/2026", statut: "Planifiée", retard: false },
]

export default function PtrPage() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleRefresh = async () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => setIsLoading(false), 1000)
  }

  const [{ currentPage, pageSize, totalPages, startIndex, endIndex, currentItems }, { setCurrentPage, setPageSize }] = useDataTablePagination({
    items: allActions,
    defaultPageSize: 5,
  })

  const enRetard = allActions.filter(a => a.retard).length
  const enCours = allActions.filter(a => a.statut === "En cours").length

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Plan de traitement" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Plan de Traitement des Risques</h2>
          <p className="text-sm text-muted-foreground/60">{allActions.length} actions planifiées</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" className="gap-1.5 text-xs rounded-lg" variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={cn("h-3.5 w-3.5", isLoading && "animate-spin")} />
            <span>Actualiser</span>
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
              <Label>Risque associé</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                {allActions.map(a => <option key={a.risque}>{a.risque}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Mesure de traitement</Label>
              <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Responsable</Label>
                <input className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div className="space-y-2">
                <Label>Échéance</Label>
                <input type="date" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </div>
            </div>
            <Textarea rows={3} placeholder="Description de l'action..." />
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1">Créer</Button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-bold text-primary">{allActions.length}</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">Actions totales</p>
            <p className="text-lg font-semibold">Plan de traitement</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">En cours</p>
            <p className="text-lg font-semibold">{enCours} actions</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
            <Clock className="h-4 w-4 text-destructive" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground/60">En retard</p>
            <p className="text-lg font-semibold text-destructive">{enRetard} actions</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 space-y-1">
            <p className="text-xs font-medium text-muted-foreground/70">Avancement global</p>
            <Progress value={33} className="h-2" />
          </div>
          <span className="text-2xl font-bold text-primary font-mono">33%</span>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <h3 className="text-sm font-semibold mb-4">Risque résiduel — Comparatif</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { risque: "Exfiltration données", initial: 16, residuel: 9, reduction: "44%" },
            { risque: "Phishing ciblé", initial: 12, residuel: 6, reduction: "50%" },
            { risque: "Attaque DDoS", initial: 12, residuel: 8, reduction: "33%" },
            { risque: "Ransomware", initial: 15, residuel: 10, reduction: "33%" },
          ].map((r, i) => (
            <div key={i} className="rounded-lg border p-4 space-y-3">
              <p className="text-xs font-medium">{r.risque}</p>
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground/60">
                    <span>Initial: {r.initial}</span>
                    <span>Résiduel: {r.residuel}</span>
                  </div>
                  <div className="flex gap-1 items-center">
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full bg-destructive rounded-full" style={{width: `${(r.initial / 25) * 100}%`}} />
                    </div>
                    <TrendingDown className="h-3.5 w-3.5 text-green-500" />
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{width: `${(r.residuel / 25) * 100}%`}} />
                    </div>
                  </div>
                </div>
                <span className="text-xs font-mono text-green-600 font-bold">{r.reduction}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {currentItems.map((a, i) => (
          <div key={i} className="rounded-xl border bg-card p-4 hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{a.risque}</p>
                {a.retard && <Badge variant="destructive" className="text-[10px] gap-1"><Clock className="h-3 w-3" /> Dépassé</Badge>}
              </div>
              <Badge variant={a.statut === "Terminée" ? "low" : a.statut === "En cours" ? "default" : "outline"} className="text-[10px]">{a.statut}</Badge>
            </div>
            <p className="text-xs text-muted-foreground/70 mb-1">{a.mesure}</p>
            <div className="flex gap-4 text-[10px] text-muted-foreground/50">
              <span>Resp: {a.resp}</span>
              <span>Échéance: {a.date}</span>
            </div>
          </div>
        ))}
      </div>

      <PaginationFooter
        totalItems={allActions.length}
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
