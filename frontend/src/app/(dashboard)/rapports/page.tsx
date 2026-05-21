"use client"

import { FileText, Download, Calendar } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/shared/breadcrumb"

export default function RapportsPage() {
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
        <Card className="hover:shadow-md transition-all cursor-pointer">
          <CardHeader>
            <FileText className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Rapport SSI complet</CardTitle>
            <CardDescription>Registre, CMMI, PTR, incidents, KPI</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full gap-2">
              <Download className="h-4 w-4" /> Générer PDF
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-all cursor-pointer">
          <CardHeader>
            <Calendar className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Rapport comparatif</CardTitle>
            <CardDescription>Évolution mensuelle/trimestrielle</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full gap-2">
              <Download className="h-4 w-4" /> Générer
            </Button>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-all cursor-pointer">
          <CardHeader>
            <FileText className="h-8 w-8 text-primary mb-2" />
            <CardTitle className="text-base">Export Excel</CardTitle>
            <CardDescription>Registre des risques au format .xlsx</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" className="w-full gap-2">
              <Download className="h-4 w-4" /> Exporter
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rapports générés</CardTitle>
          <CardDescription>Historique des rapports produits</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Aucun rapport généré pour le moment.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
