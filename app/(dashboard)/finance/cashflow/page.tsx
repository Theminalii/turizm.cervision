'use client'

import * as React from 'react'
import { ArrowDownRight, ArrowUpRight, Landmark, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const defaultData = {
  monthlyData: [] as Array<{ month: string; inflow: number; outflow: number; net: number; balance: number }>,
  summary: {
    totalInflow: 0,
    totalOutflow: 0,
    netCashflow: 0,
    closingBalance: 0,
  },
  recentTransactions: [] as Array<{
    id: string
    type: string
    title: string
    party: string
    amount: number
    date: string
  }>,
  year: new Date().getFullYear(),
}

export default function CashflowPage() {
  const [data, setData] = React.useState(defaultData)

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/page-data/cashflow', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const payload = await response.json()
        setData(payload)
      } catch (error) {
        console.error('Pul axını məlumatı yüklənmədi:', error)
      }
    }

    loadData()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pul Axını</h1>
        <p className="text-muted-foreground">{data.year} ili üzrə daxilolma və çıxışların izlənməsi</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MoneyCard title="Cəmi daxilolma" value={data.summary.totalInflow} icon={ArrowUpRight} tone="success" />
        <MoneyCard title="Cəmi çıxış" value={data.summary.totalOutflow} icon={ArrowDownRight} tone="destructive" />
        <MoneyCard title="Xalis axın" value={data.summary.netCashflow} icon={Wallet} tone={data.summary.netCashflow >= 0 ? 'success' : 'destructive'} />
        <MoneyCard title="Bağlanış balansı" value={data.summary.closingBalance} icon={Landmark} tone="primary" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aylıq Daxilolma və Çıxış</CardTitle>
            <CardDescription>Aylar üzrə pul hərəkəti</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip formatter={(value: number) => `${value.toLocaleString('az-AZ')} AZN`} />
                  <Bar dataKey="inflow" fill="#16a34a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="outflow" fill="#dc2626" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Yığılan Balans</CardTitle>
            <CardDescription>Ay sonu qalıq trendi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip formatter={(value: number) => `${value.toLocaleString('az-AZ')} AZN`} />
                  <Line type="monotone" dataKey="balance" stroke="#2563eb" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Son Əməliyyatlar</CardTitle>
          <CardDescription>Ən son pul hərəkətləri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.recentTransactions.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">{item.title}</p>
                  <Badge variant="secondary">{item.type}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{item.party}</p>
                <p className="text-xs text-muted-foreground">{item.date}</p>
              </div>
              <p className={`font-semibold ${item.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {item.amount.toLocaleString('az-AZ')} AZN
              </p>
            </div>
          ))}
          {data.recentTransactions.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Pul axını əməliyyatı tapılmadı
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function MoneyCard({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string
  value: number
  icon: React.ComponentType<{ className?: string }>
  tone: 'success' | 'destructive' | 'primary'
}) {
  const toneClass = {
    success: 'text-green-600',
    destructive: 'text-red-600',
    primary: 'text-primary',
  }[tone]

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value.toLocaleString('az-AZ')} AZN</p>
          </div>
          <Icon className={`size-5 ${toneClass}`} />
        </div>
      </CardContent>
    </Card>
  )
}
