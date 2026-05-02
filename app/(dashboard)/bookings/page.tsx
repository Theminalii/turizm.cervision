'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Search, MoreHorizontal, Eye, Edit, Trash2, Plane, Hotel, Car, MapPin, AlertCircle, Loader } from 'lucide-react'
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
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface Booking {
  id: number
  booking_number: string
  customer_id?: number
  customer_name?: string
  customer?: {
    id: number
    name: string
    email?: string
    phone?: string
  }
  metadata?: {
    customer_snapshot?: {
      phone?: string | null
    } | null
  }
  service_type: 'flight' | 'hotel' | 'transfer' | 'tour'
  destination: string
  booking_date: string
  amount: number
  status: 'confirmed' | 'pending' | 'processing' | 'cancelled'
  created_at: string
  updated_at: string
}

const typeIcons = {
  flight: Plane,
  hotel: Hotel,
  transfer: Car,
  tour: MapPin,
}

const typeLabels: Record<string, string> = {
  flight: 'Uçuş',
  hotel: 'Otel',
  transfer: 'Transfer',
  tour: 'Tur',
}

const statusLabels: Record<string, string> = {
  confirmed: 'Təsdiqlənib',
  pending: 'Gözləyir',
  processing: 'İşlənir',
  cancelled: 'Ləğv edilib',
}

const statusStyles: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-700 border-green-200',
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    fetchBookings()
  }, [])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/bookings', {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store',
      })

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`)
      }

      const data = await response.json()
      setBookings(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Backend-lə əlaqə qurula bilmədi. Lütfən backend-in işlədiyindən əmin olun.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      setDeleting(true)
      const response = await fetch(`/api/bookings/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' },
      })

      if (!response.ok) throw new Error('Silinə bilmədi')
      setBookings(bookings.filter(b => b.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      alert('Silinə bilmədi: ' + (err as Error).message)
    } finally {
      setDeleting(false)
    }
  }

  const filteredBookings = bookings.filter(booking => {
    const customerName = booking.customer?.name || booking.customer_name || ''
    const customerPhone = booking.customer?.phone || booking.metadata?.customer_snapshot?.phone || ''
    const matchesSearch = customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         customerPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.booking_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.destination.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus
    const matchesType = filterType === 'all' || booking.service_type === filterType
    return matchesSearch && matchesStatus && matchesType
  })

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
                <Button variant="outline" size="sm" className="mt-4" onClick={fetchBookings}>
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
          <h1 className="text-2xl font-bold tracking-tight">Rezervasiyalar</h1>
          <p className="text-muted-foreground">Bütün rezervasiyaları idarə edin və izləyin</p>
        </div>
        <Button asChild>
          <Link href="/bookings/new">
            <Plus className="mr-2 size-4" />
            Yeni Rezervasiya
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
                  placeholder="Axtar..." 
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Bütün Statuslar</SelectItem>
                  <SelectItem value="confirmed">Təsdiqlənib</SelectItem>
                  <SelectItem value="pending">Gözləyir</SelectItem>
                  <SelectItem value="processing">İşlənir</SelectItem>
                  <SelectItem value="cancelled">Ləğv edilib</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Bütün Tiplər</SelectItem>
                  <SelectItem value="flight">Uçuş</SelectItem>
                  <SelectItem value="hotel">Otel</SelectItem>
                  <SelectItem value="tour">Tur</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rezervasiya</TableHead>
                  <TableHead>Müştəri</TableHead>
                  <TableHead>Telefon</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Destinasiya</TableHead>
                  <TableHead>Tarix</TableHead>
                  <TableHead>Məbləğ</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader className="size-4 animate-spin" />
                        Məlumatlar yüklənir...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredBookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      Heç bir rezervasiya tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBookings.map((booking) => {
                    const TypeIcon = typeIcons[booking.service_type]
                    const customerName = booking.customer?.name || booking.customer_name || 'Müştəri'
                    const customerPhone = booking.customer?.phone || booking.metadata?.customer_snapshot?.phone || '—'
                    return (
                      <TableRow key={booking.id}>
                        <TableCell className="font-mono text-sm">{booking.booking_number}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {(customerName || 'U').split(' ').slice(0, 2).map((n: string) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sm">{customerName}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{customerPhone}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <TypeIcon className="size-4 text-muted-foreground" />
                            <span className="text-sm">{typeLabels[booking.service_type]}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{booking.destination}</TableCell>
                        <TableCell className="text-sm">
                          {new Date(booking.booking_date).toLocaleDateString('az-AZ')}
                        </TableCell>
                        <TableCell className="font-semibold text-sm">{booking.amount.toLocaleString()} AZN</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(statusStyles[booking.status])}>
                            {statusLabels[booking.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/bookings/${booking.id}`}>
                                  <Eye className="mr-2 size-4" />
                                  Bax
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/bookings/${booking.id}/edit`}>
                                  <Edit className="mr-2 size-4" />
                                  Redaktə et
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600 cursor-pointer"
                                onClick={() => setDeleteId(booking.id)}
                              >
                                <Trash2 className="mr-2 size-4" />
                                Sil
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rezervasiyanı sil</AlertDialogTitle>
            <AlertDialogDescription>Bu əməliyyat geri çevrilə bilməz. Əmin misiniz?</AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleting ? 'Silinir...' : 'Sil'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
