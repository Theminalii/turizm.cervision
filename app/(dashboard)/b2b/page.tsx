'use client'

import * as React from 'react'
import {
  Building2,
  Search,
  Plus,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Users,
  CalendarCheck,
  Star,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const defaultAgents = [
  {
    id: 'AGT-001',
    name: 'Silk Road Travel',
    contact: 'Rəşad Əliyev',
    email: 'rashad@silkroadtravel.az',
    phone: '+994 50 555 1234',
    location: 'Bakı',
    tier: 'Gold',
    creditLimit: 50000,
    creditUsed: 32500,
    totalBookings: 156,
    thisMonth: 12,
    commission: 8.5,
    rating: 4.8,
    status: 'active',
    lastActivity: '2 saat əvvəl',
  },
  {
    id: 'AGT-002',
    name: 'Azerbaijan Tours',
    contact: 'Nigar Məmmədova',
    email: 'nigar@aztours.az',
    phone: '+994 55 444 5678',
    location: 'Gəncə',
    tier: 'Silver',
    creditLimit: 30000,
    creditUsed: 8500,
    totalBookings: 89,
    thisMonth: 7,
    commission: 7.0,
    rating: 4.5,
    status: 'active',
    lastActivity: '1 gün əvvəl',
  },
  {
    id: 'AGT-003',
    name: 'Caspian Adventures',
    contact: 'Elvin Hüseynov',
    email: 'elvin@caspianadv.az',
    phone: '+994 70 333 9876',
    location: 'Bakı',
    tier: 'Platinum',
    creditLimit: 100000,
    creditUsed: 45000,
    totalBookings: 312,
    thisMonth: 23,
    commission: 10.0,
    rating: 4.9,
    status: 'active',
    lastActivity: '30 dəq əvvəl',
  },
  {
    id: 'AGT-004',
    name: 'Mountain View Tours',
    contact: 'Aynur Quliyeva',
    email: 'aynur@mvtours.az',
    phone: '+994 77 222 4567',
    location: 'Şəki',
    tier: 'Bronze',
    creditLimit: 15000,
    creditUsed: 14200,
    totalBookings: 45,
    thisMonth: 3,
    commission: 5.5,
    rating: 4.2,
    status: 'warning',
    lastActivity: '3 gün əvvəl',
  },
  {
    id: 'AGT-005',
    name: 'Black Sea Holidays',
    contact: 'Vüsal İsmayılov',
    email: 'vusal@blacksea.az',
    phone: '+994 51 666 7890',
    location: 'Lənkəran',
    tier: 'Silver',
    creditLimit: 25000,
    creditUsed: 0,
    totalBookings: 67,
    thisMonth: 0,
    commission: 7.0,
    rating: 4.3,
    status: 'inactive',
    lastActivity: '2 həftə əvvəl',
  },
]

const tierColors: Record<string, string> = {
  Bronze: 'bg-amber-600/10 text-amber-600',
  Silver: 'bg-slate-500/10 text-slate-600',
  Gold: 'bg-yellow-500/10 text-yellow-600',
  Platinum: 'bg-purple-500/10 text-purple-600',
}

const statusLabels: Record<string, { label: string; className: string }> = {
  active: { label: 'Aktiv', className: 'bg-success/10 text-success' },
  inactive: { label: 'Qeyri-aktiv', className: 'bg-muted text-muted-foreground' },
  warning: { label: 'Diqqət', className: 'bg-warning/10 text-warning' },
}

export default function B2BPortalPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [tierFilter, setTierFilter] = React.useState('all')
  const [agents, setAgents] = React.useState(defaultAgents)

  React.useEffect(() => {
    const loadAgents = async () => {
      try {
        const response = await fetch('/api/page-data/b2b', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const data = await response.json()
        setAgents(data ?? defaultAgents)
      } catch (error) {
        console.error('B2B agent dataları yüklənmədi:', error)
      }
    }

    loadAgents()
  }, [])

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.contact.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTier = tierFilter === 'all' || agent.tier.toLowerCase() === tierFilter
    return matchesSearch && matchesTier
  })

  const totalCredit = agents.reduce((sum, a) => sum + a.creditLimit, 0)
  const usedCredit = agents.reduce((sum, a) => sum + a.creditUsed, 0)
  const totalBookingsThisMonth = agents.reduce((sum, a) => sum + a.thisMonth, 0)

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">B2B Portal</h1>
          <p className="text-muted-foreground">
            Agent idarəetməsi və B2B əməliyyatları
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="size-4" />
          Yeni Agent
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Agentlər</p>
                <p className="text-2xl font-bold">{agents.length}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <Building2 className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Bu Aykı Rezervasiyalar</p>
                <p className="text-2xl font-bold">{totalBookingsThisMonth}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-success/10">
                <CalendarCheck className="size-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Kredit Limiti</p>
                <p className="text-2xl font-bold">{totalCredit.toLocaleString()} AZN</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-warning/10">
                <CreditCard className="size-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">İstifadə Olunan Kredit</p>
                <p className="text-2xl font-bold">{usedCredit.toLocaleString()} AZN</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <TrendingUp className="size-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <TabsList>
            <TabsTrigger value="list">Siyahı</TabsTrigger>
            <TabsTrigger value="cards">Kartlar</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Agent axtar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 pl-8"
              />
            </div>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Səviyyə" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Bütün Səviyyələr</SelectItem>
                <SelectItem value="bronze">Bronze</SelectItem>
                <SelectItem value="silver">Silver</SelectItem>
                <SelectItem value="gold">Gold</SelectItem>
                <SelectItem value="platinum">Platinum</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-medium">Agent</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Səviyyə</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Kredit</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Rezervasiyalar</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Komissiya</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgents.map((agent) => (
                      <tr key={agent.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarImage src={`/avatars/${agent.id}.jpg`} />
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {agent.name.substring(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{agent.name}</p>
                              <p className="text-sm text-muted-foreground">{agent.contact}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="secondary" className={tierColors[agent.tier]}>
                            {agent.tier}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span>{agent.creditUsed.toLocaleString()}</span>
                              <span className="text-muted-foreground">
                                / {agent.creditLimit.toLocaleString()} AZN
                              </span>
                            </div>
                            <Progress
                              value={(agent.creditUsed / agent.creditLimit) * 100}
                              className="h-1.5"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{agent.totalBookings}</span>
                            <span className="text-sm text-muted-foreground">
                              (+{agent.thisMonth} bu ay)
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="font-medium">{agent.commission}%</span>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            variant="secondary"
                            className={statusLabels[agent.status].className}
                          >
                            {statusLabels[agent.status].label}
                          </Badge>
                        </td>
                        <td className="px-4 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>Ətraflı Bax</DropdownMenuItem>
                              <DropdownMenuItem>Redaktə Et</DropdownMenuItem>
                              <DropdownMenuItem>Kredit Artır</DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                Deaktiv Et
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cards" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAgents.map((agent) => (
              <Card key={agent.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-12">
                        <AvatarImage src={`/avatars/${agent.id}.jpg`} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {agent.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">{agent.name}</CardTitle>
                        <CardDescription>{agent.contact}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={tierColors[agent.tier]}>
                        {agent.tier}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className={statusLabels[agent.status].className}
                      >
                        {statusLabels[agent.status].label}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Mail className="size-3.5" />
                      {agent.email}
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="size-3.5" />
                      {agent.phone}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {agent.location}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Kredit İstifadəsi</span>
                      <span className="font-medium">
                        {agent.creditUsed.toLocaleString()} / {agent.creditLimit.toLocaleString()}{' '}
                        AZN
                      </span>
                    </div>
                    <Progress value={(agent.creditUsed / agent.creditLimit) * 100} className="h-2" />
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-2 border-t">
                    <div className="text-center">
                      <p className="text-lg font-bold">{agent.totalBookings}</p>
                      <p className="text-xs text-muted-foreground">Rezervasiya</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold">{agent.commission}%</p>
                      <p className="text-xs text-muted-foreground">Komissiya</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="size-4 fill-warning text-warning" />
                        <p className="text-lg font-bold">{agent.rating}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">Reytinq</p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" className="flex-1" size="sm">
                      Ətraflı
                    </Button>
                    <Button className="flex-1" size="sm">
                      Rezervasiya
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
