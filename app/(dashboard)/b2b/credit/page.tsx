'use client'

import * as React from 'react'
import {
  CreditCard,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const defaultCreditLimits = [
  {
    id: 'AGT-001',
    agent: 'Silk Road Travel',
    limit: 50000,
    used: 32500,
    available: 17500,
    status: 'normal',
    tier: 'Gold',
    lastPayment: '12 May 2024',
    paymentDue: '25 May 2024',
  },
  {
    id: 'AGT-002',
    agent: 'Azerbaijan Tours',
    limit: 30000,
    used: 8500,
    available: 21500,
    status: 'normal',
    tier: 'Silver',
    lastPayment: '10 May 2024',
    paymentDue: '28 May 2024',
  },
  {
    id: 'AGT-003',
    agent: 'Caspian Adventures',
    limit: 100000,
    used: 45000,
    available: 55000,
    status: 'normal',
    tier: 'Platinum',
    lastPayment: '15 May 2024',
    paymentDue: '30 May 2024',
  },
  {
    id: 'AGT-004',
    agent: 'Mountain View Tours',
    limit: 15000,
    used: 14200,
    available: 800,
    status: 'critical',
    tier: 'Bronze',
    lastPayment: '5 May 2024',
    paymentDue: '20 May 2024',
  },
  {
    id: 'AGT-005',
    agent: 'Gabala Travel',
    limit: 40000,
    used: 35000,
    available: 5000,
    status: 'warning',
    tier: 'Gold',
    lastPayment: '8 May 2024',
    paymentDue: '22 May 2024',
  },
]

const defaultTransactions = [
  {
    id: 'TRX-001',
    agent: 'Silk Road Travel',
    type: 'usage',
    amount: 5200,
    description: 'Rezervasiya #BK-2024-0542',
    date: '15 May 2024 14:30',
    status: 'completed',
  },
  {
    id: 'TRX-002',
    agent: 'Caspian Adventures',
    type: 'payment',
    amount: 12000,
    description: 'Kredit ödənişi',
    date: '15 May 2024 11:20',
    status: 'completed',
  },
  {
    id: 'TRX-003',
    agent: 'Mountain View Tours',
    type: 'usage',
    amount: 3400,
    description: 'Rezervasiya #BK-2024-0541',
    date: '14 May 2024 16:45',
    status: 'completed',
  },
  {
    id: 'TRX-004',
    agent: 'Azerbaijan Tours',
    type: 'limit_increase',
    amount: 10000,
    description: 'Kredit limiti artırıldı',
    date: '14 May 2024 10:00',
    status: 'completed',
  },
  {
    id: 'TRX-005',
    agent: 'Gabala Travel',
    type: 'payment',
    amount: 8000,
    description: 'Kredit ödənişi - Gecikmiş',
    date: '13 May 2024 09:15',
    status: 'late',
  },
]

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  normal: { label: 'Normal', icon: CheckCircle, className: 'text-success' },
  warning: { label: 'Diqqət', icon: AlertCircle, className: 'text-warning' },
  critical: { label: 'Kritik', icon: AlertCircle, className: 'text-destructive' },
}

const transactionConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  usage: { label: 'İstifadə', icon: ArrowUpRight, className: 'text-destructive bg-destructive/10' },
  payment: { label: 'Ödəniş', icon: ArrowDownLeft, className: 'text-success bg-success/10' },
  limit_increase: { label: 'Limit Artımı', icon: TrendingUp, className: 'text-primary bg-primary/10' },
}

export default function CreditLimitPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [selectedAgent, setSelectedAgent] = React.useState('')
  const [newLimit, setNewLimit] = React.useState('')
  const [creditLimits, setCreditLimits] = React.useState(defaultCreditLimits)
  const [transactions, setTransactions] = React.useState(defaultTransactions)

  React.useEffect(() => {
    const loadCreditData = async () => {
      try {
        const response = await fetch('/api/page-data/b2b-credit', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setCreditLimits(data.creditLimits ?? defaultCreditLimits)
        setTransactions(data.transactions ?? defaultTransactions)
      } catch (error) {
        console.error('B2B kredit dataları yüklənmədi:', error)
      }
    }

    loadCreditData()
  }, [])

  const totalLimit = creditLimits.reduce((sum, c) => sum + c.limit, 0)
  const totalUsed = creditLimits.reduce((sum, c) => sum + c.used, 0)
  const totalAvailable = creditLimits.reduce((sum, c) => sum + c.available, 0)

  const filteredCredits = creditLimits.filter(
    (c) =>
      c.agent.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Kredit Limiti İdarəetməsi</h1>
          <p className="text-muted-foreground">Agent kredit limitləri və ödəniş izləmə</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="size-4" />
              Limit Artır
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Kredit Limiti Artır</DialogTitle>
              <DialogDescription>
                Agentin kredit limitini artırmaq üçün məlumatları daxil edin.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="agent">Agent</Label>
                <Select value={selectedAgent} onValueChange={setSelectedAgent}>
                  <SelectTrigger>
                    <SelectValue placeholder="Agent seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {creditLimits.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.agent}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="limit">Yeni Limit (AZN)</Label>
                <Input
                  id="limit"
                  type="number"
                  placeholder="Məsələn: 50000"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline">Ləğv Et</Button>
              <Button>Təsdiq Et</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Kredit Limiti</p>
                <p className="text-2xl font-bold">{totalLimit.toLocaleString()} AZN</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <CreditCard className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">İstifadə Olunan</p>
                <p className="text-2xl font-bold">{totalUsed.toLocaleString()} AZN</p>
                <p className="text-xs text-muted-foreground">
                  {((totalUsed / totalLimit) * 100).toFixed(1)}% istifadə
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-warning/10">
                <TrendingUp className="size-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Mövcud Kredit</p>
                <p className="text-2xl font-bold">{totalAvailable.toLocaleString()} AZN</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-success/10">
                <CheckCircle className="size-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Kredit Limitləri</CardTitle>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Axtar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 pl-8"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredCredits.map((credit) => {
              const StatusIcon = statusConfig[credit.status].icon
              const usagePercent = (credit.used / credit.limit) * 100
              
              return (
                <div key={credit.id} className="rounded-lg border p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{credit.agent}</p>
                      <p className="text-sm text-muted-foreground">{credit.id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusIcon
                        className={`size-4 ${statusConfig[credit.status].className}`}
                      />
                      <Badge variant="outline">{credit.tier}</Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Limit Artır</DropdownMenuItem>
                          <DropdownMenuItem>Ödəniş Qeyd Et</DropdownMenuItem>
                          <DropdownMenuItem>Tarixçə</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>
                        İstifadə: <span className="font-medium">{credit.used.toLocaleString()} AZN</span>
                      </span>
                      <span>
                        Limit: <span className="font-medium">{credit.limit.toLocaleString()} AZN</span>
                      </span>
                    </div>
                    <Progress
                      value={usagePercent}
                      className={`h-2 ${
                        usagePercent > 90
                          ? '[&>div]:bg-destructive'
                          : usagePercent > 70
                          ? '[&>div]:bg-warning'
                          : ''
                      }`}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Mövcud: {credit.available.toLocaleString()} AZN</span>
                      <span>Ödəniş tarixi: {credit.paymentDue}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Son Əməliyyatlar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {transactions.map((tx) => {
              const config = transactionConfig[tx.type]
              const TxIcon = config.icon
              
              return (
                <div key={tx.id} className="flex items-center gap-4">
                  <div
                    className={`flex size-10 items-center justify-center rounded-full ${config.className}`}
                  >
                    <TxIcon className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{tx.agent}</p>
                      <p
                        className={`font-semibold ${
                          tx.type === 'usage' ? 'text-destructive' : 'text-success'
                        }`}
                      >
                        {tx.type === 'usage' ? '-' : '+'}
                        {tx.amount.toLocaleString()} AZN
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground truncate">
                        {tx.description}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="size-3" />
                        {tx.date}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
