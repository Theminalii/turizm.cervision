'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  FileText,
  Building2,
  ClipboardList,
  UserCog,
  Globe,
  Wallet,
  BarChart3,
  Bell,
  Shield,
  Sparkles,
  ChevronDown,
  Plane,
  Settings,
  LogOut,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

const mainNavItems = [
  {
    title: 'Əsas Panel',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Rezervasiyalar',
    icon: CalendarCheck,
    items: [
      { title: 'Bütün Rezervasiyalar', href: '/bookings' },
      { title: 'Yeni Rezervasiya', href: '/bookings/new' },
      { title: 'Paket Yaratma', href: '/bookings/packages' },
      { title: 'Paket Siyahısı', href: '/packages' },
    ],
  },
  {
    title: 'Müştərilər',
    icon: Users,
    items: [
      { title: 'Müştəri Siyahısı', href: '/customers' },
      { title: 'Seqmentasiya', href: '/customers/segments' },
    ],
  },
  {
    title: 'Satış və Fakturalar',
    icon: FileText,
    items: [
      { title: 'Təkliflər', href: '/sales/quotes' },
      { title: 'Fakturalar', href: '/sales/invoices' },
      { title: 'Ödənişlər', href: '/sales/payments' },
    ],
  },
  {
    title: 'Təchizatçılar',
    icon: Building2,
    items: [
      { title: 'Təchizatçı Siyahısı', href: '/suppliers' },
      { title: 'Müqavilələr', href: '/suppliers/contracts' },
      { title: 'Qiymət Müqayisəsi', href: '/suppliers/rates' },
    ],
  },
  {
    title: 'Əməliyyatlar',
    icon: ClipboardList,
    items: [
      { title: 'Tapşırıqlar', href: '/operations/tasks' },
      { title: 'Viza İşləmə', href: '/operations/visa' },
      { title: 'Sənədlər', href: '/operations/documents' },
    ],
  },
]

const portalNavItems = [
  {
    title: 'B2B Portal',
    icon: UserCog,
    items: [
      { title: 'Agent Paneli', href: '/b2b' },
      { title: 'Kredit Limiti', href: '/b2b/credit' },
    ],
  },
   
]

const financeNavItems = [
  {
    title: 'Maliyyə',
    icon: Wallet,
    items: [
      { title: 'Xərclər', href: '/finance/expenses' },
      { title: 'Mənfəət/Zərər', href: '/finance/profit-loss' },
      { title: 'Pul Axını', href: '/finance/cashflow' },
    ],
  },
  {
    title: 'Hesabatlar',
    icon: BarChart3,
    items: [
      { title: 'Analitika', href: '/reports' },
      { title: 'Satış Hesabatları', href: '/reports/sales' },
      { title: 'Agent Hesabatları', href: '/reports/agents' },
    ],
  },
]

const settingsNavItems = [
  {
    title: 'Bildirişlər',
    href: '/notifications',
    icon: Bell,
  },
  {
    title: 'İstifadəçilər və İcazələr',
    href: '/settings/users',
    icon: Shield,
  },
  {
    title: 'AI Tövsiyələr',
    href: '/ai-recommendations',
    icon: Sparkles,
  },
]

interface NavItemProps {
  item: {
    title: string
    href?: string
    icon: React.ComponentType<{ className?: string }>
    items?: { title: string; href: string }[]
  }
}

function NavItem({ item }: NavItemProps) {
  const pathname = usePathname()
  const isActive = item.href
    ? pathname === item.href
    : item.items?.some((sub) => pathname === sub.href || pathname.startsWith(sub.href + '/'))

  if (item.href) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={isActive}>
          <Link href={item.href}>
            <item.icon className="size-4" />
            <span>{item.title}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

  return (
    <Collapsible asChild defaultOpen={isActive}>
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton>
            <item.icon className="size-4" />
            <span>{item.title}</span>
            <ChevronDown className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {item.items?.map((subItem) => (
              <SidebarMenuSubItem key={subItem.href}>
                <SidebarMenuSubButton
                  asChild
                  isActive={pathname === subItem.href || pathname.startsWith(subItem.href + '/')}
                >
                  <Link href={subItem.href}>{subItem.title}</Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  )
}

export function AppSidebar() {
  const [currentUser, setCurrentUser] = React.useState<{
    id: string
    name: string
    role: string
    avatar: string
  } | null>(null)

  React.useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch('/api/team/profile', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const data = await response.json()
        setCurrentUser(data.user ?? null)
      } catch (error) {
        console.error('Profil yüklənmədi:', error)
      }
    }

    loadProfile()
  }, [])

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/">
                <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Plane className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">TourERP</span>
                  <span className="text-xs text-muted-foreground">Turizm Sistemi</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Əsas</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <NavItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Portallar</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {portalNavItems.map((item) => (
                <NavItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Maliyyə və Hesabatlar</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {financeNavItems.map((item) => (
                <NavItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Sistem</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsNavItems.map((item) => (
                <NavItem key={item.title} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg">
                  <Avatar className="size-8">
                    <AvatarImage src={currentUser?.avatar || '/avatars/admin.jpg'} alt={currentUser?.name || 'Admin'} />
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                      {(currentUser?.name || 'Admin User')
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-0.5 leading-none">
                    <span className="font-medium">{currentUser?.name || 'İstifadəçi'}</span>
                    <span className="text-xs text-muted-foreground">
                      {currentUser?.role === 'admin'
                        ? 'Administrator'
                        : currentUser?.role === 'manager'
                          ? 'Menecer'
                          : currentUser?.role === 'accountant'
                            ? 'Mühasib'
                            : 'Agent'}
                    </span>
                  </div>
                  <ChevronDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                align="start"
                className="w-[--radix-dropdown-menu-trigger-width]"
              >
                <DropdownMenuItem asChild>
                  <Link href="/settings/profile">
                    <Settings className="mr-2 size-4" />
                    Parametrlər
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="text-destructive">
                  <Link href="/logout">
                  <LogOut className="mr-2 size-4" />
                  Çıxış
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
