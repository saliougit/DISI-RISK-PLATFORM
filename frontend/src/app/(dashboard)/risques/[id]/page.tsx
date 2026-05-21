"use client"

import { ArrowLeft, AlertTriangle, Edit3, Trash2, Download, History, Paperclip } from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const risqueData = {
  id: 1,
  nom: "Exfiltration de données étudiants",
  source: "Cybercriminel externe",
  actif: "Base de données étudiants",
  atelier: "Atelier 4 — Scénarios opérationnels",
  vraisemblance: 3,
  impact: 4,
  niveau: "Critique",
  statut: "En cours",
  traitement: "Réduction",
  responsable: "RSSI / DISI",
  description: "Vol massif de données académiques et personnelles des étudiants via exploitation d'une vulnérabilité de la base de données centralisée. Impact potentiel: 100 000+ enregistrements compromis.",
  mesures: "Chiffrement des données au repos et en transit. Authentification MFA sur tous les accès BDD. Audit hebdomadaire des logs d'accès.",
  date_creation: "07/05/2026",
  risque_residuel: { v: 1, i: 2, niveau: "Faible" },
}

const historique = [
  { date: "15/05/2026", user: "RSSI — DISI", champ: "Statut", ancien: "À traiter", nouveau: "En cours" },
  { date: "12/05/2026", user: "Admin DISI", champ: "Vraisemblance", ancien: "4", nouveau: "3" },
  { date: "07/05/2026", user: "RSSI — DISI", champ: "Création", ancien: "-", nouveau: "Risque créé" },
]

export default function RisqueDetailPage() {
  const router = useRouter()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight">{risqueData.nom}</h2>
              <Badge variant="critical">{risqueData.niveau}</Badge>
            </div>
            <p className="text-muted-foreground">{risqueData.source} · {risqueData.actif}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1"><Edit3 className="h-4 w-4" /> Modifier</Button>
          <Button variant="outline" size="sm" className="gap-1 text-destructive"><Trash2 className="h-4 w-4" /> Supprimer</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{risqueData.description}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mesures de traitement</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium">Risque résiduel après traitement</p>
                  <Badge variant={risqueData.risque_residuel.niveau === "Faible" ? "low" : "medium"}>
                    {risqueData.risque_residuel.niveau}
                  </Badge>
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground">
                  <span>Vraisemblance: {risqueData.risque_residuel.v}/4</span>
                  <span>Impact: {risqueData.risque_residuel.i}/4</span>
                  <span>Score: {risqueData.risque_residuel.v * risqueData.risque_residuel.i}</span>
                </div>
              </div>
              <p className="text-sm">{risqueData.mesures}</p>
            </CardContent>
          </Card>

          <Tabs defaultValue="historique">
            <TabsList>
              <TabsTrigger value="actions" className="gap-1"><AlertTriangle className="h-4 w-4" /> Actions PTR</TabsTrigger>
              <TabsTrigger value="historique" className="gap-1"><History className="h-4 w-4" /> Historique</TabsTrigger>
              <TabsTrigger value="pieces" className="gap-1"><Paperclip className="h-4 w-4" /> Pièces jointes</TabsTrigger>
            </TabsList>

            <TabsContent value="actions">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {[
                      { action: "Chiffrement base de données", responsable: "RSSI", date: "30/06/2026", statut: "En cours" },
                    ].map((a, i) => (
                      <div key={i} className="flex items-center justify-between rounded border p-3">
                        <div>
                          <p className="text-sm">{a.action}</p>
                          <p className="text-xs text-muted-foreground">{a.responsable} · {a.date}</p>
                        </div>
                        <Badge>{a.statut}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="historique">
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {historique.map((h, i) => (
                      <div key={i} className="flex items-start gap-3 rounded border p-3">
                        <History className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <p className="text-sm font-medium">{h.champ}</p>
                            <span className="text-xs text-muted-foreground">{h.date}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">par {h.user}</p>
                          {h.ancien !== "-" && (
                            <p className="text-xs text-muted-foreground mt-1">
                              <span className="line-through">{h.ancien}</span>
                              {" → "}
                              <span className="font-medium">{h.nouveau}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="pieces">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-center rounded-lg border-2 border-dashed p-8">
                    <div className="text-center">
                      <Paperclip className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">Glissez des fichiers ou cliquez pour ajouter</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, images — 10MB max</p>
                      <Button variant="outline" size="sm" className="mt-3">Ajouter un fichier</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Atelier</span>
                <span>{risqueData.atelier}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vraisemblance</span>
                <span>{risqueData.vraisemblance}/4</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Impact</span>
                <span>{risqueData.impact}/4</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Traitement</span>
                <span>{risqueData.traitement}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Responsable</span>
                <span>{risqueData.responsable}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Créé le</span>
                <span>{risqueData.date_creation}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Actions rapides</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2">
                <Edit3 className="h-4 w-4" /> Planifier une action
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2">
                <Download className="h-4 w-4" /> Exporter la fiche
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
