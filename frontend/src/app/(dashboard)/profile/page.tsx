"use client"

import { useState } from "react"
import { User, Shield, Smartphone, Key, History, CheckCircle2, XCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"import { Breadcrumb } from \"@/components/shared/breadcrumb\"
export default function ProfilePage() {
  const [mfaEnabled, setMfaEnabled] = useState(true)

  return (
    <div className="space-y-6">      <Breadcrumb items={[
        { label: \"Tableaux de bord\", href: \"/dashboard\" },
        { label: \"Mon profil\" }
      ]} />      <div>
        <h2 className="text-2xl font-bold tracking-tight">Mon profil</h2>
        <p className="text-muted-foreground">Gérez vos informations personnelles et la sécurité de votre compte</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6 text-center">
            <Avatar className="h-20 w-20 mx-auto mb-4">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">RS</AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold">RSSI — DISI/UCAD</h3>
            <p className="text-sm text-muted-foreground">rssi@disi.ucad.sn</p>
            <Badge className="mt-2">RSSI</Badge>
            <Separator className="my-4" />
            <div className="space-y-2 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Membre depuis</span>
                <span>Janvier 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Dernière connexion</span>
                <span>18/05/2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Statut</span>
                <span className="text-green-500 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Actif</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="infos">
            <TabsList>
              <TabsTrigger value="infos" className="gap-2"><User className="h-4 w-4" /> Informations</TabsTrigger>
              <TabsTrigger value="securite" className="gap-2"><Shield className="h-4 w-4" /> Sécurité</TabsTrigger>
              <TabsTrigger value="historique" className="gap-2"><History className="h-4 w-4" /> Connexions</TabsTrigger>
            </TabsList>

            <TabsContent value="infos" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Informations personnelles</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Nom complet</Label>
                      <Input defaultValue="RSSI — DISI/UCAD" />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input defaultValue="rssi@disi.ucad.sn" />
                    </div>
                  </div>
                  <Button>Enregistrer</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="securite" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Authentification multi-facteurs (MFA)</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Application TOTP</p>
                        <p className="text-xs text-muted-foreground">Google Authenticator, Authy</p>
                      </div>
                    </div>
                    <Button
                      variant={mfaEnabled ? "outline" : "default"}
                      onClick={() => setMfaEnabled(!mfaEnabled)}
                    >
                      {mfaEnabled ? "Désactiver" : "Activer"}
                    </Button>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Key className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Changer le mot de passe</p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Input type="password" placeholder="Mot de passe actuel" />
                      <Input type="password" placeholder="Nouveau mot de passe" />
                      <Input type="password" placeholder="Confirmer le mot de passe" />
                      <Button>Mettre à jour</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="historique">
              <Card>
                <CardHeader><CardTitle>Journal des connexions</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { date: "18/05/2026 08:30:12", ip: "192.168.1.100", resultat: "Succès" },
                      { date: "17/05/2026 17:45:33", ip: "192.168.1.100", resultat: "Succès" },
                      { date: "17/05/2026 08:12:05", ip: "10.0.0.45", resultat: "Succès" },
                      { date: "16/05/2026 14:30:00", ip: "192.168.1.100", resultat: "Succès" },
                      { date: "15/05/2026 09:15:22", ip: "192.168.1.100", resultat: "Succès" },
                    ].map((c, i) => (
                      <div key={i} className="flex items-center justify-between rounded border p-3">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                          <div>
                            <p className="text-sm">{c.date}</p>
                            <p className="text-xs text-muted-foreground">IP: {c.ip}</p>
                          </div>
                        </div>
                        <Badge variant="low">{c.resultat}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
