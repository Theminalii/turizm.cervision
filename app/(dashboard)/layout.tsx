import { redirect } from 'next/navigation'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { Topbar } from '@/components/layout/topbar'
import { TeamChatWidget } from '@/components/layout/team-chat-widget'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser } from '@/lib/backend/team-store'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const userId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(userId)

  if (!currentUser) {
    redirect('/login')
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Topbar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
        <TeamChatWidget />
      </SidebarInset>
    </SidebarProvider>
  )
}
