'use client'

import * as React from 'react'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Download,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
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

const defaultMonthlyData = [
  { month: 'Yan', revenue: 145000, expenses: 98000, profit: 47000 },
  { month: 'Fev', revenue: 132000, expenses: 89000, profit: 43000 },
  { month: 'Mar', revenue: 178000, expenses: 112000, profit: 66000 },
  { month: 'Apr', revenue: 195000, expenses: 125000, profit: 70000 },
  { month: 'May', revenue: 210000, expenses: 142000, profit: 68000 },
  { month: 'İyn', revenue: 248000, expenses: 165000, profit: 83000 },
  { month: 'İyl', revenue: 285000, expenses: 185000, profit: 100000 },
  { month: 'Avq', revenue: 275000, expenses: 178000, profit: 97000 },
  { month: 'Sen', revenue: 198000, expenses: 132000, profit: 66000 },
  { month: 'Okt', revenue: 165000, expenses: 108000, profit: 57000 },
  { month: 'Noy', revenue: 142000, expenses: 95000, profit: 47000 },
  { month: 'Dek', revenue: 178000, expenses: 115000, profit: 63000 },
]

const defaultCategoryBreakdown = [
  { category: 'Turlar', revenue: 850000, expenses: 620000, profit: 230000, margin: 27.1 },
  { category: 'Aviabiletlər', revenue: 420000, expenses: 385000, profit: 35000, margin: 8.3 },
  { category: 'Otellər', revenue: 380000, expenses: 295000, profit: 85000, margin: 22.4 },
  { category: 'Transfer', revenue: 120000, expenses: 78000, profit: 42000, margin: 35.0 },
  { category: 'Viza', revenue: 95000, expenses: 45000, profit: 50000, margin: 52.6 },
  { category: 'Sığorta', revenue: 65000, expenses: 35000, profit: 30000, margin: 46.2 },
]

const defaultSummary = {
  totalRevenue: 2351000,
  totalExpenses: 1544000,
  grossProfit: 807000,
  netProfit: 687000,
  profitMargin: 29.2,
  revenueGrowth: 18.5,
  expenseGrowth: 12.3,
}

export default function ProfitLossPage() {
  const [period, setPeriod] = React.useState('year')
  const [monthlyData, setMonthlyData] = React.useState(defaultMonthlyData)
  const [categoryBreakdown, setCategoryBreakdown] = React.useState(defaultCategoryBreakdown)
  const [summary, setSummary] = React.useState(defaultSummary)
  const [exchangeRates, setExchangeRates] = React.useState<Array<{ code: string; rateToAZN: number }>>([{ code: 'AZN', rateToAZN: 1 }])
  const [displayCurrency, setDisplayCurrency] = React.useState('AZN')

  React.useEffect(() => {
    const loadProfitLoss = async () => {
      try {
        const response = await fetch('/api/page-data/profit-loss', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setMonthlyData(data.monthlyData ?? defaultMonthlyData)
        setCategoryBreakdown(data.categoryBreakdown ?? defaultCategoryBreakdown)
        setSummary(data.summary ?? defaultSummary)
        setExchangeRates(data.exchangeRates ?? [{ code: 'AZN', rateToAZN: 1 }])
      } catch (error) {
        console.error('Mənfəət/zərər dataları yüklənmədi:', error)
      }
    }

    loadProfitLoss()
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
          <h1 className="text-2xl font-bold tracking-tight">Mənfəət / Zərər Hesabatı</h1>
          <p className="text-muted-foreground">Maliyyə performansının ümumi görünüşü</p>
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
              <SelectItem value="month">Bu Ay</SelectItem>
              <SelectItem value="quarter">Bu Rüb</SelectItem>
              <SelectItem value="year">Bu İl</SelectItem>
              <SelectItem value="custom">Xüsusi</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2">
            <Download className="size-4" />
            İxrac Et
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Gəlir</p>
                <p className="text-2xl font-bold">{formatMoney(summary.totalRevenue)}</p>
                <div className="flex items-center gap-1 text-sm text-success">
                  <ArrowUpRight className="size-4" />
                  <span>+{summary.revenueGrowth}% keçən ilə nisbətən</span>
                </div>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-success/10">
                <TrendingUp className="size-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Xərclər</p>
                <p className="text-2xl font-bold">{formatMoney(summary.totalExpenses)}</p>
                <div className="flex items-center gap-1 text-sm text-warning">
                  <ArrowUpRight className="size-4" />
                  <span>+{summary.expenseGrowth}% keçən ilə nisbətən</span>
                </div>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-warning/10">
                <TrendingDown className="size-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Xalis Mənfəət</p>
                <p className="text-2xl font-bold">{formatMoney(summary.netProfit)}</p>
                <Badge variant="secondary" className="bg-success/10 text-success">
                  Müsbət
                </Badge>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <DollarSign className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Mənfəət Marjası</p>
                <p className="text-2xl font-bold">{summary.profitMargin}%</p>
                <p className="text-sm text-muted-foreground">Sənaye ortalaması: 22%</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <TrendingUp className="size-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Aylıq Gəlir vs Xərc</CardTitle>
            <CardDescription>12 aylıq maliyyə trendi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--success))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--success))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [formatMoney(value), '']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--success))"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    name="Gəlir"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="hsl(var(--destructive))"
                    fillOpacity={1}
                    fill="url(#colorExpenses)"
                    name="Xərclər"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Aylıq Mənfəət</CardTitle>
            <CardDescription>Xalis mənfəət trendi</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [formatMoney(value), 'Mənfəət']}
                  />
                  <Bar dataKey="profit" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kateqoriyaya Görə Təhlil</CardTitle>
          <CardDescription>Xidmət növləri üzrə gəlir və mənfəət</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">Kateqoriya</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Gəlir</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Xərclər</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Mənfəət</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">Marja %</th>
                </tr>
              </thead>
              <tbody>
                {categoryBreakdown.map((cat) => (
                  <tr key={cat.category} className="border-b last:border-0 hover:bg-muted/50">
                    <td className="px-4 py-4 font-medium">{cat.category}</td>
                    <td className="px-4 py-4 text-right text-success">
                      {formatMoney(cat.revenue)}
                    </td>
                    <td className="px-4 py-4 text-right text-destructive">
                      {formatMoney(cat.expenses)}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold">
                      {formatMoney(cat.profit)}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Badge
                        variant="secondary"
                        className={
                          cat.margin > 30
                            ? 'bg-success/10 text-success'
                            : cat.margin > 15
                            ? 'bg-warning/10 text-warning'
                            : 'bg-muted text-muted-foreground'
                        }
                      >
                        {cat.margin}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/50 font-semibold">
                  <td className="px-4 py-4">Cəmi</td>
                  <td className="px-4 py-4 text-right text-success">
                    {formatMoney(summary.totalRevenue)}
                  </td>
                  <td className="px-4 py-4 text-right text-destructive">
                    {formatMoney(summary.totalExpenses)}
                  </td>
                  <td className="px-4 py-4 text-right">{formatMoney(summary.netProfit)}</td>
                  <td className="px-4 py-4 text-right">
                    <Badge variant="secondary" className="bg-success/10 text-success">
                      {summary.profitMargin}%
                    </Badge>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
