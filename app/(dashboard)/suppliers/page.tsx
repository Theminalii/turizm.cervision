'use client'

import { useEffect, useState, type ChangeEvent } from 'react'
import { Plus, Search, MoreHorizontal, Eye, Edit, Trash2, Plane, Hotel, Car, Globe, Mail, Phone, Star, Upload } from 'lucide-react'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'
import { createPageData, deletePageData, listPageData, updatePageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type SupplierRow = {
  id: string
  name: string
  type: 'airline' | 'hotel' | 'transfer' | 'tour'
  country: string
  email: string
  phone: string
  rating: number
  activeContracts: number
  totalBookings: number
  status: 'active' | 'inactive'
}

type SupplierFormState = {
  name: string
  type: SupplierRow['type']
  country: string
  email: string
  phone: string
  rating: string
  totalBookings: string
  status: SupplierRow['status']
}

const typeIcons = {
  airline: Plane,
  hotel: Hotel,
  transfer: Car,
  tour: Globe,
}

const typeLabels: Record<SupplierRow['type'], string> = {
  airline: 'Aviaşirkət',
  hotel: 'Otel',
  transfer: 'Transfer',
  tour: 'Tur Operatoru',
}

const typeStyles: Record<SupplierRow['type'], string> = {
  airline: 'bg-primary/10 text-primary border-primary/20',
  hotel: 'bg-success/10 text-success border-success/20',
  transfer: 'bg-warning/10 text-warning border-warning/20',
  tour: 'bg-chart-5/10 text-chart-5 border-chart-5/20',
}

const defaultForm: SupplierFormState = {
  name: '',
  type: 'hotel',
  country: '',
  email: '',
  phone: '',
  rating: '4.5',
  totalBookings: '0',
  status: 'active',
}

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | SupplierRow['type']>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | SupplierRow['status']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<SupplierRow | null>(null)
  const [formState, setFormState] = useState<SupplierFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)
  const [importRows, setImportRows] = useState<SupplierFormState[]>([])
  const [isImporting, setIsImporting] = useState(false)

  const loadSuppliers = async () => {
    try {
      const data = await listPageData<SupplierRow[]>('suppliers')
      setSuppliers(data)
    } catch (error) {
      toast({
        title: 'Təchizatçılar yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadSuppliers()
  }, [])

  const filteredSuppliers = suppliers.filter((supplier) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      supplier.name.toLowerCase().includes(query) ||
      supplier.country.toLowerCase().includes(query) ||
      supplier.email.toLowerCase().includes(query)

    const matchesType = typeFilter === 'all' || supplier.type === typeFilter
    const matchesStatus = statusFilter === 'all' || supplier.status === statusFilter
    return matchesQuery && matchesType && matchesStatus
  })

  const openCreateDialog = () => {
    setEditingSupplier(null)
    setFormState(defaultForm)
    setDialogOpen(true)
  }

  const openEditDialog = (supplier: SupplierRow) => {
    setEditingSupplier(supplier)
    setFormState({
      name: supplier.name,
      type: supplier.type,
      country: supplier.country,
      email: supplier.email,
      phone: supplier.phone,
      rating: String(supplier.rating),
      totalBookings: String(supplier.totalBookings),
      status: supplier.status,
    })
    setDialogOpen(true)
  }

  const showProfile = (supplier: SupplierRow) => {
    toast({
      title: supplier.name,
      description: `${supplier.activeContracts} aktiv müqavilə • ${supplier.totalBookings} rezervasiya`,
    })
  }

  const handleDelete = async (supplier: SupplierRow) => {
    if (!window.confirm(`${supplier.name} silinsin?`)) {
      return
    }

    try {
      await deletePageData('suppliers', supplier.id)
      await loadSuppliers()
      toast({
        title: 'Təchizatçı silindi',
        description: supplier.name,
      })
    } catch (error) {
      toast({
        title: 'Silmək olmadı',
        description: error instanceof Error ? error.message : 'Təchizatçı silinmədi',
      })
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      const payload = {
        name: formState.name,
        type: formState.type,
        country: formState.country,
        email: formState.email,
        phone: formState.phone,
        rating: Number(formState.rating),
        totalBookings: Number(formState.totalBookings),
        status: formState.status,
      }

      if (editingSupplier) {
        await updatePageData('suppliers', editingSupplier.id, payload)
      } else {
        await createPageData('suppliers', payload)
      }

      await loadSuppliers()
      setDialogOpen(false)
      setEditingSupplier(null)
      setFormState(defaultForm)
      toast({
        title: editingSupplier ? 'Təchizatçı yeniləndi' : 'Təchizatçı yaradıldı',
        description: payload.name,
      })
    } catch (error) {
      toast({
        title: 'Yadda saxlamaq olmadı',
        description: error instanceof Error ? error.message : 'Təchizatçı yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const averageRating =
    suppliers.length > 0 ? suppliers.reduce((sum, supplier) => sum + supplier.rating, 0) / suppliers.length : 0

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Fayl oxunmadı'))
      reader.readAsDataURL(file)
    })

    try {
      const response = await fetch('/api/suppliers/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataUrl }),
      })

      if (!response.ok) {
        throw new Error('Fayl analiz olunmadı')
      }

      const result = await response.json()
      const rows = Array.isArray(result.items) ? result.items : []
      setImportRows(
        rows.map((row) => ({
          name: row.name ?? '',
          type: row.type ?? 'hotel',
          country: row.country ?? '',
          email: row.email ?? '',
          phone: row.phone ?? '',
          rating: String(row.rating ?? 4.5),
          totalBookings: String(row.totalBookings ?? 0),
          status: row.status ?? 'active',
        }))
      )
      setImportDialogOpen(true)
    } catch (error) {
      toast({
        title: 'Import analiz olunmadı',
        description: error instanceof Error ? error.message : 'Fayl oxunmadı',
      })
    } finally {
      event.target.value = ''
    }
  }

  const handleImportSubmit = async () => {
    if (importRows.length === 0) return

    setIsImporting(true)
    try {
      for (const row of importRows) {
        await createPageData('suppliers', {
          name: row.name,
          type: row.type,
          country: row.country,
          email: row.email,
          phone: row.phone,
          rating: Number(row.rating) || 4.5,
          totalBookings: Number(row.totalBookings) || 0,
          status: row.status,
        })
      }

      await loadSuppliers()
      setImportRows([])
      setImportDialogOpen(false)
      toast({
        title: 'Import tamamlandı',
        description: `${importRows.length} təchizatçı əlavə olundu`,
      })
    } catch (error) {
      toast({
        title: 'Import tamamlanmadı',
        description: error instanceof Error ? error.message : 'Məlumatlar əlavə olunmadı',
      })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Təchizatçılar</h1>
          <p className="text-muted-foreground">
            Otellər, aviaşirkətlər və digər tərəfdaşlarınızı idarə edin
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Yeni Təchizatçı
        </Button>
        <Label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium">
          <Upload className="size-4" />
          Import et
          <input
            type="file"
            accept=".xlsx,.xls,.csv,.pdf,.doc,.docx"
            className="hidden"
            onChange={(event) => void handleImportFile(event)}
          />
        </Label>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Plane className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {suppliers.filter((supplier) => supplier.type === 'airline').length}
                </p>
                <p className="text-xs text-muted-foreground">Aviaşirkət</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <Hotel className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {suppliers.filter((supplier) => supplier.type === 'hotel').length}
                </p>
                <p className="text-xs text-muted-foreground">Otel</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-warning/10">
                <Car className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {suppliers.filter((supplier) => supplier.type === 'transfer').length}
                </p>
                <p className="text-xs text-muted-foreground">Transfer</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <Star className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{averageRating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Ort. Reytinq</p>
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
                placeholder="Təchizatçı axtar..."
                className="pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={(value: 'all' | SupplierRow['type']) => setTypeFilter(value)}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Tip" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Bütün Tiplər</SelectItem>
                <SelectItem value="airline">Aviaşirkət</SelectItem>
                <SelectItem value="hotel">Otel</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="tour">Tur Operatoru</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(value: 'all' | SupplierRow['status']) => setStatusFilter(value)}>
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
                  <TableHead>Təchizatçı</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Əlaqə</TableHead>
                  <TableHead>Reytinq</TableHead>
                  <TableHead>Müqavilələr</TableHead>
                  <TableHead>Rezervasiyalar</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun təchizatçı tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSuppliers.map((supplier) => {
                    const TypeIcon = typeIcons[supplier.type]
                    return (
                      <TableRow key={supplier.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarImage src={`/suppliers/${supplier.id}.png`} />
                              <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                                {supplier.name.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{supplier.name}</p>
                              <p className="text-xs text-muted-foreground">{supplier.country}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn('gap-1', typeStyles[supplier.type])}
                          >
                            <TypeIcon className="size-3" />
                            {typeLabels[supplier.type]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="size-3.5 text-muted-foreground" />
                              <span className="truncate max-w-32">{supplier.email}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="size-3.5" />
                              <span>{supplier.phone}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="size-4 fill-warning text-warning" />
                            <span className="font-medium">{supplier.rating}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{supplier.activeContracts}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{supplier.totalBookings}</span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn(
                              supplier.status === 'active'
                                ? 'bg-success/10 text-success border-success/20'
                                : 'bg-muted text-muted-foreground',
                            )}
                          >
                            {supplier.status === 'active' ? 'Aktiv' : 'Qeyri-aktiv'}
                          </Badge>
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
                              <DropdownMenuItem onClick={() => showProfile(supplier)}>
                                <Eye className="mr-2 size-4" />
                                Profil
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEditDialog(supplier)}>
                                <Edit className="mr-2 size-4" />
                                Redaktə et
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => void handleDelete(supplier)}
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
            <DialogTitle>{editingSupplier ? 'Təchizatçını redaktə et' : 'Yeni təchizatçı yarat'}</DialogTitle>
            <DialogDescription>
              Aktiv müqavilə sayı backend-də avtomatik hesablanır və siyahıda dərhal yenilənir.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="supplier-name">Ad</Label>
              <Input
                id="supplier-name"
                value={formState.name}
                onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tip</Label>
                <Select
                  value={formState.type}
                  onValueChange={(value: SupplierRow['type']) =>
                    setFormState((current) => ({ ...current, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="airline">Aviaşirkət</SelectItem>
                    <SelectItem value="hotel">Otel</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                    <SelectItem value="tour">Tur Operatoru</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier-country">Ölkə</Label>
                <Input
                  id="supplier-country"
                  value={formState.country}
                  onChange={(event) => setFormState((current) => ({ ...current, country: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="supplier-email">E-poçt</Label>
                <Input
                  id="supplier-email"
                  type="email"
                  value={formState.email}
                  onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier-phone">Telefon</Label>
                <Input
                  id="supplier-phone"
                  value={formState.phone}
                  onChange={(event) => setFormState((current) => ({ ...current, phone: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="supplier-rating">Reytinq</Label>
                <Input
                  id="supplier-rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={formState.rating}
                  onChange={(event) => setFormState((current) => ({ ...current, rating: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplier-bookings">Rezervasiya sayı</Label>
                <Input
                  id="supplier-bookings"
                  type="number"
                  min="0"
                  value={formState.totalBookings}
                  onChange={(event) => setFormState((current) => ({ ...current, totalBookings: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={formState.status}
                onValueChange={(value: SupplierRow['status']) =>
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
                {isSaving ? 'Yadda saxlanır...' : editingSupplier ? 'Yenilə' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Import Önizləməsi</DialogTitle>
            <DialogDescription>Avtomatik analiz olunan sütunlar aşağıda doldurulub. Lazımdırsa düzəliş edin və sonra import edin.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
            {importRows.length === 0 ? (
              <p className="text-sm text-muted-foreground">Analizdən sonra uyğun sətir tapılmadı.</p>
            ) : (
              importRows.map((row, index) => (
                <div key={`${row.name}-${index}`} className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
                  <Input value={row.name} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: e.target.value } : item))} placeholder="Ad" />
                  <Input value={row.country} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, country: e.target.value } : item))} placeholder="Ölkə" />
                  <Input value={row.email} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, email: e.target.value } : item))} placeholder="E-poçt" />
                  <Input value={row.phone} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, phone: e.target.value } : item))} placeholder="Telefon" />
                  <Input value={row.rating} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, rating: e.target.value } : item))} placeholder="Reytinq" />
                  <Input value={row.totalBookings} onChange={(e) => setImportRows((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, totalBookings: e.target.value } : item))} placeholder="Rezervasiya sayı" />
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setImportDialogOpen(false)}>
              Bağla
            </Button>
            <Button type="button" onClick={() => void handleImportSubmit()} disabled={isImporting || importRows.length === 0}>
              {isImporting ? 'Import olunur...' : 'Import et'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
