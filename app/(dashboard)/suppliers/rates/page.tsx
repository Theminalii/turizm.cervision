'use client'

import { useEffect, useState } from 'react'
import { Search, ArrowUpDown, TrendingUp, TrendingDown, Minus, Hotel, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/hooks/use-toast'
import { listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type RateRow = {
  id: number
  hotel: string
  roomType: string
  season: string
  ourRate: number
  competitor1: number
  competitor2: number
  competitor3: number
  commission: number
}

function getPriceComparison(ourRate: number, competitorRate: number) {
  const diff = ((competitorRate - ourRate) / ourRate) * 100
  if (diff > 2) return { status: 'better', diff }
  if (diff < -2) return { status: 'worse', diff }
  return { status: 'similar', diff }
}

function getOverallStatus(rate: RateRow) {
  const comparisons = [
    getPriceComparison(rate.ourRate, rate.competitor1),
    getPriceComparison(rate.ourRate, rate.competitor2),
    getPriceComparison(rate.ourRate, rate.competitor3),
  ]

  const betterCount = comparisons.filter((comparison) => comparison.status === 'better').length
  const worseCount = comparisons.filter((comparison) => comparison.status === 'worse').length

  if (betterCount >= 2) return 'competitive'
  if (worseCount >= 2) return 'expensive'
  return 'average'
}

export default function RatesPage() {
  const [rates, setRates] = useState<RateRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [seasonFilter, setSeasonFilter] = useState<'all' | 'high' | 'mid' | 'low'>('all')

  const loadRates = async () => {
    try {
      const data = await listPageData<RateRow[]>('supplier-rates')
      setRates(data)
    } catch (error) {
      toast({
        title: 'Qiymətlər yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadRates()
  }, [])

  const filteredRates = rates.filter((rate) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      rate.hotel.toLowerCase().includes(query) ||
      rate.roomType.toLowerCase().includes(query)

    const normalizedSeason =
      rate.season.includes('Yüksək') ? 'high' : rate.season.includes('Orta') ? 'mid' : 'low'
    const matchesSeason = seasonFilter === 'all' || normalizedSeason === seasonFilter
    return matchesQuery && matchesSeason
  })

  const competitiveCount = rates.filter((rate) => getOverallStatus(rate) === 'competitive').length
  const expensiveCount = rates.filter((rate) => getOverallStatus(rate) === 'expensive').length
  const averageCommission =
    rates.length > 0 ? rates.reduce((sum, rate) => sum + rate.commission, 0) / rates.length : 0

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Qiymət Müqayisəsi</h1>
          <p className="text-muted-foreground">
            Rəqiblərlə qiymət müqayisəsi aparın
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            void loadRates()
            toast({
              title: 'Qiymətlər yeniləndi',
              description: 'Cari müqayisə cədvəli backend-dən yenidən oxundu',
            })
          }}
        >
          <ArrowUpDown className="mr-2 size-4" />
          Qiymətləri Yenilə
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <TrendingDown className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{competitiveCount}</p>
                <p className="text-xs text-muted-foreground">Rəqabətli Qiymət</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10">
                <TrendingUp className="size-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{expensiveCount}</p>
                <p className="text-xs text-muted-foreground">Yüksək Qiymət</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Hotel className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{new Set(rates.map((rate) => rate.hotel)).size}</p>
                <p className="text-xs text-muted-foreground">Otel</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-warning/10">
                <Calendar className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{averageCommission.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Ort. Kommissiya</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Qiymət Cədvəli</CardTitle>
              <CardDescription>Otaq tipləri üzrə qiymət müqayisəsi</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Otel axtar..."
                  className="pl-8 w-48"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <Select value={seasonFilter} onValueChange={(value: 'all' | 'high' | 'mid' | 'low') => setSeasonFilter(value)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Sezon" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Bütün Sezonlar</SelectItem>
                  <SelectItem value="high">Yüksək Sezon</SelectItem>
                  <SelectItem value="mid">Orta Sezon</SelectItem>
                  <SelectItem value="low">Aşağı Sezon</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Otel / Otaq</TableHead>
                  <TableHead>Sezon</TableHead>
                  <TableHead className="text-center">Bizim Qiymət</TableHead>
                  <TableHead className="text-center">Rəqib 1</TableHead>
                  <TableHead className="text-center">Rəqib 2</TableHead>
                  <TableHead className="text-center">Rəqib 3</TableHead>
                  <TableHead className="text-center">Kommissiya</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRates.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun qiymət tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRates.map((rate) => {
                    const comp1 = getPriceComparison(rate.ourRate, rate.competitor1)
                    const comp2 = getPriceComparison(rate.ourRate, rate.competitor2)
                    const comp3 = getPriceComparison(rate.ourRate, rate.competitor3)
                    const overallStatus = getOverallStatus(rate)

                    return (
                      <TableRow key={rate.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{rate.hotel}</p>
                            <p className="text-xs text-muted-foreground">{rate.roomType}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{rate.season}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-bold text-primary">{rate.ourRate} USD</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span>{rate.competitor1} USD</span>
                            {comp1.status === 'better' && <TrendingDown className="size-4 text-success" />}
                            {comp1.status === 'worse' && <TrendingUp className="size-4 text-destructive" />}
                            {comp1.status === 'similar' && <Minus className="size-4 text-muted-foreground" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span>{rate.competitor2} USD</span>
                            {comp2.status === 'better' && <TrendingDown className="size-4 text-success" />}
                            {comp2.status === 'worse' && <TrendingUp className="size-4 text-destructive" />}
                            {comp2.status === 'similar' && <Minus className="size-4 text-muted-foreground" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <span>{rate.competitor3} USD</span>
                            {comp3.status === 'better' && <TrendingDown className="size-4 text-success" />}
                            {comp3.status === 'worse' && <TrendingUp className="size-4 text-destructive" />}
                            {comp3.status === 'similar' && <Minus className="size-4 text-muted-foreground" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium">{rate.commission}%</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={cn(
                              overallStatus === 'competitive' && 'bg-success/10 text-success border-success/20',
                              overallStatus === 'expensive' && 'bg-destructive/10 text-destructive border-destructive/20',
                              overallStatus === 'average' && 'bg-warning/10 text-warning border-warning/20',
                            )}
                          >
                            {overallStatus === 'competitive' && 'Rəqabətli'}
                            {overallStatus === 'expensive' && 'Yüksək'}
                            {overallStatus === 'average' && 'Orta'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
