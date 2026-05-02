'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader, AlertCircle, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Booking {
  id: number
  booking_number: string
  customer_id?: number | null
  package_id?: number | null
  customer_name: string
  customer?: {
    id: number
    name: string
    email?: string | null
    phone?: string | null
    passport_number?: string | null
    birth_date?: string | null
    address?: string | null
  } | null
  package?: {
    id: number
    name: string
    description?: string | null
    destination?: string | null
    duration_nights?: number | null
    total_cost?: number
    total_price?: number
    items?: Array<{
      id?: string
      type?: string
      title?: string
      description?: string
      cost?: number
      price?: number
    }>
  } | null
  service_type: string
  destination: string
  booking_date: string
  amount: number
  status: string
  metadata?: {
    pricing?: {
      cost_amount?: number
      sale_amount?: number
    }
    customer_snapshot?: {
      id?: number | null
      name?: string | null
      email?: string | null
      phone?: string | null
      passport_number?: string | null
      birth_date?: string | null
      address?: string | null
    } | null
    package_snapshot?: {
      id?: number
      name?: string
      description?: string | null
      destination?: string | null
      duration_nights?: number | null
      total_cost?: number
      total_price?: number
      items?: Array<{
        id?: string
        type?: string
        title?: string
        description?: string
        cost?: number
        price?: number
      }>
    } | null
    service_segments?: Array<{
      id?: string
      type?: string
      title?: string
      description?: string
      origin?: string | null
      destination?: string | null
      start_date?: string | null
      end_date?: string | null
      supplier?: string | null
      quantity?: number | null
      cost?: number
      price?: number
    }>
    generated_agreement?: {
      fileName?: string
      contentType?: string
      template?: string
      content?: string
      generatedAt?: string
    } | null
    service_details?: Record<string, string | number | null>
  }
  created_at: string
  updated_at: string
  passengers: Array<{
    id: number
    name: string
    passport_number: string
    birth_date: string
  }>
}

const typeLabels: Record<string, string> = {
  flight: 'Uçuş',
  hotel: 'Otel',
  transfer: 'Transfer',
  tour: 'Tur',
  activity: 'Aktivlik',
  insurance: 'Sığorta',
  roaming: 'Rouminq',
  service: 'Digər xidmət',
}

const statusLabels: Record<string, string> = {
  confirmed: 'Təsdiqlənib',
  pending: 'Gözləyir',
  processing: 'İşlənir',
  cancelled: 'Ləğv edilib',
}

const hotelRoomTypeLabels: Record<string, string> = {
  single: 'Tək nəfərlik',
  double: 'İki nəfərlik',
  suite: 'Suite',
  family: 'Ailə otağı',
}

const hotelMealPlanLabels: Record<string, string> = {
  bb: 'Səhər yeməyi (BB)',
  hb: 'Yarım pension (HB)',
  fb: 'Tam pension (FB)',
  ai: 'Hər şey daxil (AI)',
  uai: 'Ultra hər şey daxil',
}

const transferVehicleLabels: Record<string, string> = {
  sedan: 'Sedan',
  minivan: 'Minivan',
  vip: 'VIP',
  bus: 'Avtobus',
}

function formatDateValue(value: string | null | undefined) {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('az-AZ')
}

function formatTextValue(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  return String(value)
}

export default function BookingDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBooking()
  }, [id])

  const fetchBooking = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/bookings/${id}`, {
        headers: { 'Accept': 'application/json' },
      })

      if (!response.ok) throw new Error('Rezervasiya tapılmadı')
      const data = await response.json()
      setBooking(data)
    } catch (err) {
      setError('Məlumatları gətirmə xətası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-96">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader className="size-4 animate-spin" />
          Məlumatlar yüklənir...
        </div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="p-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Xəta</h3>
                <p className="text-sm text-red-800">{error}</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={() => router.back()}>
                  Geri qayıt
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pricing = booking.metadata?.pricing
  const customerInfo = booking.customer ?? booking.metadata?.customer_snapshot ?? null
  const packageInfo = booking.package ?? booking.metadata?.package_snapshot
  const packageItems = booking.package?.items ?? booking.metadata?.package_snapshot?.items ?? []
  const serviceSegments = booking.metadata?.service_segments ?? []
  const generatedAgreement = booking.metadata?.generated_agreement ?? null
  const costAmount = pricing?.cost_amount ?? packageInfo?.total_cost ?? 0
  const saleAmount = pricing?.sale_amount ?? booking.amount ?? packageInfo?.total_price ?? 0
  const profitAmount = saleAmount - costAmount
  const serviceDetails = booking.metadata?.service_details ?? {}
  const serviceRows =
    booking.service_type === 'flight'
      ? [
          { label: 'Çıxış Şəhəri', value: formatTextValue(serviceDetails.flightOrigin) },
          { label: 'Təyinat', value: booking.destination },
          { label: 'Aviaşirkət', value: formatTextValue(serviceDetails.flightAirline) },
          { label: 'Sinif', value: formatTextValue(serviceDetails.flightCabinClass) },
          { label: 'Reys Nömrəsi', value: formatTextValue(serviceDetails.flightNumber) },
          { label: 'Gediş Tarixi', value: formatDateValue(booking.booking_date) },
          { label: 'Dönüş Tarixi', value: formatDateValue(typeof serviceDetails.returnDate === 'string' ? serviceDetails.returnDate : null) },
        ]
      : booking.service_type === 'hotel'
        ? [
            { label: 'Otel', value: formatTextValue(serviceDetails.hotelName) },
            { label: 'Şəhər', value: formatTextValue(serviceDetails.hotelCity) },
            { label: 'Giriş Tarixi', value: formatDateValue(booking.booking_date) },
            { label: 'Çıxış Tarixi', value: formatDateValue(typeof serviceDetails.returnDate === 'string' ? serviceDetails.returnDate : null) },
            { label: 'Otaq Tipi', value: hotelRoomTypeLabels[String(serviceDetails.hotelRoomType ?? '')] ?? formatTextValue(serviceDetails.hotelRoomType) },
            { label: 'Qidalanma', value: hotelMealPlanLabels[String(serviceDetails.hotelMealPlan ?? '')] ?? formatTextValue(serviceDetails.hotelMealPlan) },
            { label: 'Otaq Sayı', value: formatTextValue(serviceDetails.hotelRoomCount) },
          ]
        : booking.service_type === 'transfer'
          ? [
              { label: 'Götürülmə Yeri', value: formatTextValue(serviceDetails.transferPickup) },
              { label: 'Çatdırılma Yeri', value: formatTextValue(serviceDetails.transferDropoff) },
              { label: 'Nəqliyyat Tipi', value: transferVehicleLabels[String(serviceDetails.transferVehicleType ?? '')] ?? formatTextValue(serviceDetails.transferVehicleType) },
              { label: 'Transfer Tarixi', value: formatDateValue(typeof serviceDetails.transferDate === 'string' ? serviceDetails.transferDate : booking.booking_date) },
              { label: 'Saat', value: formatTextValue(serviceDetails.transferTime) },
            ]
          : [
              { label: 'Tur Paketi', value: formatTextValue(serviceDetails.tourPackage) },
              { label: 'Başlama Tarixi', value: formatDateValue(typeof serviceDetails.tourStartDate === 'string' ? serviceDetails.tourStartDate : booking.booking_date) },
              { label: 'Destinasiya', value: booking.destination },
              { label: 'Qeydlər', value: formatTextValue(serviceDetails.tourNotes) },
            ]

  const handleDownloadAgreement = () => {
    if (!generatedAgreement?.content) return
    const blob = new Blob([generatedAgreement.content], { type: generatedAgreement.contentType || 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = generatedAgreement.fileName || `${booking.booking_number}-muqavile.txt`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/bookings">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Rezervasiya Detalları</h1>
          <p className="text-muted-foreground">{booking.booking_number}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sərnişin Məlumatları</CardTitle>
              <CardDescription>Səyahət edəcək şəxslər</CardDescription>
            </CardHeader>
            <CardContent>
              {booking.passengers && booking.passengers.length > 0 ? (
                <div className="space-y-4">
                  {booking.passengers.map((passenger, index) => (
                    <div key={passenger.id} className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Sərnişin {index + 1}</h4>
                      <div className="grid gap-2 sm:grid-cols-3">
                        <div>
                          <Label className="text-muted-foreground text-xs">Ad Soyad</Label>
                          <p className="font-medium">{passenger.name}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground text-xs">Pasport Nömrəsi</Label>
                          <p className="font-medium">{passenger.passport_number}</p>
                        </div>
                        <div>
                          <Label className="text-muted-foreground text-xs">Doğum Tarixi</Label>
                          <p className="font-medium">{new Date(passenger.birth_date).toLocaleDateString('az-AZ')}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">Sərnişin məlumatları yoxdur</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rezervasiya Məlumatları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs">Müştəri Adı</Label>
                  <p className="text-lg font-semibold">{booking.customer_name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Rezervasiya Nömrəsi</Label>
                  <p className="text-lg font-semibold">{booking.booking_number}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs">Destinasiya</Label>
                  <p className="text-lg font-semibold">{booking.destination}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Xidmət Tipi</Label>
                  <p className="text-lg font-semibold">{typeLabels[booking.service_type]}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs">Tarix</Label>
                  <p className="text-lg font-semibold">{new Date(booking.booking_date).toLocaleDateString('az-AZ')}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Yaradılma Tarixi</Label>
                  <p className="text-lg font-semibold">{new Date(booking.created_at).toLocaleDateString('az-AZ')}</p>
                </div>
              </div>
              {packageInfo && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label className="text-muted-foreground text-xs">Paket</Label>
                    <p className="text-lg font-semibold">{packageInfo.name ?? '—'}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-xs">Paket Destinasiyası</Label>
                    <p className="text-lg font-semibold">{packageInfo.destination ?? '—'}</p>
                  </div>
                </div>
              )}
              {packageInfo?.description && (
                <div>
                  <Label className="text-muted-foreground text-xs">Paket Təsviri</Label>
                  <p className="text-lg font-semibold">{packageInfo.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Müştəri Əlaqə Məlumatları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs">E-poçt</Label>
                  <p className="text-lg font-semibold">{customerInfo?.email || '—'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Telefon</Label>
                  <p className="text-lg font-semibold">{customerInfo?.phone || '—'}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-muted-foreground text-xs">Pasport Nömrəsi</Label>
                  <p className="text-lg font-semibold">{customerInfo?.passport_number || '—'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Doğum Tarixi</Label>
                  <p className="text-lg font-semibold">{formatDateValue(customerInfo?.birth_date)}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Ünvan</Label>
                <p className="text-lg font-semibold">{customerInfo?.address || '—'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Xidmət Detalları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {serviceRows.map((row) => (
                  <div key={row.label}>
                    <Label className="text-muted-foreground text-xs">{row.label}</Label>
                    <p className="font-medium">{row.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {serviceSegments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Rezervasiya Seqmentləri</CardTitle>
                <CardDescription>Bu rezervasiya üçün ayrıca düzəldilmiş uçuş, otel və əlavə xidmətlər</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {serviceSegments.map((segment, index) => (
                  <div key={segment.id ?? `${segment.title}-${index}`} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">{segment.title || 'Seqment'}</p>
                        <p className="text-sm text-muted-foreground">{segment.description || 'Əlavə qeyd yoxdur'}</p>
                      </div>
                      <Badge variant="outline">{typeLabels[segment.type ?? 'tour'] ?? segment.type ?? 'Xidmət'}</Badge>
                    </div>
                    <div className="mt-3 grid gap-4 sm:grid-cols-3">
                      <div>
                        <Label className="text-muted-foreground text-xs">Marşrut</Label>
                        <p className="font-medium">{formatTextValue(segment.origin)} → {formatTextValue(segment.destination)}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground text-xs">Tarix</Label>
                        <p className="font-medium">{formatDateValue(segment.start_date)} / {formatDateValue(segment.end_date)}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground text-xs">Qiymət</Label>
                        <p className="font-medium">{Number(segment.price ?? 0).toLocaleString('az-AZ')} AZN</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {packageItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Paket Tərkibi</CardTitle>
                <CardDescription>Seçilən paketin bütün komponentləri</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {packageItems.map((item, index) => (
                  <div key={item.id ?? `${item.title}-${index}`} className="rounded-lg border p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold">{item.title ?? 'Paket elementi'}</p>
                        <p className="text-sm text-muted-foreground">{item.description ?? 'Əlavə təsvir yoxdur'}</p>
                      </div>
                      <Badge variant="outline">{typeLabels[item.type ?? 'tour'] ?? item.type ?? 'Xidmət'}</Badge>
                    </div>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <div>
                        <Label className="text-muted-foreground text-xs">Maya</Label>
                        <p className="font-medium">{Number(item.cost ?? 0).toLocaleString('az-AZ')} AZN</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground text-xs">Satış</Label>
                        <p className="font-medium">{Number(item.price ?? 0).toLocaleString('az-AZ')} AZN</p>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge className="text-base px-3 py-1">
                {statusLabels[booking.status]}
              </Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Qiymət</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-muted-foreground text-xs">Maya Dəyəri</Label>
                <p className="text-2xl font-bold">{costAmount.toLocaleString('az-AZ')} AZN</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Satış Qiyməti</Label>
                <p className="text-2xl font-bold">{saleAmount.toLocaleString('az-AZ')} AZN</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Mənfəət</Label>
                <p className="text-xl font-semibold">{profitAmount.toLocaleString('az-AZ')} AZN</p>
              </div>
            </CardContent>
          </Card>

          <Button variant="outline" className="w-full" asChild>
            <Link href={`/bookings/${id}/edit`}>Redaktə et</Link>
          </Button>
          {generatedAgreement?.content && (
            <Button variant="outline" className="w-full gap-2" onClick={handleDownloadAgreement}>
              <Download className="size-4" />
              Müqaviləni yüklə
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
