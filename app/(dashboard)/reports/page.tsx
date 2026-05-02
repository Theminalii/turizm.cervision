'use client'

import * as React from 'react'
import {
  BarChart3,
  TrendingUp,
  Users,
  MapPin,
  Calendar,
  Download,
  FileText,
  PieChart,
  LineChart,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
  LineChart as RechartsLineChart,
  Line,
} from 'recharts'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const defaultSalesByDestination = [
  { name: 'Türkiyə', value: 35 },
  { name: 'BƏƏ', value: 22 },
  { name: 'Avropa', value: 18 },
  { name: 'Asiya', value: 15 },
  { name: 'Digər', value: 10 },
]

const defaultMonthlySales = [
  { month: 'Yan', sales: 145, bookings: 89 },
  { month: 'Fev', sales: 132, bookings: 76 },
  { month: 'Mar', sales: 178, bookings: 102 },
  { month: 'Apr', sales: 195, bookings: 118 },
  { month: 'May', sales: 210, bookings: 134 },
  { month: 'İyn', sales: 248, bookings: 156 },
]

const defaultTopPackages = [
  { name: 'İstanbul Klassik 4 Gecə', bookings: 156, revenue: 226200, growth: 12.5 },
  { name: 'Dubai Premium 5 Gecə', bookings: 89, revenue: 257210, growth: 8.3 },
  { name: 'Antalya All-Inclusive 7 Gecə', bookings: 134, revenue: 288260, growth: 15.2 },
  { name: 'Roma-Florensiya 6 Gecə', bookings: 67, revenue: 167500, growth: -3.1 },
  { name: 'Balı Honeymoon 8 Gecə', bookings: 45, revenue: 202500, growth: 22.4 },
]

const defaultCustomerSegments = [
  { segment: 'Ailə', count: 456, revenue: 845000 },
  { segment: 'Cütlük', count: 312, revenue: 624000 },
  { segment: 'Tək', count: 189, revenue: 283500 },
  { segment: 'Qrup', count: 78, revenue: 468000 },
  { segment: 'Korporativ', count: 45, revenue: 337500 },
]

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--success))',
  'hsl(var(--warning))',
  'hsl(142, 76%, 36%)',
  'hsl(var(--muted-foreground))',
]

const defaultReportTemplates = [
  {
    id: 1,
    name: 'Aylıq Satış Hesabatı',
    description: 'Aylıq satış və gəlir təhlili',
    iconKey: 'BarChart3',
    lastGenerated: '15 May 2024',
  },
  {
    id: 2,
    name: 'Müştəri Seqmentasiya',
    description: 'Müştəri qrupları və davranış analizi',
    iconKey: 'Users',
    lastGenerated: '14 May 2024',
  },
  {
    id: 3,
    name: 'Destinasiya Performansı',
    description: 'İstiqamət üzrə satış və marjalar',
    iconKey: 'MapPin',
    lastGenerated: '13 May 2024',
  },
  {
    id: 4,
    name: 'Agent Performansı',
    description: 'B2B agent satış və komissiya',
    iconKey: 'LineChart',
    lastGenerated: '12 May 2024',
  },
]

const defaultSummary = {
  totalSales: 0,
  totalSalesChange: 0,
  newCustomers: 0,
  newCustomersChange: 0,
  averageOrderValue: 0,
  averageOrderValueChange: 0,
  conversionRate: 0,
  conversionRateChange: 0,
}

const reportTemplateIcons = {
  BarChart3,
  Users,
  MapPin,
  LineChart,
}

export default function ReportsPage() {
  const [period, setPeriod] = React.useState('month')
  const [summary, setSummary] = React.useState(defaultSummary)
  const [salesByDestination, setSalesByDestination] = React.useState(defaultSalesByDestination)
  const [monthlySales, setMonthlySales] = React.useState(defaultMonthlySales)
  const [topPackages, setTopPackages] = React.useState(defaultTopPackages)
  const [customerSegments, setCustomerSegments] = React.useState(defaultCustomerSegments)
  const [reportTemplates, setReportTemplates] = React.useState(defaultReportTemplates)
  const [exchangeRates, setExchangeRates] = React.useState<Array<{ code: string; rateToAZN: number }>>([{ code: 'AZN', rateToAZN: 1 }])
  const [displayCurrency, setDisplayCurrency] = React.useState('AZN')

  React.useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await fetch('/api/page-data/reports', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setSummary(data.summary ?? defaultSummary)
        setSalesByDestination(data.salesByDestination ?? defaultSalesByDestination)
        setMonthlySales(data.monthlySales ?? defaultMonthlySales)
        setTopPackages(data.topPackages ?? defaultTopPackages)
        setCustomerSegments(data.customerSegments ?? defaultCustomerSegments)
        setReportTemplates(data.reportTemplates ?? defaultReportTemplates)
        setExchangeRates(data.exchangeRates ?? [{ code: 'AZN', rateToAZN: 1 }])
      } catch (error) {
        console.error('Hesabat dataları yüklənmədi:', error)
      }
    }

    loadReports()
  }, [])

  const convertAmount = React.useCallback((amountAZN: number) => {
    const rate = exchangeRates.find((item) => item.code === displayCurrency)?.rateToAZN ?? 1
    return rate > 0 ? amountAZN / rate : amountAZN
  }, [displayCurrency, exchangeRates])

  const formatMoney = React.useCallback((amountAZN: number) => (
    `${convertAmount(amountAZN).toLocaleString('az-AZ', { maximumFractionDigits: 2 })} ${displayCurrency}`
  ), [convertAmount, displayCurrency])

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analitika və Hesabatlar</h1>
          <p className="text-muted-foreground">Biznes performansı və statistikalar</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={displayCurrency} onValueChange={setDisplayCurrency}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {exchangeRates.map((rate) => (
                <SelectItem key={rate.code} value={rate.code}>
                  {rate.code}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Bu Həftə</SelectItem>
              <SelectItem value="month">Bu Ay</SelectItem>
              <SelectItem value="quarter">Bu Rüb</SelectItem>
              <SelectItem value="year">Bu İl</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="size-4" />
            Hesabat İxrac Et
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Satış</p>
                <p className="text-2xl font-bold">{summary.totalSales}</p>
                <div className="flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="size-4" />
                  {summary.totalSalesChange >= 0 ? '+' : ''}{summary.totalSalesChange}%
                </div>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <BarChart3 className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Yeni Müştərilər</p>
                <p className="text-2xl font-bold">{summary.newCustomers}</p>
                <div className="flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="size-4" />
                  {summary.newCustomersChange >= 0 ? '+' : ''}{summary.newCustomersChange}%
                </div>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-success/10">
                <Users className="size-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Orta Sifariş</p>
                <p className="text-2xl font-bold">{formatMoney(summary.averageOrderValue)}</p>
                <div className="flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="size-4" />
                  {summary.averageOrderValueChange >= 0 ? '+' : ''}{summary.averageOrderValueChange}%
                </div>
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
                <p className="text-sm text-muted-foreground">Konversiya</p>
                <p className="text-2xl font-bold">{summary.conversionRate}%</p>
                <div className="flex items-center gap-1 text-sm text-destructive">
                  <ArrowDownRight className="size-4" />
                  {summary.conversionRateChange >= 0 ? '+' : ''}{summary.conversionRateChange}%
                </div>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <PieChart className="size-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Ümumi Baxış</TabsTrigger>
          <TabsTrigger value="destinations">Destinasiyalar</TabsTrigger>
          <TabsTrigger value="packages">Paketlər</TabsTrigger>
          <TabsTrigger value="templates">Hesabat Şablonları</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Aylıq Satış Trendi</CardTitle>
                <CardDescription>Son 6 ay satış və rezervasiya sayı</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlySales}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number, name: string) =>
                          name === 'Satış (AZN)' ? [formatMoney(value), name] : [value, name]
                        }
                      />
                      <Bar dataKey="sales" fill="hsl(var(--primary))" name="Satış (AZN)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="bookings" fill="hsl(var(--success))" name="Rezervasiya" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Destinasiya Paylaşımı</CardTitle>
                <CardDescription>Satışların istiqamətlərə görə bölgüsü</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={salesByDestination}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => `${name} ${value}%`}
                      >
                        {salesByDestination.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [`${value}%`, 'Pay']} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Müştəri Seqmentləri</CardTitle>
              <CardDescription>Müştəri tipləri üzrə satış analizi</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-medium">Seqment</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Müştəri Sayı</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Gəlir</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Ort. Sifariş</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerSegments.map((seg) => (
                      <tr key={seg.segment} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="px-4 py-4 font-medium">{seg.segment}</td>
                        <td className="px-4 py-4 text-right">{seg.count}</td>
                        <td className="px-4 py-4 text-right font-medium">
                          {formatMoney(seg.revenue)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          {seg.count > 0 ? formatMoney(Math.round(seg.revenue / seg.count)) : `0 ${displayCurrency}`}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <Badge variant="secondary">
                            {customerSegments.reduce((sum, item) => sum + item.revenue, 0) > 0
                              ? ((seg.revenue / customerSegments.reduce((sum, item) => sum + item.revenue, 0)) * 100).toFixed(1)
                              : '0.0'}%
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="packages" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Top Paketlər</CardTitle>
              <CardDescription>Ən çox satılan tur paketləri</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topPackages.map((pkg, index) => (
                  <div
                    key={pkg.name}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{pkg.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {pkg.bookings} rezervasiya
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatMoney(pkg.revenue)}</p>
                      <div
                        className={`flex items-center justify-end gap-1 text-sm ${
                          pkg.growth >= 0 ? 'text-success' : 'text-destructive'
                        }`}
                      >
                        {pkg.growth >= 0 ? (
                          <ArrowUpRight className="size-4" />
                        ) : (
                          <ArrowDownRight className="size-4" />
                        )}
                        {pkg.growth >= 0 ? '+' : ''}
                        {pkg.growth}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {reportTemplates.map((template) => {
              const Icon = reportTemplateIcons[template.iconKey as keyof typeof reportTemplateIcons] ?? BarChart3
              return (
              <Card key={template.id} className="hover:border-primary/50 cursor-pointer transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                        <Icon className="size-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{template.name}</h3>
                        <p className="text-sm text-muted-foreground">{template.description}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Son yaradılma: {template.lastGenerated}
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Download className="size-4" />
                      Yarat
                    </Button>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="destinations">
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground">Destinasiya analitikası tezliklə...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
