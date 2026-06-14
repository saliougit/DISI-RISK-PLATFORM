"use client"

import { useState } from "react"
import { FileText, Download, Calendar, Loader2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/shared/breadcrumb"

export default function RapportsPage() {
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [generatingExcel, setGeneratingExcel] = useState(false)
  const [generatingComparatif, setGeneratingComparatif] = useState(false)

  const handlePdf = async () => {
    setGeneratingPdf(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`/api/rapport/generate`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error("Erreur lors de la génération")
      const contentType = res.headers.get("content-type") || ""
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = contentType.includes("pdf") ? "rapport_ssi.pdf" : "rapport_ssi.html"
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la génération du rapport")
    } finally {
      setGeneratingPdf(false)
    }
  }

  const handleExcel = async () => {
    setGeneratingExcel(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`/api/risques/export/excel`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error("Erreur lors de l'export")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "registre_risques.xlsx"
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de l'export Excel")
    } finally {
      setGeneratingExcel(false)
    }
  }

  const handleComparatif = async () => {
    setGeneratingComparatif(true)
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
      const res = await fetch(`/api/rapport/generate?type=comparatif`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })
      if (!res.ok) throw new Error("Erreur lors de la génération")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "rapport_comparatif.html"
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erreur lors de la génération du rapport comparatif")
    } finally {
      setGeneratingComparatif(false)
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumb items={[
        { label: "Tableaux de bord", href: "/dashboard" },
        { label: "Rapports" }
      ]} />
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Rapports SSI</h2>
        <p className="text-muted-foreground">Génération et export des rapports de sécurité</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-md transition-all">
          <CardHeader>
            <FileText className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Rapport SSI complet</CardTitle>
            <CardDescription>Registre, CMMI, PTR, incidents, KPI — export PDF ou HTML</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full gap-2" onClick={handlePdf} disabled={generatingPdf}>
              {generatingPdf ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {generatingPdf ? "Génération..." : "Générer PDF"}
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader>
            <Calendar className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Rapport comparatif</CardTitle>
            <CardDescription>Évolution mensuelle/trimestrielle des risques et CMMI</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full gap-2" onClick={handleComparatif} disabled={generatingComparatif}>
              {generatingComparatif ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {generatingComparatif ? "Génération..." : "Générer"}
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-all">
          <CardHeader>
            <FileText className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Export Excel</CardTitle>
            <CardDescription>Registre des risques complet au format .xlsx</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full gap-2" onClick={handleExcel} disabled={generatingExcel}>
              {generatingExcel ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {generatingExcel ? "Export..." : "Exporter"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>À propos des rapports</CardTitle>
          <CardDescription>Contenu des rapports générés</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="space-y-2">
              <p className="font-medium text-foreground">Rapport SSI complet</p>
              <ul className="space-y-1 text-xs list-disc list-inside">
                <li>Résumé exécutif (compteurs, score CMMI, top risques)</li>
                <li>Registre des risques complet avec statuts</li>
                <li>Bilan CMMI — scores par domaine</li>
                <li>Plan de traitement — avancement et actions</li>
                <li>Bilan des incidents — types et temps de résolution</li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-foreground">Export Excel</p>
              <ul className="space-y-1 text-xs list-disc list-inside">
                <li>Tous les risques avec leurs attributs</li>
                <li>Niveaux, statuts, responsables, dates</li>
                <li>Description et mesures existantes</li>
                <li>Risques résiduels si renseignés</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
