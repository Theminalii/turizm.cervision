'use client'

import * as React from 'react'
import { Building2, CreditCard, Percent, TrendingUp, Users } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'

const defaultData = {
  summary: {
    totalAgents: 0,
    activeAgents: 0,
    totalCreditLimit: 0,
    totalCreditUsed: 0,
    totalEstimatedRevenue: 0,
  },
  agents: [] as Array<{
    id: string
    name: string
    tier: string
    status: string
    totalBookings: number
    commission: number
    utilization: number
    overdueAmount: number
    estimatedRevenue: number
    commissionAmount: number
  }>,
}

const statusStyles: Record<string, string> = {
  active: 'bg-success/10 text-success',
  inactive: 'bg-muted text-muted-foreground',
  warning: 'bg-warning/10 text-warning',
}

export default function AgentReportsPage() {
  const [data, setData] = React.useState(defaultData)

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/page-data/reports-agents', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const payload = await response.json()
        setData(payload)
      } catch (error) {
        console.error('Agent hesabatı yüklənmədi:', error)
      }
    }

    loadData()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Agent Hesabatları</h1>
        <p className="text-muted-foreground">B2B agent performansı, kredit istifadəsi və gəlir payı</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <SummaryCard icon={Users} title="Cəmi agent" value={String(data.summary.totalAgents)} />
        <SummaryCard icon={Building2} title="Aktiv agent" value={String(data.summary.activeAgents)} />
        <SummaryCard icon={CreditCard} title="Kredit limiti" value={`${data.summary.totalCreditLimit.toLocaleString('az-AZ')} AZN`} />
        <SummaryCard icon={Percent} title="İstifadə olunan kredit" value={`${data.summary.totalCreditUsed.toLocaleString('az-AZ')} AZN`} />
        <SummaryCard icon={TrendingUp} title="Təxmini gəlir" value={`${data.summary.totalEstimatedRevenue.toLocaleString('az-AZ')} AZN`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent Performans Cədvəli</CardTitle>
          <CardDescription>Ən vacib B2B göstəriciləri bir yerdə</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.agents.map((agent) => (
            <div key={agent.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{agent.name}</p>
                    <Badge variant="secondary">{agent.tier}</Badge>
                    <Badge variant="secondary" className={statusStyles[agent.status] ?? statusStyles.inactive}>
                      {agent.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{agent.totalBookings} rezervasiya</p>
                </div>
                <div className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-4">
                  <Stat label="Komissiya" value={`${agent.commission}%`} />
                  <Stat label="Təxmini gəlir" value={`${agent.estimatedRevenue.toLocaleString('az-AZ')} AZN`} />
                  <Stat label="Komissiya məbləği" value={`${agent.commissionAmount.toLocaleString('az-AZ')} AZN`} />
                  <Stat label="Gecikmiş borc" value={`${agent.overdueAmount.toLocaleString('az-AZ')} AZN`} />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Kredit istifadəsi</span>
                  <span className="font-medium">{agent.utilization}%</span>
                </div>
                <Progress value={agent.utilization} className="h-2" />
              </div>
            </div>
          ))}
          {data.agents.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Agent məlumatı tapılmadı
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function SummaryCard({
  icon: Icon,
  title,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  value: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <Icon className="size-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
