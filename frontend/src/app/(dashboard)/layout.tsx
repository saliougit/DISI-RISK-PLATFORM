import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { SessionTimeout } from "@/components/shared/session-timeout"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-br from-primary/5 via-transparent to-accent/5 z-0" />
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 relative z-[1]">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="mx-auto max-w-[1400px] space-y-8">
            {children}
          </div>
        </main>
      </div>
      <SessionTimeout />
    </div>
  )
}
