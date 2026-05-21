"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { User, Shield, Smartphone, Key, History, CheckCircle2, XCircle, Loader2, X, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumb } from "@/components/shared/breadcrumb"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { api, setToken, clearToken } from "@/lib/api"

interface UserData {
  id: number
  email: string
  nom: string
  prenom: string
  role: string
  mfa_actif: boolean
  date_creation: string
  derniere_connexion: string | null
  statut: string
}

interface LogEntry {
  id: number
  date: string
  ip: string
  resultat: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState(false)

  const [mfaDialogOpen, setMfaDialogOpen] = useState(false)
  const [mfaQrUrl, setMfaQrUrl] = useState("")
  const [mfaLoading, setMfaLoading] = useState(false)
  const [mfaError, setMfaError] = useState("")

  const [logs, setLogs] = useState<LogEntry[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [logsError, setLogsError] = useState("")

  const [updateLoading, setUpdateLoading] = useState(false)
  const [updateSuccess, setUpdateSuccess] = useState(false)

  useEffect(() => {
    fetchUser()
    fetchLogs()
  }, [])

  async function fetchUser() {
    setLoading(true)
    setError("")
    try {
      const data = await api<UserData>("/api/auth/me")
      setUser(data)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors du chargement du profil"
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  async function fetchLogs() {
    setLogsLoading(true)
    setLogsError("")
    try {
      const data = await api<LogEntry[]>("/api/auth/logs")
      setLogs(data)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors du chargement des logs"
      setLogsError(msg)
    } finally {
      setLogsLoading(false)
    }
  }

  async function handleMfaActivate() {
    setMfaLoading(true)
    setMfaError("")
    try {
      await api("/api/auth/mfa/setup", { method: "POST" })
      const blob = await api<Blob>("/api/auth/mfa/qrcode")
      const url = URL.createObjectURL(blob)
      setMfaQrUrl(url)
      setMfaDialogOpen(true)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors de l'activation MFA"
      setMfaError(msg)
    } finally {
      setMfaLoading(false)
    }
  }

  function handleMfaDialogClose() {
    if (mfaQrUrl) URL.revokeObjectURL(mfaQrUrl)
    setMfaQrUrl("")
    setMfaDialogOpen(false)
  }

  async function handleMfaDisable() {
    setMfaLoading(true)
    setMfaError("")
    try {
      await api("/api/auth/mfa/disable", { method: "POST" })
      setUser(prev => prev ? { ...prev, mfa_actif: false } : prev)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors de la désactivation MFA"
      setMfaError(msg)
    } finally {
      setMfaLoading(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordError("")
    setPasswordSuccess(false)

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("Tous les champs sont requis")
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Les mots de passe ne correspondent pas")
      return
    }
    if (newPassword.length < 8) {
      setPasswordError("Le mot de passe doit contenir au moins 8 caractères")
      return
    }

    setPasswordLoading(true)
    try {
      const params = new URLSearchParams({ old_password: oldPassword, new_password: newPassword })
      await api(`/api/auth/me/password?${params.toString()}`, { method: "PUT" })
      setPasswordSuccess(true)
      setOldPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors du changement de mot de passe"
      setPasswordError(msg)
    } finally {
      setPasswordLoading(false)
    }
  }

  async function handleUpdateProfile() {
    setUpdateLoading(true)
    setUpdateSuccess(false)
    try {
      await api("/api/auth/me", {
        method: "PUT",
        body: { nom: user?.nom, prenom: user?.prenom, email: user?.email },
      })
      setUpdateSuccess(true)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erreur lors de la mise à jour"
      setError(msg)
    } finally {
      setUpdateLoading(false)
    }
  }

  const initials = user
    ? `${user.prenom?.charAt(0) || ""}${user.nom?.charAt(0) || ""}`.toUpperCase() || user.email.charAt(0).toUpperCase()
    : "?"

  const fullName = user ? `${user.prenom || ""} ${user.nom || ""}`.trim() || user.email : ""

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error && !user) {
    return (
      <div className="space-y-6">
        <Breadcrumb items={[{ label: "Tableaux de bord", href: "/dashboard" }, { label: "Mon profil" }]} />
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchUser}>Réessayer</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Mon profil" }
      ]} />
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Mon profil</h2>
        <p className="text-muted-foreground">Gérez vos informations personnelles et la sécurité de votre compte</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6 text-center">
            <Avatar className="h-20 w-20 mx-auto mb-4">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">{initials}</AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold">{fullName || "Utilisateur"}</h3>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <Badge className="mt-2">{user?.role || "—"}</Badge>
            <Separator className="my-4" />
            <div className="space-y-2 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Membre depuis</span>
                <span>{user?.date_creation ? new Date(user.date_creation).toLocaleDateString("fr-FR", { year: "numeric", month: "long" }) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Dernière connexion</span>
                <span>{user?.derniere_connexion ? new Date(user.derniere_connexion).toLocaleDateString("fr-FR") : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Statut</span>
                <span className="text-green-500 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> {user?.statut || "Actif"}
                </span>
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
                  {error && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  {updateSuccess && (
                    <Alert variant="default" className="border-green-500 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <AlertDescription>Profil mis à jour avec succès</AlertDescription>
                    </Alert>
                  )}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Prénom</Label>
                      <Input
                        value={user?.prenom || ""}
                        onChange={e => setUser(prev => prev ? { ...prev, prenom: e.target.value } : prev)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Nom</Label>
                      <Input
                        value={user?.nom || ""}
                        onChange={e => setUser(prev => prev ? { ...prev, nom: e.target.value } : prev)}
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Email</Label>
                      <Input
                        value={user?.email || ""}
                        onChange={e => setUser(prev => prev ? { ...prev, email: e.target.value } : prev)}
                      />
                    </div>
                  </div>
                  <Button onClick={handleUpdateProfile} disabled={updateLoading}>
                    {updateLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Enregistrer
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="securite" className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Authentification multi-facteurs (MFA)</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {mfaError && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{mfaError}</AlertDescription>
                    </Alert>
                  )}
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex items-center gap-3">
                      <Smartphone className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Application TOTP</p>
                        <p className="text-xs text-muted-foreground">Google Authenticator, Authy</p>
                      </div>
                    </div>
                    {user?.mfa_actif ? (
                      <Button
                        variant="outline"
                        onClick={handleMfaDisable}
                        disabled={mfaLoading}
                      >
                        {mfaLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Désactiver"}
                      </Button>
                    ) : (
                      <Button
                        variant="default"
                        onClick={handleMfaActivate}
                        disabled={mfaLoading}
                      >
                        {mfaLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Activer"}
                      </Button>
                    )}
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex items-center gap-3 mb-4">
                      <Key className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium">Changer le mot de passe</p>
                      </div>
                    </div>
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      {passwordError && (
                        <Alert variant="destructive">
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>{passwordError}</AlertDescription>
                        </Alert>
                      )}
                      {passwordSuccess && (
                        <Alert variant="default" className="border-green-500 text-green-600">
                          <CheckCircle2 className="h-4 w-4" />
                          <AlertDescription>Mot de passe mis à jour avec succès</AlertDescription>
                        </Alert>
                      )}
                      <Input
                        type="password"
                        placeholder="Mot de passe actuel"
                        value={oldPassword}
                        onChange={e => setOldPassword(e.target.value)}
                      />
                      <Input
                        type="password"
                        placeholder="Nouveau mot de passe"
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                      />
                      <Input
                        type="password"
                        placeholder="Confirmer le mot de passe"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                      />
                      <Button type="submit" disabled={passwordLoading}>
                        {passwordLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        Mettre à jour
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="historique">
              <Card>
                <CardHeader><CardTitle>Journal des connexions</CardTitle></CardHeader>
                <CardContent>
                  {logsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : logsError ? (
                    <div className="space-y-2">
                      <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{logsError}</AlertDescription>
                      </Alert>
                      <Button variant="outline" size="sm" onClick={fetchLogs}>Réessayer</Button>
                    </div>
                  ) : logs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">Aucune connexion enregistrée</p>
                  ) : (
                    <div className="space-y-3">
                      {logs.map((c) => (
                        <div key={c.id} className="flex items-center justify-between rounded border p-3">
                          <div className="flex items-center gap-3">
                            {c.resultat === "Succès" || c.resultat === "success" ? (
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <div>
                              <p className="text-sm">{new Date(c.date).toLocaleString("fr-FR")}</p>
                              <p className="text-xs text-muted-foreground">IP: {c.ip}</p>
                            </div>
                          </div>
                          <Badge variant={c.resultat === "Succès" || c.resultat === "success" ? "low" : "high"}>
                            {c.resultat}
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
      </div>

      <Dialog open={mfaDialogOpen} onOpenChange={open => { if (!open) handleMfaDialogClose() }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Configurer l'authentification MFA</DialogTitle>
            <DialogDescription>
              Scannez ce code QR avec votre application d'authentification (Google Authenticator, Authy, etc.)
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {mfaQrUrl && (
              <img
                src={mfaQrUrl}
                alt="QR Code MFA"
                className="rounded-lg border"
                style={{ width: 200, height: 200 }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
