"use client"

import { ArrowLeft, Bug, Clock, CheckCircle2, MessageCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

const incident = {
  id: 1,
  titre: "Défacement page d'accueil ENT",
  type: "Défacement",
  gravite: "Critique",
  statut: "Résolu",
  actif: "Plateforme pédagogique",
  date: "10/05/2026",
  description: "La page d'accueil de l'Environnement Numérique de Travail (ENT) a été défigurée avec un message revendicatif. L'incident a été détecté à 08h30 par l'équipe technique.",
  risque_lie: "Compromission plateforme e-learning",
  lecons: "Durcir la configuration du CMS, mettre en place une surveillance d'intégrité des fichiers, revoir les droits d'accès administrateur.",
}

const timeline = [
  { date: "10/05 08:30", action: "Détection par équipe technique", auteur: "Équipe DISI" },
  { date: "10/05 08:45", action: "Mise hors ligne de la page compromise", auteur: "Admin réseau" },
  { date: "10/05 09:15", action: "Analyse forensique initiale — identification de la vulnérabilité", auteur: "RSSI" },
  { date: "10/05 11:00", action: "Restauration depuis sauvegarde propre", auteur: "Admin système" },
  { date: "10/05 14:00", action: "Déploiement du correctif de sécurité", auteur: "Admin système" },
  { date: "10/05 16:30", action: "Retour en production — incident résolu", auteur: "RSSI" },
]

export default function IncidentDetailPage() {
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
              <h2 className="text-2xl font-bold tracking-tight">{incident.titre}</h2>
              <Badge variant={incident.gravite === "Critique" ? "critical" : incident.gravite === "Élevée" ? "high" : "medium"}>
                {incident.gravite}
              </Badge>
              <Badge variant={incident.statut === "Résolu" ? "low" : "default"}>{incident.statut}</Badge>
            </div>
            <p className="text-muted-foreground">{incident.type} · {incident.actif} · {incident.date}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Description</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm">{incident.description}</p>
              <div className="mt-3 rounded-lg bg-muted p-3">
                <p className="text-xs text-muted-foreground">Risque lié</p>
                <p className="text-sm font-medium">{incident.risque_lie}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
              <CardDescription>Chronologie des actions menées</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {timeline.map((t, i) => (
                  <div key={i} className="flex gap-4 pb-4 relative">
                    <div className="flex flex-col items-center">
                      <div className={`rounded-full p-1 ${
                        i === timeline.length - 1 ? "bg-green-500" : "bg-primary"
                      }`}>
                        {i === timeline.length - 1
                          ? <CheckCircle2 className="h-4 w-4 text-white" />
                          : <Clock className="h-4 w-4 text-white" />
                        }
                      </div>
                      {i < timeline.length - 1 && (
                        <div className="w-px flex-1 bg-border mt-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex justify-between">
                        <p className="text-sm font-medium">{t.action}</p>
                        <span className="text-xs text-muted-foreground">{t.date}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{t.auteur}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Leçons apprises</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-3">
                <MessageCircle className="h-4 w-4 text-primary mt-0.5" />
                <p className="text-sm">{incident.lecons}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type</span>
                <span>{incident.type}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Actif affecté</span>
                <span>{incident.actif}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span>{incident.date}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Statut</span>
                <span>{incident.statut}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
