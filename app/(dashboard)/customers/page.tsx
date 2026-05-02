'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, MoreHorizontal, Eye, Edit, Trash2, Mail, Phone, Crown, Building2, User } from 'lucide-react'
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
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { fetchJson } from '@/lib/api-client'
import { listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type CustomerRow = {
  id: string
  name: string
  email: string | null
  phone: string | null
  segment: 'vip' | 'corporate' | 'regular'
  totalBookings: number
  totalSpent: number
  lastBooking: string
  status: 'active' | 'inactive'
}

type CustomerFormState = {
  name: string
  email: string
  phone: string
  address: string
  status: 'active' | 'inactive'
}

const segmentIcons = {
  vip: Crown,
  corporate: Building2,
  regular: User,
}

const segmentLabels: Record<CustomerRow['segment'], string> = {
  vip: 'VIP',
  corporate: 'Korporativ',
  regular: 'Standart',
}

const segmentStyles: Record<CustomerRow['segment'], string> = {
  vip: 'bg-warning/10 text-warning border-warning/20',
  corporate: 'bg-primary/10 text-primary border-primary/20',
  regular: 'bg-muted text-muted-foreground border-muted',
}

const defaultForm: CustomerFormState = {
  name: '',
  email: '',
  phone: '',
  address: '',
  status: 'active',
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<CustomerRow | null>(null)
  const [formState, setFormState] = useState<CustomerFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)

  const loadCustomers = async () => {
    try {
      const data = await listPageData<CustomerRow[]>('customers')
      setCustomers(data)
    } catch (error) {
      toast({
        title: 'Müştərilər yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadCustomers()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setSearchTerm(params.get('q') ?? '')
    setSegmentFilter(params.get('segment') ?? 'all')
    setStatusFilter(params.get('status') ?? 'all')
  }, [])

  const filteredCustomers = customers.filter((customer) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      customer.name.toLowerCase().includes(query) ||
      (customer.email ?? '').toLowerCase().includes(query) ||
      (customer.phone ?? '').toLowerCase().includes(query) ||
      customer.id.toLowerCase().includes(query)

    const matchesSegment = segmentFilter === 'all' || customer.segment === segmentFilter
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter

    return matchesQuery && matchesSegment && matchesStatus
  })

  const openCreateDialog = () => {
    setEditingCustomer(null)
    setFormState(defaultForm)
    setDialogOpen(true)
  }

  const openEditDialog = (customer: CustomerRow) => {
    setEditingCustomer(customer)
    setFormState({
      name: customer.name,
      email: customer.email ?? '',
      phone: customer.phone ?? '',
      address: '',
      status: customer.status,
    })
    setDialogOpen(true)
  }

  const showCustomerProfile = (customer: CustomerRow) => {
    toast({
      title: customer.name,
      description: `${customer.totalBookings} rezervasiya, ${customer.totalSpent.toLocaleString()} AZN ümumi dövriyyə`,
    })
  }

  const handleDelete = async (customer: CustomerRow) => {
    const customerId = Number(customer.id.replace(/\D/g, ''))
    if (!window.confirm(`${customer.name} silinsin?`)) {
      return
    }

    try {
      await fetchJson(`/api/customers/${customerId}`, { method: 'DELETE' })
      await loadCustomers()
      toast({
        title: 'Müştəri silindi',
        description: `${customer.name} siyahıdan çıxarıldı`,
      })
    } catch (error) {
      toast({
        title: 'Silmə alınmadı',
        description: error instanceof Error ? error.message : 'Müştəri silinmədi',
      })
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      if (editingCustomer) {
        const customerId = Number(editingCustomer.id.replace(/\D/g, ''))
        await fetchJson(`/api/customers/${customerId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formState),
        })
      } else {
        await fetchJson('/api/customers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formState),
        })
      }

      setDialogOpen(false)
      setFormState(defaultForm)
      setEditingCustomer(null)
      await loadCustomers()
      toast({
        title: editingCustomer ? 'Müştəri yeniləndi' : 'Müştəri yaradıldı',
        description: formState.name,
      })
    } catch (error) {
      toast({
        title: 'Əməliyyat alınmadı',
        description: error instanceof Error ? error.message : 'Müştəri yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Müştərilər</h1>
          <p className="text-muted-foreground">
            Müştəri bazanızı idarə edin
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Yeni Müştəri
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <User className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{customers.length}</p>
                <p className="text-xs text-muted-foreground">Ümumi Müştəri</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-warning/10">
                <Crown className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {customers.filter((customer) => customer.segment === 'vip').length}
                </p>
                <p className="text-xs text-muted-foreground">VIP Müştərilər</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <Building2 className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {customers.filter((customer) => customer.segment === 'corporate').length}
                </p>
                <p className="text-xs text-muted-foreground">Korporativ</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-chart-5/10">
                <User className="size-5 text-chart-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {customers.filter((customer) => customer.status === 'active').length}
                </p>
                <p className="text-xs text-muted-foreground">Aktiv</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Ad, email və ya telefon axtar..."
                className="pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Select value={segmentFilter} onValueChange={setSegmentFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Seqment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Bütün Seqmentlər</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
                <SelectItem value="corporate">Korporativ</SelectItem>
                <SelectItem value="regular">Standart</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Hamısı</SelectItem>
                <SelectItem value="active">Aktiv</SelectItem>
                <SelectItem value="inactive">Qeyri-aktiv</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Müştəri</TableHead>
                  <TableHead>Əlaqə</TableHead>
                  <TableHead>Seqment</TableHead>
                  <TableHead>Rezervasiyalar</TableHead>
                  <TableHead>Ümumi Xərc</TableHead>
                  <TableHead>Son Rezervasiya</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun müştəri tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => {
                    const SegmentIcon = segmentIcons[customer.segment]
                    return (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                {customer.name.split(' ').map((namePart) => namePart[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{customer.name}</p>
                              <p className="text-xs text-muted-foreground font-mono">{customer.id}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="size-3.5 text-muted-foreground" />
                              <span>{customer.email ?? '—'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="size-3.5" />
                              <span>{customer.phone ?? '—'}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn('gap-1', segmentStyles[customer.segment])}
                          >
                            <SegmentIcon className="size-3" />
                            {segmentLabels[customer.segment]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{customer.totalBookings}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">{customer.totalSpent.toLocaleString()} AZN</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted-foreground">
                            {new Date(customer.lastBooking).toLocaleDateString('az-AZ')}
                          </span>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                                <span className="sr-only">Əməliyyatlar</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => showCustomerProfile(customer)}>
                                <Eye className="mr-2 size-4" />
                                Profil
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEditDialog(customer)}>
                                <Edit className="mr-2 size-4" />
                                Redaktə et
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => void handleDelete(customer)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Müştərini redaktə et' : 'Yeni müştəri yarat'}</DialogTitle>
            <DialogDescription>
              Müştəri məlumatlarını daxil edin. Yadda saxlanandan sonra siyahı dərhal yenilənəcək.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="customer-name">Ad soyad</Label>
              <Input
                id="customer-name"
                value={formState.name}
                onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customer-email">E-poçt</Label>
                <Input
                  id="customer-email"
                  type="email"
                  value={formState.email}
                  onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer-phone">Telefon</Label>
                <Input
                  id="customer-phone"
                  value={formState.phone}
                  onChange={(event) => setFormState((current) => ({ ...current, phone: event.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer-address">Ünvan</Label>
              <Textarea
                id="customer-address"
                value={formState.address}
                onChange={(event) => setFormState((current) => ({ ...current, address: event.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formState.status}
                onValueChange={(value: 'active' | 'inactive') =>
                  setFormState((current) => ({ ...current, status: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Aktiv</SelectItem>
                  <SelectItem value="inactive">Qeyri-aktiv</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yadda saxlanır...' : editingCustomer ? 'Yenilə' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
