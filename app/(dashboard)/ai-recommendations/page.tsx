'use client'

import * as React from 'react'
import {
  Sparkles,
  TrendingUp,
  Users,
  Target,
  Lightbulb,
  ArrowRight,
  ThumbsUp,
  ThumbsDown,
  Clock,
  DollarSign,
  MapPin,
  Calendar,
  Zap,
  RefreshCw,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const defaultAiInsights = [
  {
    id: 1,
    type: 'opportunity',
    title: 'İstanbul turlarında artım potensialı',
    description:
      'Son 2 həftədə İstanbul turlarına maraq 35% artıb. Əlavə paketlər təklif etməyi tövsiyə edirik.',
    impact: 'high',
    potential: '15,000 AZN',
    confidence: 89,
    action: 'Yeni paket yarat',
    category: 'Satış',
  },
  {
    id: 2,
    type: 'warning',
    title: 'Antalya otel qiymətləri artacaq',
    description:
      'Təchizatçı datasına əsasən, iyun ayında Antalya otel qiymətləri 20% artacaq. Erkən rezervasiyalar tövsiyə olunur.',
    impact: 'medium',
    potential: 'Xərc qənaəti',
    confidence: 76,
    action: 'Erkən rezervasiya',
    category: 'Təchizat',
  },
  {
    id: 3,
    type: 'customer',
    title: 'VIP müştəri seqmenti aktivləşmə fürsəti',
    description:
      '45 VIP müştəri son 3 aydır rezervasiya etməyib. Xüsusi təklif kampaniyası ilə yenidən cəlb etmək mümkündür.',
    impact: 'high',
    potential: '28,000 AZN',
    confidence: 82,
    action: 'Kampaniya başlat',
    category: 'CRM',
  },
  {
    id: 4,
    type: 'efficiency',
    title: 'Viza prosesini optimallaşdır',
    description:
      'Viza müraciətlərinin orta emal müddəti 5 gündür. Avtomatlaşdırma ilə 2 günə endirmək mümkündür.',
    impact: 'medium',
    potential: 'Vaxt qənaəti',
    confidence: 91,
    action: 'Prosesi yenilə',
    category: 'Əməliyyat',
  },
]

const defaultPricingRecommendations = [
  {
    package: 'İstanbul Klassik 4 Gecə',
    currentPrice: 1450,
    suggestedPrice: 1580,
    reason: 'Tələb artımı və rəqabət analizi',
    expectedIncrease: '+9%',
    confidence: 85,
  },
  {
    package: 'Dubai Premium 5 Gecə',
    currentPrice: 2890,
    suggestedPrice: 2750,
    reason: 'Mövsüm endirim strategiyası',
    expectedIncrease: '+15% konversiya',
    confidence: 78,
  },
  {
    package: 'Roma-Florensiya 6 Gecə',
    currentPrice: 2500,
    suggestedPrice: 2650,
    reason: 'Aşağı təklif, yüksək tələb',
    expectedIncrease: '+6%',
    confidence: 72,
  },
]

const defaultCustomerSegmentInsights = [
  {
    segment: 'Honeymoon Cütlükləri',
    size: 156,
    avgSpend: 3200,
    recommendation: 'Premium romantik paketlər təklif edin',
    trend: 'up',
  },
  {
    segment: 'Ailə Turizmi',
    size: 312,
    avgSpend: 2100,
    recommendation: 'Uşaq-dostu aktivitələr əlavə edin',
    trend: 'up',
  },
  {
    segment: 'İş Səfərləri',
    size: 89,
    avgSpend: 1800,
    recommendation: 'VIP transfer və otel yüksəltməsi',
    trend: 'stable',
  },
  {
    segment: 'Qrup Turları',
    size: 67,
    avgSpend: 1450,
    recommendation: 'Erkən rezervasiya endirimi verin',
    trend: 'down',
  },
]

const impactColors: Record<string, string> = {
  high: 'bg-success/10 text-success',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-muted text-muted-foreground',
}

const typeIcons: Record<string, React.ElementType> = {
  opportunity: TrendingUp,
  warning: Target,
  customer: Users,
  efficiency: Zap,
}

export default function AIRecommendationsPage() {
  const [aiInsights, setAiInsights] = React.useState(defaultAiInsights)
  const [pricingRecommendations, setPricingRecommendations] = React.useState(defaultPricingRecommendations)
  const [customerSegmentInsights, setCustomerSegmentInsights] = React.useState(defaultCustomerSegmentInsights)
  const [summary, setSummary] = React.useState({
    activeRecommendations: 4,
    potentialRevenue: 43000,
    averageConfidence: 84.5,
    lastAnalysis: '2 saat',
  })

  React.useEffect(() => {
    const loadAIData = async () => {
      try {
        const response = await fetch('/api/page-data/ai-recommendations', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setAiInsights(data.aiInsights ?? defaultAiInsights)
        setPricingRecommendations(data.pricingRecommendations ?? defaultPricingRecommendations)
        setCustomerSegmentInsights(data.customerSegmentInsights ?? defaultCustomerSegmentInsights)
        setSummary(data.summary ?? summary)
      } catch (error) {
        console.error('AI tövsiyələri yüklənmədi:', error)
      }
    }

    loadAIData()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Tövsiyələr</h1>
          <p className="text-muted-foreground">
            Süni intellekt əsaslı biznes tövsiyələri və anlayışlar
          </p>
        </div>
        <Button className="gap-2">
          <RefreshCw className="size-4" />
          Yenilə
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <Lightbulb className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Aktiv Tövsiyələr</p>
                <p className="text-2xl font-bold">{summary.activeRecommendations}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-success/10">
                <DollarSign className="size-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Potensial Gəlir</p>
                <p className="text-2xl font-bold">{summary.potentialRevenue.toLocaleString()} AZN</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-warning/10">
                <Target className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ort. Etibarlılıq</p>
                <p className="text-2xl font-bold">{summary.averageConfidence}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <Clock className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Son Analiz</p>
                <p className="text-2xl font-bold">{summary.lastAnalysis}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="insights" className="space-y-6">
        <TabsList>
          <TabsTrigger value="insights">Tövsiyələr</TabsTrigger>
          <TabsTrigger value="pricing">Qiymət Optimizasiyası</TabsTrigger>
          <TabsTrigger value="segments">Müştəri Seqmentləri</TabsTrigger>
        </TabsList>

        <TabsContent value="insights" className="space-y-4">
          {aiInsights.map((insight) => {
            const TypeIcon = typeIcons[insight.type]
            return (
              <Card key={insight.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                        <TypeIcon className="size-6 text-primary" />
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{insight.title}</h3>
                          <Badge variant="secondary" className={impactColors[insight.impact]}>
                            {insight.impact === 'high'
                              ? 'Yüksək'
                              : insight.impact === 'medium'
                              ? 'Orta'
                              : 'Aşağı'}{' '}
                            Təsir
                          </Badge>
                          <Badge variant="outline">{insight.category}</Badge>
                        </div>
                        <p className="text-muted-foreground">{insight.description}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <DollarSign className="size-4 text-success" />
                            <span className="font-medium text-success">{insight.potential}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">Etibarlılıq:</span>
                            <Progress value={insight.confidence} className="w-24 h-2" />
                            <span className="font-medium">{insight.confidence}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon">
                        <ThumbsDown className="size-4" />
                      </Button>
                      <Button variant="outline" size="icon">
                        <ThumbsUp className="size-4" />
                      </Button>
                      <Button className="gap-2">
                        {insight.action}
                        <ArrowRight className="size-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dinamik Qiymət Tövsiyələri</CardTitle>
              <CardDescription>
                Bazar analizi və tələb proqnozuna əsaslanan qiymət optimizasiyası
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-medium">Paket</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Cari Qiymət</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">Təklif</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Səbəb</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Etibarlılıq</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Əməliyyat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricingRecommendations.map((rec) => (
                      <tr key={rec.package} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="px-4 py-4 font-medium">{rec.package}</td>
                        <td className="px-4 py-4 text-right">{rec.currentPrice} AZN</td>
                        <td className="px-4 py-4 text-right">
                          <span
                            className={`font-semibold ${
                              rec.suggestedPrice > rec.currentPrice
                                ? 'text-success'
                                : 'text-warning'
                            }`}
                          >
                            {rec.suggestedPrice} AZN
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm text-muted-foreground">{rec.reason}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <Progress value={rec.confidence} className="w-16 h-2" />
                            <span className="text-sm">{rec.confidence}%</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center">
                          <Button size="sm">Tətbiq Et</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {customerSegmentInsights.map((segment) => (
              <Card key={segment.segment}>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{segment.segment}</h3>
                        <p className="text-sm text-muted-foreground">{segment.size} müştəri</p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={
                          segment.trend === 'up'
                            ? 'bg-success/10 text-success'
                            : segment.trend === 'down'
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-muted text-muted-foreground'
                        }
                      >
                        {segment.trend === 'up'
                          ? 'Artım'
                          : segment.trend === 'down'
                          ? 'Azalma'
                          : 'Sabit'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Orta xərclə</span>
                      <span className="font-semibold">{segment.avgSpend} AZN</span>
                    </div>
                    <div className="rounded-lg bg-primary/5 p-3">
                      <div className="flex items-start gap-2">
                        <Sparkles className="size-4 mt-0.5 text-primary" />
                        <p className="text-sm">{segment.recommendation}</p>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full gap-2">
                      Seqmenti Görüntülə
                      <ArrowRight className="size-4" />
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
