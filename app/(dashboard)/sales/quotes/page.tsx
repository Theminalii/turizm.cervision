'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Search, MoreHorizontal, Eye, Edit, Send, Copy, Trash2, FileText, Clock, CheckCircle2, XCircle } from 'lucide-react'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { fetchJson } from '@/lib/api-client'
import { createPageData, deletePageData, listPageData, postPageDataAction, updatePageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type QuoteRow = {
  id: string
  customer: string
  title: string
  items: number
  amount: number
  validUntil: string
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
  createdAt: string
  customerId?: number | null
  customerEmail?: string | null
  customerGmail?: string | null
  customerPhone?: string | null
  packageId?: number | null
  packageName?: string | null
  message?: string | null
  lastSentAt?: string | null
  lastSentStatus?: string | null
}

type QuoteFormState = {
  customerId: string
  customer: string
  customerEmail: string
  customerGmail: string
  customerPhone: string
  packageId: string
  packageName: string
  title: string
  items: string
  amount: string
  validUntil: string
  status: QuoteRow['status']
}

type CustomerOption = {
  id: number
  name: string
  email?: string | null
  phone?: string | null
}

type PackageOption = {
  id: number
  name: string
  destination?: string | null
  total_price: number
  items?: Array<{ id: string }>
}

type SendQuoteResponse = {
  quote: QuoteRow
  delivery: Array<{
    channel: string
    recipient: string
    subject: string
    message: string
    status: string | null
    url?: string | null
  }>
}

const statusIcons = {
  draft: FileText,
  sent: Clock,
  accepted: CheckCircle2,
  rejected: XCircle,
  expired: Clock,
}

const statusLabels: Record<QuoteRow['status'], string> = {
  draft: 'Qaralama',
  sent: 'Göndərildi',
  accepted: 'Qəbul edildi',
  rejected: 'Rədd edildi',
  expired: 'Vaxtı keçdi',
}

const statusStyles: Record<QuoteRow['status'], string> = {
  draft: 'bg-muted text-muted-foreground border-muted',
  sent: 'bg-primary/10 text-primary border-primary/20',
  accepted: 'bg-success/10 text-success border-success/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
  expired: 'bg-warning/10 text-warning border-warning/20',
}

function nextValidUntil() {
  const date = new Date()
  date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}

const defaultForm: QuoteFormState = {
  customerId: 'none',
  customer: '',
  customerEmail: '',
  customerGmail: '',
  customerPhone: '',
  packageId: 'none',
  packageName: '',
  title: '',
  items: '1',
  amount: '',
  validUntil: nextValidUntil(),
  status: 'draft',
}

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<QuoteRow[]>([])
  const [customers, setCustomers] = useState<CustomerOption[]>([])
  const [packages, setPackages] = useState<PackageOption[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteRow['status']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingQuote, setEditingQuote] = useState<QuoteRow | null>(null)
  const [formState, setFormState] = useState<QuoteFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)
  const [sendingQuoteId, setSendingQuoteId] = useState<string | null>(null)
  const [detailsQuote, setDetailsQuote] = useState<QuoteRow | null>(null)
  const [sendQuoteTarget, setSendQuoteTarget] = useState<QuoteRow | null>(null)
  const [campaignOpen, setCampaignOpen] = useState(false)
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([])
  const [sendOptions, setSendOptions] = useState({
    gmail: true,
    whatsapp: false,
    reminderAt: '',
    campaignName: '',
    note: '',
  })

  const loadQuotes = async () => {
    try {
      const data = await listPageData<QuoteRow[]>('quotes')
      setQuotes(data)
    } catch (error) {
      toast({
        title: 'Təkliflər yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  const loadDependencies = async () => {
    try {
      const [customerData, packageData] = await Promise.all([
        fetchJson<CustomerOption[]>('/api/customers'),
        fetchJson<PackageOption[]>('/api/packages'),
      ])

      setCustomers(customerData)
      setPackages(packageData)
    } catch (error) {
      toast({
        title: 'Əlavə məlumatlar yüklənmədi',
        description: error instanceof Error ? error.message : 'Müştəri və paket məlumatları alınmadı',
      })
    }
  }

  useEffect(() => {
    void Promise.all([loadQuotes(), loadDependencies()])
  }, [])

  const filteredQuotes = quotes.filter((quote) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      quote.id.toLowerCase().includes(query) ||
      quote.customer.toLowerCase().includes(query) ||
      quote.title.toLowerCase().includes(query) ||
      (quote.packageName ?? '').toLowerCase().includes(query)

    const matchesStatus = statusFilter === 'all' || quote.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const openCreateDialog = () => {
    setEditingQuote(null)
    setFormState({
      ...defaultForm,
      validUntil: nextValidUntil(),
    })
    setDialogOpen(true)
  }

  const openEditDialog = (quote: QuoteRow) => {
    setEditingQuote(quote)
    setFormState({
      customerId: quote.customerId ? String(quote.customerId) : 'none',
      customer: quote.customer,
      customerEmail: quote.customerEmail ?? '',
      customerGmail: quote.customerGmail ?? '',
      customerPhone: quote.customerPhone ?? '',
      packageId: quote.packageId ? String(quote.packageId) : 'none',
      packageName: quote.packageName ?? '',
      title: quote.title,
      items: String(quote.items),
      amount: String(quote.amount),
      validUntil: quote.validUntil,
      status: quote.status,
    })
    setDialogOpen(true)
  }

  const handleCustomerSelect = (value: string) => {
    setFormState((current) => ({ ...current, customerId: value }))

    if (value === 'none') {
      return
    }

    const selectedCustomer = customers.find((customer) => String(customer.id) === value)
    if (!selectedCustomer) {
      return
    }

    setFormState((current) => ({
      ...current,
      customerId: value,
      customer: selectedCustomer.name,
      customerEmail: selectedCustomer.email ?? '',
      customerGmail: selectedCustomer.email ?? '',
      customerPhone: selectedCustomer.phone ?? '',
    }))
  }

  const openPreparedDelivery = (delivery: SendQuoteResponse['delivery']) => {
    delivery.forEach((item) => {
      if (item.url) {
        window.open(item.url, '_blank', 'noopener,noreferrer')
      }
    })
  }

  const handlePackageSelect = (value: string) => {
    setFormState((current) => ({
      ...current,
      packageId: value,
      packageName: value === 'none' ? '' : current.packageName,
    }))

    if (value === 'none') {
      return
    }

    const selectedPackage = packages.find((pkg) => String(pkg.id) === value)
    if (!selectedPackage) {
      return
    }

    setFormState((current) => ({
      ...current,
      packageId: value,
      packageName: selectedPackage.name,
      title: current.title.trim().length > 0 ? current.title : `${selectedPackage.name} təklifi`,
      amount: String(selectedPackage.total_price),
      items: String(Math.max(1, selectedPackage.items?.length ?? 1)),
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      const payload = {
        customerId: formState.customerId === 'none' ? null : Number(formState.customerId),
        customer: formState.customer,
        customerEmail: formState.customerEmail || null,
        customerGmail: formState.customerGmail || null,
        customerPhone: formState.customerPhone || null,
        packageId: formState.packageId === 'none' ? null : Number(formState.packageId),
        packageName: formState.packageName || null,
        title: formState.title,
        items: Number(formState.items),
        amount: Number(formState.amount),
        validUntil: formState.validUntil,
        status: formState.status,
      }

      if (editingQuote) {
        await updatePageData('quotes', editingQuote.id, payload)
      } else {
        await createPageData('quotes', payload)
      }

      await loadQuotes()
      setDialogOpen(false)
      setEditingQuote(null)
      setFormState({
        ...defaultForm,
        validUntil: nextValidUntil(),
      })
      toast({
        title: editingQuote ? 'Təklif yeniləndi' : 'Təklif yaradıldı',
        description: payload.title,
      })
    } catch (error) {
      toast({
        title: 'Yadda saxlamaq olmadı',
        description: error instanceof Error ? error.message : 'Təklif yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (quote: QuoteRow) => {
    if (!window.confirm(`${quote.title} silinsin?`)) {
      return
    }

    try {
      await deletePageData('quotes', quote.id)
      await loadQuotes()
      toast({
        title: 'Təklif silindi',
        description: quote.id,
      })
    } catch (error) {
      toast({
        title: 'Silmək olmadı',
        description: error instanceof Error ? error.message : 'Təklif silinmədi',
      })
    }
  }

  const handleSend = (quote: QuoteRow) => {
    setSendQuoteTarget(quote)
  }

  const submitSend = async () => {
    if (!sendQuoteTarget) return

    try {
      setSendingQuoteId(sendQuoteTarget.id)
      const response = await postPageDataAction<SendQuoteResponse>('quotes', sendQuoteTarget.id, 'send', {
        channels: [
          ...(sendOptions.gmail ? ['gmail'] : []),
          ...(sendOptions.whatsapp ? ['whatsapp'] : []),
        ],
        reminderAt: sendOptions.reminderAt || null,
        campaignName: sendOptions.campaignName || null,
        note: sendOptions.note || null,
      })
      await loadQuotes()
      toast({
        title: 'Təklif göndərildi',
        description: response.delivery.map((item) => `${item.channel}: ${item.recipient}`).join(' • '),
      })
      openPreparedDelivery(response.delivery)
      setSendQuoteTarget(null)
    } catch (error) {
      toast({
        title: 'Göndərmək olmadı',
        description: error instanceof Error ? error.message : 'Təklif göndərilmədi',
      })
    } finally {
      setSendingQuoteId(null)
    }
  }

  const handleCopy = async (quote: QuoteRow) => {
    try {
      await createPageData('quotes', {
        customerId: quote.customerId ?? null,
        customer: quote.customer,
        customerEmail: quote.customerEmail ?? null,
        customerGmail: quote.customerGmail ?? null,
        customerPhone: quote.customerPhone ?? null,
        packageId: quote.packageId ?? null,
        packageName: quote.packageName ?? null,
        title: `${quote.title} (Kopya)`,
        items: quote.items,
        amount: quote.amount,
        validUntil: quote.validUntil,
        status: 'draft',
      })
      await loadQuotes()
      toast({
        title: 'Təklif kopyalandı',
        description: 'Yeni qaralama yaradıldı',
      })
    } catch (error) {
      toast({
        title: 'Kopyalama alınmadı',
        description: error instanceof Error ? error.message : 'Təklif kopyalanmadı',
      })
    }
  }

  const showQuote = (quote: QuoteRow) => {
    setDetailsQuote(quote)
  }

  const toggleBulkSelection = (quoteId: string, checked: boolean) => {
    setSelectedBulkIds((current) =>
      checked ? [...current, quoteId] : current.filter((id) => id !== quoteId),
    )
  }

  const runBulkCampaign = async () => {
    const targetQuotes = quotes.filter((quote) => selectedBulkIds.includes(quote.id))
    if (targetQuotes.length === 0) return

    try {
      const deliveryResponses = await Promise.all(
        targetQuotes.map((quote) =>
          postPageDataAction<SendQuoteResponse>('quotes', quote.id, 'send', {
            channels: [
              ...(sendOptions.gmail ? ['gmail'] : []),
              ...(sendOptions.whatsapp ? ['whatsapp'] : []),
            ],
            reminderAt: sendOptions.reminderAt || null,
            campaignName: sendOptions.campaignName || 'Toplu Kampaniya',
            note: sendOptions.note || null,
          }),
        ),
      )
      await loadQuotes()
      setCampaignOpen(false)
      setSelectedBulkIds([])
      deliveryResponses.forEach((response) => openPreparedDelivery(response.delivery))
      toast({
        title: 'Toplu kampaniya göndərildi',
        description: `${targetQuotes.length} müştəriyə CRM göndərişi edildi`,
      })
    } catch (error) {
      toast({
        title: 'Kampaniya alınmadı',
        description: error instanceof Error ? error.message : 'Toplu kampaniya göndərilmədi',
      })
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Təkliflər</h1>
          <p className="text-muted-foreground">
            Müştərilər üçün qiymət təklifləri yaradın və izləyin
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setCampaignOpen(true)}>
            CRM Kampaniya
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 size-4" />
            Yeni Təklif
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{quotes.length}</p>
                <p className="text-xs text-muted-foreground">Ümumi Təklif</p>
              </div>
              <FileText className="size-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {quotes.filter((quote) => quote.status === 'sent').length}
                </p>
                <p className="text-xs text-muted-foreground">Göndərilən</p>
              </div>
              <Clock className="size-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {quotes.filter((quote) => quote.status === 'accepted').length}
                </p>
                <p className="text-xs text-muted-foreground">Qəbul Edilən</p>
              </div>
              <CheckCircle2 className="size-8 text-success/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {quotes.reduce((sum, quote) => sum + quote.amount, 0).toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Ümumi Məbləğ (AZN)</p>
              </div>
              <FileText className="size-8 text-warning/50" />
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
                placeholder="Təklif axtar..."
                className="pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: 'all' | QuoteRow['status']) => setStatusFilter(value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Bütün Statuslar</SelectItem>
                <SelectItem value="draft">Qaralama</SelectItem>
                <SelectItem value="sent">Göndərildi</SelectItem>
                <SelectItem value="accepted">Qəbul edildi</SelectItem>
                <SelectItem value="rejected">Rədd edildi</SelectItem>
                <SelectItem value="expired">Vaxtı keçdi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"></TableHead>
                  <TableHead>Təklif</TableHead>
                  <TableHead>Müştəri</TableHead>
                  <TableHead>Paket</TableHead>
                  <TableHead>Elementlər</TableHead>
                  <TableHead>Məbləğ</TableHead>
                  <TableHead>Etibarlıdır</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuotes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun təklif tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuotes.map((quote) => {
                    const StatusIcon = statusIcons[quote.status]
                    return (
                      <TableRow key={quote.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedBulkIds.includes(quote.id)}
                            onCheckedChange={(checked) => toggleBulkSelection(quote.id, checked === true)}
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{quote.title}</p>
                            <p className="text-xs text-muted-foreground font-mono">{quote.id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p>{quote.customer}</p>
                            <p className="text-xs text-muted-foreground">{quote.customerGmail || quote.customerEmail || 'E-poçt yoxdur'}</p>
                          </div>
                        </TableCell>
                        <TableCell>{quote.packageName || 'Seçilməyib'}</TableCell>
                        <TableCell>{quote.items} element</TableCell>
                        <TableCell>
                          <span className="font-semibold">{quote.amount.toLocaleString()} AZN</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted-foreground">
                            {new Date(quote.validUntil).toLocaleDateString('az-AZ')}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn('gap-1', statusStyles[quote.status])}
                          >
                            <StatusIcon className="size-3" />
                            {statusLabels[quote.status]}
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
                              <DropdownMenuItem onClick={() => showQuote(quote)}>
                                <Eye className="mr-2 size-4" />
                                Bax
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEditDialog(quote)}>
                                <Edit className="mr-2 size-4" />
                                Redaktə et
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={sendingQuoteId === quote.id}
                                onClick={() => void handleSend(quote)}
                              >
                                <Send className="mr-2 size-4" />
                                {sendingQuoteId === quote.id ? 'Göndərilir...' : 'Göndər'}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => void handleCopy(quote)}>
                                <Copy className="mr-2 size-4" />
                                Kopyala
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => void handleDelete(quote)}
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
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingQuote ? 'Təklifi redaktə et' : 'Yeni təklif yarat'}</DialogTitle>
            <DialogDescription>
              Müştərini və paketi seçin. Göndər düyməsi həmin müştəri üçün avtomatik məlumat axınını başladacaq.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Müştəri seçimi</Label>
                <Select value={formState.customerId} onValueChange={handleCustomerSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Müştəri seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Manual daxil et</SelectItem>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={String(customer.id)}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Paket seçimi</Label>
                <Select value={formState.packageId} onValueChange={handlePackageSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Paket seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Paket seçilməyib</SelectItem>
                    {packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={String(pkg.id)}>
                        {pkg.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quote-customer-name">Müştəri adı</Label>
              <Input
                id="quote-customer-name"
                value={formState.customer}
                onChange={(event) => setFormState((current) => ({ ...current, customer: event.target.value }))}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quote-email">E-poçt</Label>
                <Input
                  id="quote-email"
                  type="email"
                  value={formState.customerEmail}
                  onChange={(event) => setFormState((current) => ({ ...current, customerEmail: event.target.value }))}
                  placeholder="customer@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quote-gmail">Gmail</Label>
                <Input
                  id="quote-gmail"
                  type="email"
                  value={formState.customerGmail}
                  onChange={(event) => setFormState((current) => ({ ...current, customerGmail: event.target.value }))}
                  placeholder="customer@gmail.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quote-phone">WhatsApp nömrəsi</Label>
              <Input
                id="quote-phone"
                value={formState.customerPhone}
                onChange={(event) => setFormState((current) => ({ ...current, customerPhone: event.target.value }))}
                placeholder="+994501112233"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quote-title">Başlıq</Label>
              <Input
                id="quote-title"
                value={formState.title}
                onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quote-items">Element sayı</Label>
                <Input
                  id="quote-items"
                  type="number"
                  min="1"
                  value={formState.items}
                  onChange={(event) => setFormState((current) => ({ ...current, items: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="quote-amount">Məbləğ</Label>
                <Input
                  id="quote-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formState.amount}
                  onChange={(event) => setFormState((current) => ({ ...current, amount: event.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="quote-valid-until">Etibarlılıq tarixi</Label>
                <Input
                  id="quote-valid-until"
                  type="date"
                  value={formState.validUntil}
                  onChange={(event) => setFormState((current) => ({ ...current, validUntil: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(value: QuoteRow['status']) =>
                    setFormState((current) => ({ ...current, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Qaralama</SelectItem>
                    <SelectItem value="sent">Göndərildi</SelectItem>
                    <SelectItem value="accepted">Qəbul edildi</SelectItem>
                    <SelectItem value="rejected">Rədd edildi</SelectItem>
                    <SelectItem value="expired">Vaxtı keçdi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(formState.packageName || formState.customerEmail || formState.customerGmail || formState.customerPhone) && (
              <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">{formState.customer || 'Müştəri seçin'}</p>
                <p>Paket: {formState.packageName || 'Seçilməyib'}</p>
                <p>
                  Paket qiyməti: {formState.amount || '0'} AZN
                  {formState.packageId !== 'none' && ' — endirim üçün məbləği dəyişə bilərsiniz'}
                </p>
                <p>Göndəriş ünvanı: {formState.customerGmail || formState.customerEmail || 'E-poçt daxil edilməyib'}</p>
                <p>WhatsApp: {formState.customerPhone || 'Telefon daxil edilməyib'}</p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yadda saxlanır...' : editingQuote ? 'Yenilə' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={detailsQuote !== null} onOpenChange={(open) => !open && setDetailsQuote(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{detailsQuote?.title}</DialogTitle>
            <DialogDescription>Ətraflı CRM təklif məlumatı</DialogDescription>
          </DialogHeader>
          {detailsQuote && (
            <div className="space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow label="Müştəri" value={detailsQuote.customer} />
                <InfoRow label="Paket" value={detailsQuote.packageName || 'Seçilməyib'} />
                <InfoRow label="E-poçt" value={detailsQuote.customerEmail || 'Yoxdur'} />
                <InfoRow label="Gmail" value={detailsQuote.customerGmail || 'Yoxdur'} />
                <InfoRow label="WhatsApp" value={detailsQuote.customerPhone || 'Yoxdur'} />
                <InfoRow label="Status" value={statusLabels[detailsQuote.status]} />
                <InfoRow label="Məbləğ" value={`${detailsQuote.amount.toLocaleString()} AZN`} />
              </div>
              <div className="rounded-lg border bg-muted/40 p-4">
                <p className="font-medium text-foreground">Son mesaj</p>
                <p className="mt-2 text-muted-foreground">
                  {detailsQuote.message || 'Bu təklif üçün hələ CRM göndərişi olmayıb'}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={sendQuoteTarget !== null} onOpenChange={(open) => !open && setSendQuoteTarget(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>CRM göndərişi</DialogTitle>
            <DialogDescription>Gmail, WhatsApp və xatırlatma ilə müştəriyə təklif göndərin</DialogDescription>
          </DialogHeader>
          {sendQuoteTarget && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/40 p-4 text-sm">
                <p className="font-medium text-foreground">{sendQuoteTarget.customer}</p>
                <p>{sendQuoteTarget.title}</p>
                <p>Gmail: {sendQuoteTarget.customerGmail || sendQuoteTarget.customerEmail || 'yoxdur'}</p>
                <p>Telefon: {sendQuoteTarget.customerPhone || customers.find((item) => item.id === sendQuoteTarget.customerId)?.phone || 'yoxdur'}</p>
                <p>Paket: {sendQuoteTarget.packageName || 'Seçilməyib'}</p>
                <p>Məbləğ: {sendQuoteTarget.amount.toLocaleString()} AZN</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox checked={sendOptions.gmail} onCheckedChange={(checked) => setSendOptions((current) => ({ ...current, gmail: checked === true }))} />
                  Gmail göndərişi
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3">
                  <Checkbox checked={sendOptions.whatsapp} onCheckedChange={(checked) => setSendOptions((current) => ({ ...current, whatsapp: checked === true }))} />
                  WhatsApp göndərişi
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Xatırlatma vaxtı</Label>
                  <Input
                    type="datetime-local"
                    value={sendOptions.reminderAt}
                    onChange={(event) => setSendOptions((current) => ({ ...current, reminderAt: event.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Kampaniya adı</Label>
                  <Input
                    value={sendOptions.campaignName}
                    onChange={(event) => setSendOptions((current) => ({ ...current, campaignName: event.target.value }))}
                    placeholder="Yay Kampaniyası"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Əlavə qeyd</Label>
                <Textarea
                  value={sendOptions.note}
                  onChange={(event) => setSendOptions((current) => ({ ...current, note: event.target.value }))}
                  placeholder="Müştəriyə xüsusi mesaj və ya satış qeydi"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSendQuoteTarget(null)}>
                  Ləğv et
                </Button>
                <Button
                  onClick={() => void submitSend()}
                  disabled={sendingQuoteId === sendQuoteTarget.id || (!sendOptions.gmail && !sendOptions.whatsapp)}
                >
                  {sendingQuoteId === sendQuoteTarget.id ? 'Göndərilir...' : 'Göndər'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={campaignOpen} onOpenChange={setCampaignOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Toplu CRM Kampaniyası</DialogTitle>
            <DialogDescription>Bir neçə müştəriyə eyni kampaniya və paket axını göndərin</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Kampaniya adı</Label>
                <Input
                  value={sendOptions.campaignName}
                  onChange={(event) => setSendOptions((current) => ({ ...current, campaignName: event.target.value }))}
                  placeholder="VIP Paketlər"
                />
              </div>
              <div className="space-y-2">
                <Label>Xatırlatma</Label>
                <Input
                  type="datetime-local"
                  value={sendOptions.reminderAt}
                  onChange={(event) => setSendOptions((current) => ({ ...current, reminderAt: event.target.value }))}
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center gap-3 rounded-lg border p-3">
                <Checkbox checked={sendOptions.gmail} onCheckedChange={(checked) => setSendOptions((current) => ({ ...current, gmail: checked === true }))} />
                Gmail
              </label>
              <label className="flex items-center gap-3 rounded-lg border p-3">
                <Checkbox checked={sendOptions.whatsapp} onCheckedChange={(checked) => setSendOptions((current) => ({ ...current, whatsapp: checked === true }))} />
                WhatsApp
              </label>
            </div>
            <div className="max-h-80 space-y-2 overflow-auto rounded-lg border p-3">
              {quotes.map((quote) => (
                <label key={quote.id} className="flex items-center justify-between gap-3 rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{quote.customer}</p>
                    <p className="text-xs text-muted-foreground">{quote.title}</p>
                  </div>
                  <Checkbox
                    checked={selectedBulkIds.includes(quote.id)}
                    onCheckedChange={(checked) => toggleBulkSelection(quote.id, checked === true)}
                  />
                </label>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCampaignOpen(false)}>
                Ləğv et
              </Button>
              <Button onClick={() => void runBulkCampaign()} disabled={selectedBulkIds.length === 0}>
                Kampaniyanı Göndər
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
