"use client"

import { Users, UserPlus, Shield, Lock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumb } from "@/components/shared/breadcrumb"

const utilisateurs = [
  { nom: "RSSI — DISI/UCAD", email: "rssi@disi.ucad.sn", role: "RSSI", mfa: true, actif: true },
  { nom: "Administrateur DISI", email: "admin@disi.ucad.sn", role: "Admin", mfa: true, actif: true },
  { nom: "Consultant SSI", email: "consultant@disi.ucad.sn", role: "Consultant", mfa: false, actif: true },
]

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Administration" }
      ]} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Administration</h2>
          <p className="text-muted-foreground">Gestion des utilisateurs et de la sécurité de la plateforme</p>
        </div>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" /> Ajouter un utilisateur
        </Button>
      </div>

      <Tabs defaultValue="utilisateurs">
        <TabsList>
          <TabsTrigger value="utilisateurs" className="gap-2">
            <Users className="h-4 w-4" /> Utilisateurs
          </TabsTrigger>
          <TabsTrigger value="securite" className="gap-2">
            <Shield className="h-4 w-4" /> Sécurité
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <Lock className="h-4 w-4" /> Journal
          </TabsTrigger>
        </TabsList>

        <TabsContent value="utilisateurs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gestion des utilisateurs</CardTitle>
              <CardDescription>Matrice des droits RBAC</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Utilisateur</th>
                      <th className="text-left p-3 text-xs font-medium text-muted-foreground">Rôle</th>
                      <th className="text-center p-3 text-xs font-medium text-muted-foreground">MFA</th>
                      <th className="text-center p-3 text-xs font-medium text-muted-foreground">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {utilisateurs.map((u, i) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="text-xs">{u.nom.split(" ").map(n => n[0]).join("").slice(0, 2)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{u.nom}</p>
                              <p className="text-xs text-muted-foreground">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge variant={u.role === "Admin" ? "default" : u.role === "RSSI" ? "secondary" : "outline"}>
                            {u.role}
                          </Badge>
                        </td>
                        <td className="p-3 text-center">
                          {u.mfa ? (
                            <Badge variant="low" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Activé</Badge>
                          ) : (
                            <Badge variant="outline">Désactivé</Badge>
                          )}
                        </td>
                        <td className="p-3 text-center">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                            u.actif ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground"
                          }`}>
                            {u.actif ? "Actif" : "Inactif"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="securite">
          <Card>
            <CardHeader>
              <CardTitle>Paramètres de sécurité</CardTitle>
              <CardDescription>Configuration de la sécurité de la plateforme</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Expiration des sessions</p>
                  <p className="text-xs text-muted-foreground">30 minutes d&apos;inactivité</p>
                </div>
                <Badge variant="outline">Configuré</Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="text-sm font-medium">Blocage après échecs</p>
                  <p className="text-xs text-muted-foreground">3 échecs consécutifs → 15min de blocage</p>
                </div>
                <Badge variant="outline">Configuré</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Journal des connexions</CardTitle>
              <CardDescription>Historique des tentatives de connexion</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground text-center py-8">
                    Journal de connexions disponible prochainement.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
