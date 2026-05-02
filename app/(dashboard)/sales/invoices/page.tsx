'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, MoreHorizontal, Eye, Download, Send, Printer, CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react'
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
import { Progress } from '@/components/ui/progress'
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
import { createPageData, downloadJsonFile, listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type InvoiceRow = {
  id: string
  customer: string
  booking: string
  amount: number
  paid: number
  dueDate: string
  status: 'paid' | 'pending' | 'partial' | 'overdue' | 'cancelled'
  createdAt: string
}

type InvoiceFormState = {
  customer: string
  booking: string
  amount: string
  paid: string
  dueDate: string
}

type PaymentFormState = {
  amount: string
  method: 'card' | 'cash' | 'transfer'
  type: 'income' | 'refund'
  status: 'completed' | 'pending' | 'failed'
  date: string
}

const statusIcons = {
  paid: CheckCircle2,
  pending: Clock,
  partial: AlertCircle,
  overdue: AlertCircle,
  cancelled: XCircle,
}

const statusLabels: Record<InvoiceRow['status'], string> = {
  paid: 'Ödənilib',
  pending: 'Gözləyir',
  partial: 'Qismən',
  overdue: 'Gecikmiş',
  cancelled: 'Ləğv edilib',
}

const statusStyles: Record<InvoiceRow['status'], string> = {
  paid: 'bg-success/10 text-success border-success/20',
  pending: 'bg-primary/10 text-primary border-primary/20',
  partial: 'bg-warning/10 text-warning border-warning/20',
  overdue: 'bg-destructive/10 text-destructive border-destructive/20',
  cancelled: 'bg-muted text-muted-foreground border-muted',
}

const defaultInvoiceForm: InvoiceFormState = {
  customer: '',
  booking: '',
  amount: '',
  paid: '0',
  dueDate: '',
}

const defaultPaymentForm = (): PaymentFormState => ({
  amount: '',
  method: 'card',
  type: 'income',
  status: 'completed',
  date: new Date().toISOString().slice(0, 16),
})

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceRow['status']>('all')
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [invoiceForm, setInvoiceForm] = useState<InvoiceFormState>(defaultInvoiceForm)
  const [paymentForm, setPaymentForm] = useState<PaymentFormState>(defaultPaymentForm)
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRow | null>(null)
  const [isSavingInvoice, setIsSavingInvoice] = useState(false)
  const [isSavingPayment, setIsSavingPayment] = useState(false)

  const loadInvoices = async () => {
    try {
      const data = await listPageData<InvoiceRow[]>('invoices')
      setInvoices(data)
    } catch (error) {
      toast({
        title: 'Fakturalar yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadInvoices()
  }, [])

  const filteredInvoices = invoices.filter((invoice) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      invoice.id.toLowerCase().includes(query) ||
      invoice.customer.toLowerCase().includes(query) ||
      invoice.booking.toLowerCase().includes(query)

    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.amount, 0)
  const totalPaid = invoices.reduce((sum, invoice) => sum + invoice.paid, 0)
  const pendingAmount = totalAmount - totalPaid

  const openInvoiceDialog = () => {
    setInvoiceForm(defaultInvoiceForm)
    setInvoiceDialogOpen(true)
  }

  const openPaymentDialog = (invoice: InvoiceRow) => {
    setSelectedInvoice(invoice)
    setPaymentForm({
      ...defaultPaymentForm(),
      amount: String(Math.max(invoice.amount - invoice.paid, 0)),
    })
    setPaymentDialogOpen(true)
  }

  const handleInvoiceSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSavingInvoice(true)

    try {
      await createPageData('invoices', {
        customer: invoiceForm.customer,
        booking: invoiceForm.booking,
        amount: Number(invoiceForm.amount),
        paid: Number(invoiceForm.paid),
        dueDate: invoiceForm.dueDate,
      })

      await loadInvoices()
      setInvoiceDialogOpen(false)
      setInvoiceForm(defaultInvoiceForm)
      toast({
        title: 'Faktura yaradıldı',
        description: invoiceForm.customer,
      })
    } catch (error) {
      toast({
        title: 'Faktura yaradılmadı',
        description: error instanceof Error ? error.message : 'Faktura yadda saxlanmadı',
      })
    } finally {
      setIsSavingInvoice(false)
    }
  }

  const handlePaymentSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedInvoice) {
      return
    }

    setIsSavingPayment(true)

    try {
      await createPageData('payments', {
        invoice: selectedInvoice.id,
        customer: selectedInvoice.customer,
        amount: Number(paymentForm.amount),
        method: paymentForm.method,
        type: paymentForm.type,
        status: paymentForm.status,
        date: new Date(paymentForm.date).toISOString(),
      })

      await loadInvoices()
      setPaymentDialogOpen(false)
      setSelectedInvoice(null)
      setPaymentForm(defaultPaymentForm())
      toast({
        title: 'Ödəniş qeyd olundu',
        description: `${selectedInvoice.id} üçün balans yeniləndi`,
      })
    } catch (error) {
      toast({
        title: 'Ödəniş yazılmadı',
        description: error instanceof Error ? error.message : 'Ödəniş qeydi əlavə olunmadı',
      })
    } finally {
      setIsSavingPayment(false)
    }
  }

  const showInvoice = (invoice: InvoiceRow) => {
    toast({
      title: invoice.id,
      description: `${invoice.customer} • ${invoice.paid.toLocaleString()} / ${invoice.amount.toLocaleString()} AZN`,
    })
  }

  const sendInvoice = (invoice: InvoiceRow) => {
    toast({
      title: 'Faktura göndərildi',
      description: `${invoice.customer} üçün e-poçt göndərmə əməliyyatı qeyd olundu`,
    })
  }

  const downloadInvoice = (invoice: InvoiceRow) => {
    downloadJsonFile(`${invoice.id}.json`, invoice)
    toast({
      title: 'Export hazırlandı',
      description: `${invoice.id} üçün fayl yükləndi`,
    })
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Fakturalar</h1>
          <p className="text-muted-foreground">
            Faktura yaradın, göndərin və ödənişləri izləyin
          </p>
        </div>
        <Button onClick={openInvoiceDialog}>
          <Plus className="mr-2 size-4" />
          Yeni Faktura
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Ümumi Faktura</p>
            <p className="text-2xl font-bold">{totalAmount.toLocaleString()} AZN</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Ödənilib</p>
            <p className="text-2xl font-bold text-success">{totalPaid.toLocaleString()} AZN</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Gözləyir</p>
            <p className="text-2xl font-bold text-warning">{pendingAmount.toLocaleString()} AZN</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground mb-1">Gecikmiş</p>
            <p className="text-2xl font-bold text-destructive">
              {invoices
                .filter((invoice) => invoice.status === 'overdue')
                .reduce((sum, invoice) => sum + invoice.amount - invoice.paid, 0)
                .toLocaleString()}{' '}
              AZN
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Faktura axtar..."
                className="pl-8"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={(value: 'all' | InvoiceRow['status']) => setStatusFilter(value)}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Bütün Statuslar</SelectItem>
                <SelectItem value="paid">Ödənilib</SelectItem>
                <SelectItem value="pending">Gözləyir</SelectItem>
                <SelectItem value="partial">Qismən</SelectItem>
                <SelectItem value="overdue">Gecikmiş</SelectItem>
                <SelectItem value="cancelled">Ləğv edilib</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Faktura</TableHead>
                  <TableHead>Müştəri</TableHead>
                  <TableHead>Rezervasiya</TableHead>
                  <TableHead>Məbləğ</TableHead>
                  <TableHead>Ödəniş</TableHead>
                  <TableHead>Son Tarix</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun faktura tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => {
                    const StatusIcon = statusIcons[invoice.status]
                    const paymentProgress = invoice.amount > 0 ? (invoice.paid / invoice.amount) * 100 : 0
                    return (
                      <TableRow key={invoice.id}>
                        <TableCell>
                          <span className="font-mono text-sm font-medium">{invoice.id}</span>
                        </TableCell>
                        <TableCell>{invoice.customer}</TableCell>
                        <TableCell>
                          <span className="font-mono text-xs text-muted-foreground">{invoice.booking}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">{invoice.amount.toLocaleString()} AZN</span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1.5 min-w-24">
                            <div className="flex items-center justify-between text-xs">
                              <span>{invoice.paid.toLocaleString()} AZN</span>
                              <span className="text-muted-foreground">{paymentProgress.toFixed(0)}%</span>
                            </div>
                            <Progress value={paymentProgress} className="h-1.5" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              'text-sm',
                              invoice.status === 'overdue' ? 'text-destructive font-medium' : 'text-muted-foreground',
                            )}
                          >
                            {new Date(invoice.dueDate).toLocaleDateString('az-AZ')}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn('gap-1', statusStyles[invoice.status])}
                          >
                            <StatusIcon className="size-3" />
                            {statusLabels[invoice.status]}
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
                              <DropdownMenuItem onClick={() => showInvoice(invoice)}>
                                <Eye className="mr-2 size-4" />
                                Bax
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => downloadInvoice(invoice)}>
                                <Download className="mr-2 size-4" />
                                PDF Yüklə
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => sendInvoice(invoice)}>
                                <Send className="mr-2 size-4" />
                                E-poçt ilə Göndər
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => window.print()}>
                                <Printer className="mr-2 size-4" />
                                Çap et
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openPaymentDialog(invoice)}>
                                Ödəniş Qeyd Et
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

      <Dialog open={invoiceDialogOpen} onOpenChange={setInvoiceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni faktura yarat</DialogTitle>
            <DialogDescription>
              Faktura yaradıldıqdan sonra ödəniş və status hesablamaları avtomatik aparılacaq.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleInvoiceSubmit}>
            <div className="space-y-2">
              <Label htmlFor="invoice-customer">Müştəri</Label>
              <Input
                id="invoice-customer"
                value={invoiceForm.customer}
                onChange={(event) => setInvoiceForm((current) => ({ ...current, customer: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice-booking">Rezervasiya nömrəsi</Label>
              <Input
                id="invoice-booking"
                value={invoiceForm.booking}
                onChange={(event) => setInvoiceForm((current) => ({ ...current, booking: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="invoice-amount">Məbləğ</Label>
                <Input
                  id="invoice-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={invoiceForm.amount}
                  onChange={(event) => setInvoiceForm((current) => ({ ...current, amount: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoice-paid">İlkin ödəniş</Label>
                <Input
                  id="invoice-paid"
                  type="number"
                  min="0"
                  step="0.01"
                  value={invoiceForm.paid}
                  onChange={(event) => setInvoiceForm((current) => ({ ...current, paid: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoice-due-date">Son tarix</Label>
              <Input
                id="invoice-due-date"
                type="date"
                value={invoiceForm.dueDate}
                onChange={(event) => setInvoiceForm((current) => ({ ...current, dueDate: event.target.value }))}
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInvoiceDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSavingInvoice}>
                {isSavingInvoice ? 'Yadda saxlanır...' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ödəniş qeyd et</DialogTitle>
            <DialogDescription>
              {selectedInvoice ? `${selectedInvoice.id} üçün ödəniş əlavə edin` : 'Ödəniş detalları'}
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handlePaymentSubmit}>
            <div className="space-y-2">
              <Label htmlFor="payment-amount">Məbləğ</Label>
              <Input
                id="payment-amount"
                type="number"
                min="0"
                step="0.01"
                value={paymentForm.amount}
                onChange={(event) => setPaymentForm((current) => ({ ...current, amount: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Metod</Label>
                <Select
                  value={paymentForm.method}
                  onValueChange={(value: 'card' | 'cash' | 'transfer') =>
                    setPaymentForm((current) => ({ ...current, method: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="card">Kart</SelectItem>
                    <SelectItem value="cash">Nağd</SelectItem>
                    <SelectItem value="transfer">Bank köçürməsi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tip</Label>
                <Select
                  value={paymentForm.type}
                  onValueChange={(value: 'income' | 'refund') =>
                    setPaymentForm((current) => ({ ...current, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Gəlir</SelectItem>
                    <SelectItem value="refund">Geri ödəmə</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={paymentForm.status}
                  onValueChange={(value: 'completed' | 'pending' | 'failed') =>
                    setPaymentForm((current) => ({ ...current, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="completed">Tamamlandı</SelectItem>
                    <SelectItem value="pending">Gözləyir</SelectItem>
                    <SelectItem value="failed">Uğursuz</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment-date">Tarix</Label>
                <Input
                  id="payment-date"
                  type="datetime-local"
                  value={paymentForm.date}
                  onChange={(event) => setPaymentForm((current) => ({ ...current, date: event.target.value }))}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPaymentDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSavingPayment}>
                {isSavingPayment ? 'Qeyd olunur...' : 'Ödənişi yaz'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
