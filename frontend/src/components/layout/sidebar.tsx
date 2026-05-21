"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { getUserRole } from "@/lib/auth"
import {
  LayoutDashboard,
  Shield,
  BookOpenCheck,
  BarChart3,
  Bug,
  FileText,
  Users,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ClipboardCheck,
  LogOut,
  Eye,
} from "lucide-react"

interface NavItem {
  href: string
  label: string
  icon: any
  badge?: string
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/ebios", label: "Ateliers EBIOS", icon: BookOpenCheck, badge: "5" },
  { href: "/risques", label: "Risques", icon: AlertTriangle, badge: "12" },
  { href: "/ptr", label: "Plan de traitement", icon: ClipboardCheck },
  { href: "/cmmi", label: "Maturité CMMI", icon: BarChart3 },
  { href: "/incidents", label: "Incidents", icon: Bug, badge: "3" },
  { href: "/gouvernance", label: "Gouvernance", icon: Shield },
  { href: "/rapports", label: "Rapports", icon: FileText },
  { href: "/admin", label: "Admin", icon: Users },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const role = getUserRole()
  const isConsultant = role === "consultant"

  const filteredNav = isConsultant ? navItems.filter(i => i.href !== "/admin") : navItems

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token")
    }
    router.push("/login")
  }

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className={cn(
        "flex items-center border-b border-sidebar-border",
        collapsed ? "justify-center px-2 h-14" : "justify-center px-4 h-16"
      )}>
        {collapsed ? (
          <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <Shield className="h-4 w-4 text-primary" />
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-2 shadow-md">
            <img src="/images/logo_DISI_UCAD.png" alt="DISI UCAD" className="h-8 object-contain" />
          </div>
        )}
      </div>

      {isConsultant && !collapsed && (
        <div className="mx-2 mt-2 flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-1.5 text-[10px] text-blue-600">
          <Eye className="h-3 w-3" />
          <span>Lecture seule</span>
        </div>
      )}
      <nav className="flex-1 py-3 space-y-0.5 px-2">
        {filteredNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium transition-all relative rounded-lg",
                  collapsed && "justify-center px-0",
                  isActive
                    ? "text-white bg-white/20 shadow-md"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-muted/30"
                )}
              >
                {isActive && !collapsed && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-full bg-white shadow-lg" />
                )}
                <item.icon className={cn("h-4 w-4 shrink-0", isActive && "text-white")} />
                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-full font-mono font-semibold",
                        isActive ? "bg-white/30 text-white" : "bg-sidebar-muted text-sidebar-foreground/40"
                      )}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-2 space-y-1">
        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-sidebar-foreground/50 hover:text-destructive hover:bg-destructive/5 transition-all",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-sidebar-foreground/40 hover:text-sidebar-foreground hover:bg-sidebar-muted/50 transition-all",
            collapsed && "justify-center px-0"
          )}
        >
          <ChevronLeft className={cn("h-4 w-4", collapsed && "rotate-180")} />
          {!collapsed && <span>Réduire</span>}
        </button>
      </div>
    </aside>
  )
}
