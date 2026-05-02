'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Crown, Building2, User, Users, TrendingUp, ArrowRight, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from '@/hooks/use-toast'
import { listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

const colorStyles: Record<string, { bg: string; text: string; border: string }> = {
  warning: { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/20' },
  primary: { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/20' },
  muted: { bg: 'bg-muted', text: 'text-muted-foreground', border: 'border-muted' },
  success: { bg: 'bg-success/10', text: 'text-success', border: 'border-success/20' },
}

export default function SegmentsPage() {
  const router = useRouter()
  const [segments, setSegments] = useState<Array<{
    id: 'vip' | 'corporate' | 'regular' | 'new'
    name: string
    description: string
    color: string
    growth: number
    criteria: string[]
    customers: number
    totalRevenue: number
    avgSpending: number
  }>>([])

  useEffect(() => {
    const loadSegments = async () => {
      try {
        const data = await listPageData<typeof segments>('customer-segments')
        setSegments(data)
      } catch (error) {
        toast({
          title: 'Seqmentlər yüklənmədi',
          description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
        })
      }
    }

    void loadSegments()
  }, [])

  const decoratedSegments = segments.map((segment) => ({
    ...segment,
    icon:
      segment.id === 'vip'
        ? Crown
        : segment.id === 'corporate'
          ? Building2
          : segment.id === 'new'
            ? Users
            : User,
  }))
  const totalCustomers = decoratedSegments.reduce((sum, s) => sum + s.customers, 0)

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Müştəri Seqmentasiyası</h1>
          <p className="text-muted-foreground">
            Müştərilərinizi seqmentlərə ayırın və hədəfli kampaniyalar aparın
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() =>
            toast({
              title: 'Seqment parametrləri',
              description: 'Hazırkı seqmentasiya rezervasiya sayı, dövriyyə və aktivliyə görə hesablanır',
            })
          }
        >
          <Settings className="mr-2 size-4" />
          Seqment Parametrləri
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {decoratedSegments.map((segment) => {
          const Icon = segment.icon
          const colors = colorStyles[segment.color]
          const percentage = totalCustomers > 0 ? (segment.customers / totalCustomers) * 100 : 0

          return (
            <Card key={segment.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn('flex size-12 items-center justify-center rounded-xl', colors.bg)}>
                      <Icon className={cn('size-6', colors.text)} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{segment.name}</CardTitle>
                      <CardDescription>{segment.description}</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn('gap-1', colors.bg, colors.text, colors.border)}>
                    <TrendingUp className="size-3" />
                    +{segment.growth}%
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-2xl font-bold">{segment.customers}</p>
                    <p className="text-xs text-muted-foreground">Müştəri</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{(segment.totalRevenue / 1000).toFixed(0)}k</p>
                    <p className="text-xs text-muted-foreground">Ümumi Gəlir</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{(segment.avgSpending / 1000).toFixed(1)}k</p>
                    <p className="text-xs text-muted-foreground">Ort. Xərc</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Paylaşım</span>
                    <span className="font-medium">{percentage.toFixed(1)}%</span>
                  </div>
                  <Progress value={percentage} className="h-2" />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Kriteriyalar:</p>
                  <ul className="space-y-1">
                    {segment.criteria.map((criterion, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className={cn('size-1.5 rounded-full', colors.bg, colors.text.replace('text-', 'bg-'))} />
                        {criterion}
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant="ghost"
                  className="w-full justify-between"
                  onClick={() => {
                    if (segment.id === 'new') {
                      toast({
                        title: segment.name,
                        description: `${segment.customers} müştəri son 30 gün ərzində əlavə olunub`,
                      })
                      return
                    }

                    router.push(`/customers?segment=${segment.id}`)
                  }}
                >
                  Seqmenti göstər
                  <ArrowRight className="size-4" />
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Seqment Müqayisəsi</CardTitle>
          <CardDescription>Seqmentlər arasında performans müqayisəsi</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {decoratedSegments.map((segment) => {
              const Icon = segment.icon
              const colors = colorStyles[segment.color]
              const maxRevenue = Math.max(...segments.map((item) => item.totalRevenue), 1)
              const revenuePercentage = (segment.totalRevenue / maxRevenue) * 100

              return (
                <div key={segment.id} className="flex items-center gap-4">
                  <div className={cn('flex size-10 items-center justify-center rounded-lg shrink-0', colors.bg)}>
                    <Icon className={cn('size-5', colors.text)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium">{segment.name}</span>
                      <span className="text-sm font-semibold">
                        {(segment.totalRevenue / 1000000).toFixed(2)}M AZN
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all', colors.bg, colors.text.replace('text-', 'bg-'))}
                        style={{ width: `${revenuePercentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
