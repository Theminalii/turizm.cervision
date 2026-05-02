'use client'

import * as React from 'react'
import { ArrowUpRight, BarChart3, MapPin, Package, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const COLORS = ['#0f766e', '#2563eb', '#ca8a04', '#9333ea', '#dc2626']

const defaultData = {
  summary: {
    totalSales: 0,
    totalSalesChange: 0,
    newCustomers: 0,
    averageOrderValue: 0,
    conversionRate: 0,
  },
  salesByDestination: [] as Array<{ name: string; value: number }>,
  monthlySales: [] as Array<{ month: string; sales: number; bookings: number }>,
  topPackages: [] as Array<{ name: string; bookings: number; revenue: number }>,
}

export default function SalesReportsPage() {
  const [data, setData] = React.useState(defaultData)

  React.useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/page-data/reports-sales', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return
        const payload = await response.json()
        setData({
          summary: {
            totalSales: payload.summary?.totalSales ?? 0,
            totalSalesChange: payload.summary?.totalSalesChange ?? 0,
            newCustomers: payload.summary?.newCustomers ?? 0,
            averageOrderValue: payload.summary?.averageOrderValue ?? 0,
            conversionRate: payload.summary?.conversionRate ?? 0,
          },
          salesByDestination: payload.salesByDestination ?? [],
          monthlySales: payload.monthlySales ?? [],
          topPackages: payload.topPackages ?? [],
        })
      } catch (error) {
        console.error('Satış hesabatı yüklənmədi:', error)
      }
    }

    loadData()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Satış Hesabatları</h1>
        <p className="text-muted-foreground">Satış performansı, destinasiya payı və paket nəticələri</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rezervasiya sayı</p>
                <p className="text-2xl font-bold">{data.summary.totalSales}</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="size-4" />
                  {data.summary.totalSalesChange}%
                </p>
              </div>
              <BarChart3 className="size-5 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Yeni müştəri</p>
                <p className="text-2xl font-bold">{data.summary.newCustomers}</p>
              </div>
              <Users className="size-5 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Orta sifariş</p>
                <p className="text-2xl font-bold">{data.summary.averageOrderValue.toLocaleString('az-AZ')} AZN</p>
              </div>
              <Package className="size-5 text-primary" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Konversiya</p>
                <p className="text-2xl font-bold">{data.summary.conversionRate}%</p>
              </div>
              <MapPin className="size-5 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aylıq Satış Dinamikası</CardTitle>
            <CardDescription>Aylar üzrə cəmi satış məbləği</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip formatter={(value: number) => `${value.toLocaleString('az-AZ')} AZN`} />
                  <Bar dataKey="sales" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Destinasiya Payı</CardTitle>
            <CardDescription>Satışların ölkələr üzrə bölgüsü</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.salesByDestination} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100}>
                    {data.salesByDestination.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Paketlər</CardTitle>
          <CardDescription>Ən çox gəlir yaradan satış paketləri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.topPackages.map((item) => (
            <div key={item.name} className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.bookings} rezervasiya</p>
              </div>
              <p className="font-semibold">{item.revenue.toLocaleString('az-AZ')} AZN</p>
            </div>
          ))}
          {data.topPackages.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Məlumat tapılmadı
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
