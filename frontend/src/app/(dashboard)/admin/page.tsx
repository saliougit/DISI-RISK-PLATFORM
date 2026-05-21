"use client"

import { useState, useEffect } from "react"
import { Users, UserPlus, Shield, Lock, Loader2, AlertTriangle, CheckCircle2, XCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from "@/components/ui/sheet"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { api } from "@/lib/api"

interface Utilisateur {
  id: number
  nom: string
  email: string
  role: string
  is_active: boolean
  mfa_enabled: boolean
  last_login: string | null
  created_at: string | null
}

interface LogConnexion {
  id: number
  email: string
  ip_address: string
  resultat: string
  date: string
}

export default function AdminPage() {
  const [users, setUsers] = useState<Utilisateur[]>([])
  const [logs, setLogs] = useState<LogConnexion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [form, setForm] = useState({ nom: "", email: "", password: "", role: "consultant" })
  const [submitting, setSubmitting] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError("")
    try {
      const [usersData, logsData] = await Promise.all([
        api<Utilisateur[]>("/api/auth/users"),
        api<LogConnexion[]>("/api/auth/logs"),
      ])
      setUsers(usersData)
      setLogs(logsData)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur de chargement")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreateUser = async () => {
    setSubmitting(true)
    try {
      await api("/api/auth/users", {
        method: "POST",
        body: form,
      })
      setDrawerOpen(false)
      setForm({ nom: "", email: "", password: "", role: "consultant" })
      fetchData()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur")
    } finally {
      setSubmitting(false)
    }
  }

  const toggleUserStatus = async (user: Utilisateur) => {
    try {
      await api(`/api/auth/users/${user.id}`, {
        method: "PUT",
        body: { is_active: !user.is_active },
      })
      fetchData()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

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
        <Button className="gap-2" onClick={() => setDrawerOpen(true)}>
          <UserPlus className="h-4 w-4" /> Ajouter un utilisateur
        </Button>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 p-3 rounded-lg border border-destructive/20">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
          <button className="ml-auto underline" onClick={fetchData}>Réessayer</button>
        </div>
      )}

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent preventOutsideClose className="flex flex-col">
          <SheetHeader><SheetTitle>Nouvel utilisateur</SheetTitle></SheetHeader>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="space-y-2">
              <Label>Nom complet</Label>
              <Input value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} placeholder="Jean Dupont" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="jean.dupont@disi.ucad.sn" />
            </div>
            <div className="space-y-2">
              <Label>Mot de passe</Label>
              <Input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Rôle</Label>
              <select className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                <option value="admin">Admin</option>
                <option value="rssi">RSSI</option>
                <option value="consultant">Consultant</option>
              </select>
            </div>
          </div>
          <div className="sticky bottom-0 border-t bg-background p-4 flex gap-3">
            <SheetClose asChild><Button variant="outline" className="flex-1">Annuler</Button></SheetClose>
            <Button className="flex-1" onClick={handleCreateUser} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Créer"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Tabs defaultValue="utilisateurs">
        <TabsList>
          <TabsTrigger value="utilisateurs" className="gap-2">
            <Users className="h-4 w-4" /> Utilisateurs ({users.length})
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <Lock className="h-4 w-4" /> Journal connexions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="utilisateurs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gestion des utilisateurs</CardTitle>
              <CardDescription>Matrice des droits RBAC — Admin, RSSI, Consultant</CardDescription>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Aucun utilisateur</p>
              ) : (
                <div className="rounded-lg border overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 text-xs font-medium text-muted-foreground">Utilisateur</th>
                        <th className="text-left p-3 text-xs font-medium text-muted-foreground">Rôle</th>
                        <th className="text-center p-3 text-xs font-medium text-muted-foreground">MFA</th>
                        <th className="text-center p-3 text-xs font-medium text-muted-foreground">Statut</th>
                        <th className="text-right p-3 text-xs font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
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
                            <Badge variant={u.role === "admin" ? "default" : u.role === "rssi" ? "secondary" : "outline"}>
                              {u.role === "admin" ? "Admin" : u.role === "rssi" ? "RSSI" : "Consultant"}
                            </Badge>
                          </td>
                          <td className="p-3 text-center">
                            {u.mfa_enabled ? (
                              <Badge variant="low" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Activé</Badge>
                            ) : (
                              <Badge variant="outline">Désactivé</Badge>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                              u.is_active ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground"
                            }`}>
                              {u.is_active ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                              {u.is_active ? "Actif" : "Inactif"}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => toggleUserStatus(u)}>
                              {u.is_active ? "Désactiver" : "Activer"}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Journal des connexions</CardTitle>
              <CardDescription>Historique des 100 dernières tentatives</CardDescription>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">Aucune connexion enregistrée</p>
              ) : (
                <div className="space-y-2">
                  {logs.map((l) => (
                    <div key={l.id} className="flex items-center justify-between rounded border p-3">
                      <div className="flex items-center gap-3">
                        {l.resultat === "Succès" ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        ) : (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                        <div>
                          <p className="text-sm">{l.email}</p>
                          <p className="text-xs text-muted-foreground">IP: {l.ip_address || "N/A"} · {l.date}</p>
                        </div>
                      </div>
                      <Badge variant={l.resultat === "Succès" ? "low" : "destructive"} className="text-[10px]">
                        {l.resultat}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
