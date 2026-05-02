'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Search, Edit, Trash2, Plane, Hotel, Car, MapPin, Package, Loader, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface Package {
  id: number
  name: string
  description: string
  image_url?: string | null
  total_cost: number
  total_price: number
  items: PackageItem[]
  created_at: string
  updated_at: string
}

interface PackageItem {
  id: string
  type: 'flight' | 'hotel' | 'transfer' | 'activity' | 'insurance' | 'roaming' | 'service'
  title: string
  description: string
  cost: number
  price: number
}

const typeIcons = {
  flight: Plane,
  hotel: Hotel,
  transfer: Car,
  activity: MapPin,
  insurance: MapPin,
  roaming: MapPin,
  service: Package,
}

const typeLabels: Record<string, string> = {
  flight: 'Uçuş',
  hotel: 'Otel',
  transfer: 'Transfer',
  activity: 'Aktivlik',
  insurance: 'Sığorta',
  roaming: 'Rouminq',
  service: 'Xidmət',
}

export default function PackagesListPage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchPackages()
  }, [])

  const fetchPackages = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/packages', {
        headers: { 'Accept': 'application/json' },
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()
      setPackages(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Fetch error:', err)
      setError('Paketləri gətirmə xətası. Backend-in işlədiyindən əmin olun.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      setDeleting(true)
      const response = await fetch(`/api/packages/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' },
      })

      if (!response.ok) throw new Error('Silinə bilmədi')
      setPackages(packages.filter(p => p.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      alert('Silinə bilmədi: ' + (err as Error).message)
    } finally {
      setDeleting(false)
    }
  }

  const filteredPackages = packages.filter(pkg =>
    pkg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pkg.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (error) {
    return (
      <div className="p-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Xəta</h3>
                <p className="text-sm text-red-800">{error}</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={fetchPackages}>
                  Yenidən cəhd et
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Paketlər</h1>
          <p className="text-muted-foreground">Bütün tur paketlərini idarə edin</p>
        </div>
        <Button asChild>
          <Link href="/bookings/packages">
            <Plus className="mr-2 size-4" />
            Yeni Paket
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Paket axtar..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="size-6 animate-spin mr-2" />
              Paketlər yüklənir...
            </div>
          ) : filteredPackages.length === 0 ? (
            <div className="text-center py-8">
              <Package className="size-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Paket yoxdur</h3>
              <p className="text-muted-foreground mb-4">Hələ heç bir paket yaradılmayıb</p>
              <Button asChild>
                <Link href="/bookings/packages">
                  <Plus className="mr-2 size-4" />
                  İlk Paketi Yarat
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Paket Adı</TableHead>
                  <TableHead>Təsvir</TableHead>
                  <TableHead>Xidmətlər</TableHead>
                  <TableHead className="text-right">Maya Dəyəri</TableHead>
                  <TableHead className="text-right">Satış Qiyməti</TableHead>
                  <TableHead className="text-right">Mənfəət</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPackages.map((pkg) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium">{pkg.name}</TableCell>
                    <TableCell className="max-w-xs truncate">{pkg.description || '-'}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {pkg.items?.map((item, index) => {
                          const Icon = typeIcons[item.type] || Package
                          return (
                            <Badge key={index} variant="secondary" className="text-xs">
                              <Icon className="size-3 mr-1" />
                              {typeLabels[item.type] || item.type}
                            </Badge>
                          )
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {pkg.total_cost?.toLocaleString()} AZN
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {pkg.total_price?.toLocaleString()} AZN
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={(pkg.total_price - pkg.total_cost) > 0 ? "default" : "destructive"}>
                        {(pkg.total_price - pkg.total_cost)?.toLocaleString()} AZN
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="size-8 p-0">
                            <span className="sr-only">Menyu aç</span>
                            <Edit className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                            <Link href="/bookings/packages">
                              <Edit className="mr-2 size-4" />
                              Paketləri idarə et
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => setDeleteId(pkg.id)}
                          >
                            <Trash2 className="mr-2 size-4" />
                            Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Paketi silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu əməliyyat geri qaytarıla bilməz. Paket və bütün məlumatları silinəcək.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Silinir...' : 'Sil'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
