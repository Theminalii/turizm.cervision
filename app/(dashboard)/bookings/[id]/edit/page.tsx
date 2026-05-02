'use client'

import { useState, useEffect, type FormEvent } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Loader, AlertCircle, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

interface Booking {
  id: number
  booking_number: string
  customer_name: string
  service_type: string
  destination: string
  booking_date: string
  amount: number
  status: string
  created_at: string
  updated_at: string
  passengers: Array<{
    id: number
    name: string
    passport_number: string
    birth_date: string
  }>
}

export default function EditBookingPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    customer_name: '',
    service_type: '',
    destination: '',
    booking_date: '',
    amount: '',
    status: '',
  })

  const [passengers, setPassengers] = useState<Array<{
    id: number
    name: string
    passport_number: string
    birth_date: string
  }>>([])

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
      setFormData({
        customer_name: data.customer_name,
        service_type: data.service_type,
        destination: data.destination,
        booking_date: data.booking_date,
        amount: data.amount.toString(),
        status: data.status,
      })
      setPassengers(data.passengers || [])
    } catch (err) {
      setError('Məlumatları gətirmə xətası: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const addPassenger = () => {
    setPassengers([...passengers, { id: Date.now(), name: '', passport_number: '', birth_date: '' }])
  }

  const removePassenger = (id: number) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter(p => p.id !== id))
    }
  }

  const updatePassenger = (id: number, field: string, value: string) => {
    setPassengers(passengers.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ))
  }

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault()

    try {
      setSaving(true)
      const response = await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          customer_name: formData.customer_name,
          service_type: formData.service_type,
          destination: formData.destination,
          booking_date: formData.booking_date,
          amount: parseFloat(formData.amount),
          status: formData.status,
          passengers: passengers.filter(p => p.name && p.passport_number && p.birth_date),
        }),
      })

      if (!response.ok) throw new Error('Yadda saxlanmadı')
      
      alert('Rezervasiya uğurla güncəlləndi!')
      router.push('/bookings')
    } catch (err) {
      alert('Xəta: ' + (err as Error).message)
    } finally {
      setSaving(false)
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/bookings">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Rezervasiyanı Redaktə Et</h1>
          <p className="text-muted-foreground">{booking.booking_number}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Rezervasiya Məlumatları</CardTitle>
          <CardDescription>Aşağıdakı məlumatları redaktə edin</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Müştəri Adı</Label>
                <Input 
                  value={formData.customer_name}
                  onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Xidmət Tipi</Label>
                <Select value={formData.service_type} onValueChange={(value) => setFormData({...formData, service_type: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flight">Uçuş</SelectItem>
                    <SelectItem value="hotel">Otel</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                    <SelectItem value="tour">Tur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Destinasiya</Label>
              <Input 
                value={formData.destination}
                onChange={(e) => setFormData({...formData, destination: e.target.value})}
                required
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tarix</Label>
                <Input 
                  type="date"
                  value={formData.booking_date}
                  onChange={(e) => setFormData({...formData, booking_date: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Məbləğ (AZN)</Label>
                <Input 
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="confirmed">Təsdiqlənib</SelectItem>
                  <SelectItem value="pending">Gözləyir</SelectItem>
                  <SelectItem value="processing">İşlənir</SelectItem>
                  <SelectItem value="cancelled">Ləğv edilib</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sərnişinlər</CardTitle>
            <CardDescription>Səyahət edəcək şəxslərin məlumatları</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={addPassenger}>
            <Plus className="mr-2 size-4" />
            Sərnişin Əlavə Et
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {passengers.map((passenger, index) => (
            <div key={passenger.id} className="space-y-4">
              {index > 0 && <Separator />}
              <div className="flex items-center justify-between">
                <Label className="text-base">Sərnişin {index + 1}</Label>
                {passengers.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    onClick={() => removePassenger(passenger.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Ad Soyad</Label>
                  <Input
                    value={passenger.name}
                    onChange={(e) => updatePassenger(passenger.id, 'name', e.target.value)}
                    placeholder="Ad Soyad"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Pasport Nömrəsi</Label>
                  <Input
                    value={passenger.passport_number}
                    onChange={(e) => updatePassenger(passenger.id, 'passport_number', e.target.value)}
                    placeholder="AA1234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Doğum Tarixi</Label>
                  <Input
                    type="date"
                    value={passenger.birth_date}
                    onChange={(e) => updatePassenger(passenger.id, 'birth_date', e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" asChild>
          <Link href="/bookings">Ləğv et</Link>
        </Button>
        <Button onClick={() => void handleSubmit()} disabled={saving}>
          {saving ? 'Yadda saxlanılır...' : 'Dəyişiklikləri yadda saxla'}
        </Button>
      </div>
    </div>
  )
}
