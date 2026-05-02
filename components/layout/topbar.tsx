'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Bell, Search, Moon, Sun, Plus } from 'lucide-react'
import { useTheme } from '@/components/theme-provider'

import { SidebarTrigger } from '@/components/ui/sidebar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

const pageTitles: Record<string, string> = {
  '/': 'Əsas Panel',
  '/bookings': 'Rezervasiyalar',
  '/bookings/new': 'Yeni Rezervasiya',
  '/bookings/packages': 'Paket Yaratma',
  '/packages': 'Paket Siyahısı',
  '/customers': 'Müştərilər',
  '/customers/segments': 'Seqmentasiya',
  '/sales/quotes': 'Təkliflər',
  '/sales/invoices': 'Fakturalar',
  '/sales/payments': 'Ödənişlər',
  '/suppliers': 'Təchizatçılar',
  '/suppliers/contracts': 'Müqavilələr',
  '/suppliers/rates': 'Qiymət Müqayisəsi',
  '/operations/tasks': 'Tapşırıqlar',
  '/operations/visa': 'Viza İşləmə',
  '/operations/documents': 'Sənədlər',
  '/b2b': 'B2B Portal',
  '/b2b/credit': 'Kredit Limiti',
  '/b2b/pricing': 'Xüsusi Qiymətlər',
  '/b2c': 'B2C Portal',
  '/b2c/account': 'Müştəri Hesabı',
  '/finance/expenses': 'Xərclər',
  '/finance/profit-loss': 'Mənfəət/Zərər',
  '/finance/cashflow': 'Pul Axını',
  '/reports': 'Hesabatlar',
  '/reports/sales': 'Satış Hesabatları',
  '/reports/agents': 'Agent Hesabatları',
  '/notifications': 'Bildirişlər',
  '/settings/users': 'İstifadəçilər və İcazələr',
  '/settings/profile': 'Profil Ayarları',
  '/logout': 'Çıxış',
  '/ai-recommendations': 'AI Tövsiyələr',
}

type TopbarNotification = {
  id: number
  title: string
  description: string
  time: string
  read: boolean
}

function getBreadcrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  const breadcrumbs = [{ href: '/', label: 'Əsas Panel' }]

  let currentPath = ''
  for (const segment of segments) {
    currentPath += `/${segment}`
    const label = pageTitles[currentPath] || segment
    breadcrumbs.push({ href: currentPath, label })
  }

  return breadcrumbs
}

export function Topbar() {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [notifications, setNotifications] = React.useState<TopbarNotification[]>([])

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await fetch('/api/notifications', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setNotifications(data.notifications ?? [])
      } catch (error) {
        console.error('Topbar bildirişləri yüklənmədi:', error)
      }
    }

    loadNotifications()
  }, [pathname])

  const breadcrumbs = getBreadcrumbs(pathname)
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/60">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-6" />
      
      <Breadcrumb className="hidden md:flex">
        <BreadcrumbList>
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.href}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {index === breadcrumbs.length - 1 ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={crumb.href}>{crumb.label}</BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-1 items-center justify-end gap-2">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Axtar..."
            className="w-64 pl-8 bg-muted/50"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Plus className="size-4" />
              <span className="hidden sm:inline">Yeni</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>Yeni Rezervasiya</DropdownMenuItem>
            <DropdownMenuItem>Yeni Müştəri</DropdownMenuItem>
            <DropdownMenuItem>Yeni Faktura</DropdownMenuItem>
            <DropdownMenuItem>Yeni Təchizatçı</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {unreadCount}
                </span>
              )}
              <span className="sr-only">Bildirişlər</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              Bildirişlər
              <Badge variant="secondary" className="text-xs">
                {unreadCount} yeni
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex flex-col items-start gap-1 p-3"
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <span className="font-medium">{notification.title}</span>
                  {!notification.read && (
                    <span className="size-2 rounded-full bg-primary" />
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {notification.description}
                </span>
                <span className="text-xs text-muted-foreground">
                  {notification.time}
                </span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="justify-center text-primary">
              <Link href="/notifications">
              Bütün bildirişlərə bax
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
            <span className="sr-only">Tema dəyişdir</span>
          </Button>
        )}
      </div>
    </header>
  )
}
