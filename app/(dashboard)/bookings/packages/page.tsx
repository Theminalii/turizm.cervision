'use client'

import { useEffect, useId, useState, type ChangeEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, GripVertical, Plane, Hotel, Car, MapPin, Trash2, Shield, Wifi, Save, Pencil, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

interface PackageItem {
  id: string
  type: 'flight' | 'hotel' | 'transfer' | 'activity' | 'insurance' | 'roaming' | 'service'
  title: string
  description: string
  cost: number
  price: number
}

interface SavedPackage {
  id: number
  name: string
  description: string | null
  destination: string | null
  image_url?: string | null
  status?: 'active' | 'inactive' | 'draft'
  duration_nights: number | null
  min_people: number | null
  max_people: number | null
  total_cost: number
  total_price: number
  items: PackageItem[]
}

interface BookingSummary {
  id: number
  package_id?: number | null
}

const serviceIcons = {
  flight: Plane,
  hotel: Hotel,
  transfer: Car,
  activity: MapPin,
  insurance: Shield,
  roaming: Wifi,
  service: Plus,
}

const serviceLabels = {
  flight: 'Uçuş',
  hotel: 'Otel',
  transfer: 'Transfer',
  activity: 'Aktivlik',
  insurance: 'Sığorta',
  roaming: 'Rouminq',
  service: 'Digər xidmət',
}

export default function PackagesPage() {
  const imageInputId = useId()
  const [isLoading, setIsLoading] = useState(false)
  const [packageName, setPackageName] = useState('')
  const [destination, setDestination] = useState('')
  const [durationNights, setDurationNights] = useState('7')
  const [minPeople, setMinPeople] = useState('2')
  const [maxPeople, setMaxPeople] = useState('10')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageError, setImageError] = useState('')
  const [packageStatus, setPackageStatus] = useState<'active' | 'inactive' | 'draft'>('draft')
  const [editingPackageId, setEditingPackageId] = useState<number | null>(null)
  const [savedPackages, setSavedPackages] = useState<SavedPackage[]>([])
  const [packageUsage, setPackageUsage] = useState<Record<number, number>>({})
  const [isLoadingPackages, setIsLoadingPackages] = useState(false)
  const [items, setItems] = useState<PackageItem[]>([
    {
      id: '1',
      type: 'flight',
      title: 'Bakı - İstanbul Uçuşu',
      description: 'Gediş-dönüş, ekonom sinif',
      cost: 350,
      price: 450,
    },
    {
      id: '2',
      type: 'hotel',
      title: 'Hilton Istanbul',
      description: '5 gecə, 2 nəfərlik otaq, səhər yeməyi',
      cost: 800,
      price: 1100,
    },
    {
      id: '3',
      type: 'transfer',
      title: 'Hava Limanı Transferi',
      description: 'Gediş-dönüş VIP transfer',
      cost: 80,
      price: 120,
    },
  ])

  const addItem = (type: PackageItem['type']) => {
    const newItem: PackageItem = {
      id: Date.now().toString(),
      type,
      title: '',
      description: '',
      cost: 0,
      price: 0,
    }
    setItems([...items, newItem])
  }

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const updateItem = (id: string, field: keyof PackageItem, value: string | number) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ))
  }

  const totalCost = items.reduce((sum, item) => sum + item.cost, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.price, 0)
  const totalProfit = totalPrice - totalCost

  const resetForm = () => {
    setEditingPackageId(null)
    setPackageName('')
    setDestination('')
    setDurationNights('7')
    setMinPeople('2')
    setMaxPeople('10')
    setDescription('')
    setImageUrl('')
    setImageError('')
    setPackageStatus('draft')
    setItems([
      {
        id: '1',
        type: 'flight',
        title: 'Bakı - İstanbul Uçuşu',
        description: 'Gediş-dönüş, ekonom sinif',
        cost: 350,
        price: 450,
      },
      {
        id: '2',
        type: 'hotel',
        title: 'Hilton Istanbul',
        description: '5 gecə, 2 nəfərlik otaq, səhər yeməyi',
        cost: 800,
        price: 1100,
      },
      {
        id: '3',
        type: 'transfer',
        title: 'Hava Limanı Transferi',
        description: 'Gediş-dönüş VIP transfer',
        cost: 80,
        price: 120,
      },
    ])
  }

  const loadPackages = async () => {
    try {
      setIsLoadingPackages(true)
      const [packagesResponse, bookingsResponse] = await Promise.all([
        fetch('/api/packages', { headers: { Accept: 'application/json' }, cache: 'no-store' }),
        fetch('/api/bookings', { headers: { Accept: 'application/json' }, cache: 'no-store' }),
      ])

      if (!packagesResponse.ok) {
        throw new Error('Paketlər yüklənmədi')
      }

      const packagesData = await packagesResponse.json()
      setSavedPackages(Array.isArray(packagesData) ? packagesData : [])

      if (bookingsResponse.ok) {
        const bookingsData = await bookingsResponse.json() as BookingSummary[]
        const usage = (Array.isArray(bookingsData) ? bookingsData : []).reduce<Record<number, number>>((acc, booking) => {
          if (booking.package_id) {
            acc[booking.package_id] = (acc[booking.package_id] ?? 0) + 1
          }
          return acc
        }, {})
        setPackageUsage(usage)
      }
    } catch (error) {
      console.error('Packages load error:', error)
    } finally {
      setIsLoadingPackages(false)
    }
  }

  useEffect(() => {
    void loadPackages()
  }, [])

  const startEditPackage = (pkg: SavedPackage) => {
    setEditingPackageId(pkg.id)
    setPackageName(pkg.name)
    setDestination(pkg.destination ?? '')
    setDurationNights(String(pkg.duration_nights ?? ''))
    setMinPeople(String(pkg.min_people ?? ''))
    setMaxPeople(String(pkg.max_people ?? ''))
    setDescription(pkg.description ?? '')
    setImageUrl(pkg.image_url ?? '')
    setImageError('')
    setPackageStatus(pkg.status ?? 'draft')
    setItems(pkg.items?.length ? pkg.items : [])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeletePackage = async (packageId: number) => {
    if (!window.confirm('Bu paketi silmək istəyirsiniz?')) {
      return
    }

    try {
      const response = await fetch(`/api/packages/${packageId}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Paket silinmədi')
      }

      if (editingPackageId === packageId) {
        resetForm()
      }

      await loadPackages()
      alert('Paket silindi')
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Paket silinmədi')
    }
  }

  const handleSavePackage = async () => {
    if (!packageName) {
      alert('Zəhmət olmasa paket adını daxil edin')
      return
    }

    if (items.length === 0) {
      alert('Zəhmət olmasa paketə ən azı bir xidmət əlavə edin')
      return
    }

    setIsLoading(true)
    try {
      const payload = {
        name: packageName,
        description,
        destination,
        image_url: imageUrl || undefined,
        status: packageStatus,
        duration_nights: Number(durationNights) || undefined,
        min_people: Number(minPeople) || undefined,
        max_people: Number(maxPeople) || undefined,
        total_cost: totalCost,
        total_price: totalPrice,
        items: items,
      }

      const response = await fetch(editingPackageId ? `/api/packages/${editingPackageId}` : '/api/packages', {
        method: editingPackageId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (response.ok) {
        alert(editingPackageId ? 'Paket yeniləndi!' : 'Paket uğurla yaradıldı!')
        resetForm()
        await loadPackages()
      } else {
        const error = await response.json()
        alert('Xəta baş verdi: ' + (error.message || 'Bilinməyən xəta'))
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Serverlə əlaqə qurulmadı. Backend-in işlədiyindən əmin olun.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    const normalizedName = file.name.toLowerCase()
    const hasAllowedExtension = allowedExtensions.some((extension) => normalizedName.endsWith(extension))

    if (!allowedTypes.includes(file.type) && !hasAllowedExtension) {
      const message = 'Zəhmət olmasa JPG, JPEG, PNG, WEBP və ya GIF formatında şəkil seçin.'
      setImageError(message)
      event.target.value = ''
      return
    }

    setImageError('')

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Şəkil oxunmadı'))
        reader.readAsDataURL(file)
      })

      setImageUrl(dataUrl)
    } catch (error) {
      console.error('Image upload error:', error)
      setImageError('Şəkil yüklənərkən xəta baş verdi. Yenidən cəhd edin.')
    } finally {
      event.target.value = ''
    }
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
          <h1 className="text-2xl font-bold tracking-tight">Paket Yaratma</h1>
          <p className="text-muted-foreground">Fərdi tur paketi tərtib edin və mövcud paketləri idarə edin</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Paket Məlumatları</CardTitle>
              <CardDescription>Paketin əsas məlumatlarını daxil edin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Paket Adı</Label>
                  <Input 
                    placeholder="Məsələn: İstanbul Romantik Tur"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Destinasiya</Label>
                  <Select value={destination} onValueChange={setDestination}>
                    <SelectTrigger>
                      <SelectValue placeholder="Ölkə/Şəhər seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="İstanbul, Türkiyə">İstanbul, Türkiyə</SelectItem>
                      <SelectItem value="Antalya, Türkiyə">Antalya, Türkiyə</SelectItem>
                      <SelectItem value="Dubay, BƏƏ">Dubay, BƏƏ</SelectItem>
                      <SelectItem value="Tbilisi, Gürcüstan">Tbilisi, Gürcüstan</SelectItem>
                      <SelectItem value="Paris, Fransa">Paris, Fransa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={packageStatus} onValueChange={(value: 'active' | 'inactive' | 'draft') => setPackageStatus(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Status seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Qaralama</SelectItem>
                      <SelectItem value="active">Aktiv</SelectItem>
                      <SelectItem value="inactive">Passiv</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Müddət</Label>
                  <div className="flex items-center gap-2">
                    <Input type="number" min="1" value={durationNights} onChange={(e) => setDurationNights(e.target.value)} />
                    <span className="text-sm text-muted-foreground">gecə</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Min. Nəfər</Label>
                  <Input type="number" min="1" value={minPeople} onChange={(e) => setMinPeople(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Maks. Nəfər</Label>
                  <Input type="number" min="1" value={maxPeople} onChange={(e) => setMaxPeople(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Təsvir</Label>
                <Textarea 
                  placeholder="Paket haqqında ətraflı məlumat..."
                  className="min-h-24"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Paket Şəkli</Label>
                <input
                  id={imageInputId}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={(event) => void handleImageUpload(event)}
                />
                <label
                  htmlFor={imageInputId}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition hover:border-primary hover:bg-muted/40"
                >
                  <div className="rounded-full bg-muted p-3 mb-3">
                    <Plus className="size-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">Şəkil yükləmək üçün klikləyin</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Paket üçün şəkil yükləyin. JPG, JPEG, PNG, WEBP və GIF formatlarını qəbul edir.
                  </p>
                </label>
                {imageError && <p className="text-sm text-destructive">{imageError}</p>}
                {imageUrl && (
                  <div className="overflow-hidden rounded-lg border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt={packageName || 'Paket şəkli'} className="h-40 w-full object-cover" />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Paket Tərkibi</CardTitle>
                <CardDescription>Paketə daxil olan xidmətlər</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => addItem('flight')}>
                  <Plane className="mr-2 size-4" />
                  Uçuş
                </Button>
                <Button variant="outline" size="sm" onClick={() => addItem('hotel')}>
                  <Hotel className="mr-2 size-4" />
                  Otel
                </Button>
                <Button variant="outline" size="sm" onClick={() => addItem('transfer')}>
                  <Car className="mr-2 size-4" />
                  Transfer
                </Button>
                <Button variant="outline" size="sm" onClick={() => addItem('activity')}>
                  <MapPin className="mr-2 size-4" />
                  Aktivlik
                </Button>
                <Button variant="outline" size="sm" onClick={() => addItem('insurance')}>
                  <Shield className="mr-2 size-4" />
                  Sığorta
                </Button>
                <Button variant="outline" size="sm" onClick={() => addItem('roaming')}>
                  <Wifi className="mr-2 size-4" />
                  Rouminq
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item, index) => {
                  const Icon = serviceIcons[item.type]
                  return (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-lg border p-4"
                    >
                      <div className="flex items-center">
                        <GripVertical className="size-5 text-muted-foreground cursor-grab" />
                      </div>
                      <div
                        className={cn(
                          'flex size-10 shrink-0 items-center justify-center rounded-lg',
                          item.type === 'flight' && 'bg-primary/10 text-primary',
                          item.type === 'hotel' && 'bg-success/10 text-success',
                          item.type === 'transfer' && 'bg-warning/10 text-warning',
                          item.type === 'activity' && 'bg-chart-5/10 text-chart-5'
                        )}
                      >
                        <Icon className="size-5" />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{serviceLabels[item.type]}</Badge>
                          <span className="text-sm text-muted-foreground">#{index + 1}</span>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label className="text-xs">Başlıq</Label>
                            <Input
                              value={item.title}
                              onChange={(e) => updateItem(item.id, 'title', e.target.value)}
                              placeholder="Xidmət adı"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Təsvir</Label>
                            <Input
                              value={item.description}
                              onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                              placeholder="Qısa təsvir"
                            />
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label className="text-xs">Maya Dəyəri (AZN)</Label>
                            <Input
                              type="number"
                              value={item.cost}
                              onChange={(e) => updateItem(item.id, 'cost', Number(e.target.value))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs">Satış Qiyməti (AZN)</Label>
                            <Input
                              type="number"
                              value={item.price}
                              onChange={(e) => updateItem(item.id, 'price', Number(e.target.value))}
                            />
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-destructive"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )
                })}
                {items.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="rounded-full bg-muted p-4 mb-4">
                      <Plus className="size-6 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">
                      Paketə xidmət əlavə etmək üçün yuxarıdakı düymələrdən istifadə edin
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Qiymət Xülasəsi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Ümumi Maya Dəyəri</span>
                <span className="font-medium">{totalCost.toLocaleString()} AZN</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Ümumi Satış Qiyməti</span>
                <span className="font-medium">{totalPrice.toLocaleString()} AZN</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="font-medium">Mənfəət</span>
                <span className={cn(
                  'font-bold',
                  totalProfit >= 0 ? 'text-success' : 'text-destructive'
                )}>
                  {totalProfit.toLocaleString()} AZN
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Mənfəət Marjası</span>
                <span className="text-muted-foreground">
                  {totalPrice > 0 ? ((totalProfit / totalPrice) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Paket Şəkli</CardTitle>
              <CardDescription>Paket üçün şəkil yükləyin</CardDescription>
            </CardHeader>
            <CardContent>
              <label
                htmlFor={imageInputId}
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition hover:border-primary hover:bg-muted/40"
              >
                <div className="rounded-full bg-muted p-3 mb-3">
                  <Plus className="size-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">Şəkil yükləmək üçün klikləyin</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  JPG, JPEG, PNG, WEBP və GIF faylları qəbul edilir.
                </p>
              </label>
              {imageUrl && (
                <div className="mt-4 overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt={packageName || 'Paket şəkli'} className="h-40 w-full object-cover" />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-2">
            <Button 
              size="lg"
              onClick={handleSavePackage}
              disabled={isLoading}
            >
              <Save className="mr-2 size-4" />
              {isLoading ? 'Yadda Saxlanılır...' : editingPackageId ? 'Paketi Yenilə' : 'Paketi Yadda Saxla'}
            </Button>
            {editingPackageId ? (
              <Button variant="outline" size="lg" onClick={resetForm}>Yeni Paket Rejimi</Button>
            ) : (
              <Button variant="outline" size="lg" asChild>
                <Link href="/bookings">Ləğv Et</Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mövcud Paketlər</CardTitle>
          <CardDescription>Hazırda yaratdığınız paketləri burada görün, redaktə edin və silin</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingPackages ? (
            <p className="text-sm text-muted-foreground">Paketlər yüklənir...</p>
          ) : savedPackages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Hazırda heç bir paket yoxdur.</p>
          ) : (
            <div className="space-y-4">
              {savedPackages.map((pkg) => {
                const profit = pkg.total_price - pkg.total_cost
                const bookingCount = packageUsage[pkg.id] ?? 0
                return (
                  <div key={pkg.id} className="rounded-lg border p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold">{pkg.name}</h3>
                          <Badge variant={pkg.status === 'active' ? 'default' : 'secondary'}>
                            {pkg.status === 'active' ? 'Aktiv' : pkg.status === 'inactive' ? 'Passiv' : 'Qaralama'}
                          </Badge>
                          <Badge variant="outline">{bookingCount} rezervasiya</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{pkg.description || 'Təsvir qeyd edilməyib'}</p>
                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                          <span>Destinasiya: {pkg.destination || '—'}</span>
                          <span>Müddət: {pkg.duration_nights ?? 0} gecə</span>
                          <span>Xidmət sayı: {pkg.items?.length ?? 0}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">Maya: {pkg.total_cost.toLocaleString()} AZN</Badge>
                          <Badge variant="outline">Satış: {pkg.total_price.toLocaleString()} AZN</Badge>
                          <Badge variant={profit >= 0 ? 'default' : 'destructive'}>Mənfəət: {profit.toLocaleString()} AZN</Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => startEditPackage(pkg)}>
                          <Pencil className="mr-2 size-4" />
                          Redaktə et
                        </Button>
                        {pkg.image_url && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={pkg.image_url} target="_blank" rel="noreferrer">
                              <Eye className="mr-2 size-4" />
                              Şəkilə bax
                            </a>
                          </Button>
                        )}
                        <Button variant="destructive" size="sm" onClick={() => void handleDeletePackage(pkg.id)}>
                          <Trash2 className="mr-2 size-4" />
                          Sil
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
