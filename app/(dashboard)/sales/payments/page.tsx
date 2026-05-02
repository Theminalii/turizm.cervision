'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, CreditCard, Banknote, Building, ArrowDownLeft, ArrowUpRight, CheckCircle2, Clock, XCircle } from 'lucide-react'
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { toast } from '@/hooks/use-toast'
import { createPageData, listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type PaymentRow = {
  id: string
  invoice: string
  customer: string
  amount: number
  method: 'card' | 'cash' | 'transfer'
  type: 'income' | 'refund'
  status: 'completed' | 'pending' | 'failed'
  date: string
}

type InvoiceOption = {
  id: string
  customer: string
  amount: number
  paid: number
}

type PaymentFormState = {
  invoice: string
  customer: string
  amount: string
  method: 'card' | 'cash' | 'transfer'
  type: 'income' | 'refund'
  status: 'completed' | 'pending' | 'failed'
  date: string
}

const methodIcons = {
  card: CreditCard,
  cash: Banknote,
  transfer: Building,
}

const methodLabels: Record<PaymentRow['method'], string> = {
  card: 'Kart',
  cash: 'Nağd',
  transfer: 'Bank Köçürməsi',
}

const statusLabels: Record<PaymentRow['status'], string> = {
  completed: 'Tamamlandı',
  pending: 'Gözləyir',
  failed: 'Uğursuz',
}

const statusStyles: Record<PaymentRow['status'], string> = {
  completed: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  failed: 'bg-destructive/10 text-destructive border-destructive/20',
}

const statusIcons = {
  completed: CheckCircle2,
  pending: Clock,
  failed: XCircle,
}

const defaultForm = (): PaymentFormState => ({
  invoice: '',
  customer: '',
  amount: '',
  method: 'card',
  type: 'income',
  status: 'completed',
  date: new Date().toISOString().slice(0, 16),
})

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([])
  const [invoices, setInvoices] = useState<InvoiceOption[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentRow['method']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formState, setFormState] = useState<PaymentFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)

  const loadData = async () => {
    try {
      const [paymentsData, invoicesData] = await Promise.all([
        listPageData<PaymentRow[]>('payments'),
        listPageData<InvoiceOption[]>('invoices'),
      ])
      setPayments(paymentsData)
      setInvoices(invoicesData)
    } catch (error) {
      toast({
        title: 'Ödənişlər yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const filteredPayments = payments.filter((payment) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      payment.id.toLowerCase().includes(query) ||
      payment.invoice.toLowerCase().includes(query) ||
      payment.customer.toLowerCase().includes(query)

    const matchesMethod = methodFilter === 'all' || payment.method === methodFilter
    return matchesQuery && matchesMethod
  })

  const totalIncome = payments
    .filter((payment) => payment.type === 'income' && payment.status === 'completed')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const totalRefunds = payments
    .filter((payment) => payment.type === 'refund' && payment.status === 'completed')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const pendingAmount = payments
    .filter((payment) => payment.status === 'pending')
    .reduce((sum, payment) => sum + payment.amount, 0)

  const openDialog = () => {
    setFormState(defaultForm())
    setDialogOpen(true)
  }

  const handleInvoiceChange = (invoiceId: string) => {
    const invoice = invoices.find((item) => item.id === invoiceId)
    setFormState((current) => ({
      ...current,
      invoice: invoiceId,
      customer: invoice?.customer ?? '',
      amount: current.amount || String(Math.max((invoice?.amount ?? 0) - (invoice?.paid ?? 0), 0)),
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      await createPageData('payments', {
        invoice: formState.invoice,
        customer: formState.customer,
        amount: Number(formState.amount),
        method: formState.method,
        type: formState.type,
        status: formState.status,
        date: new Date(formState.date).toISOString(),
      })

      await loadData()
      setDialogOpen(false)
      setFormState(defaultForm())
      toast({
        title: 'Ödəniş əlavə olundu',
        description: `${formState.invoice} üçün qeyd yaradıldı`,
      })
    } catch (error) {
      toast({
        title: 'Ödəniş yazılmadı',
        description: error instanceof Error ? error.message : 'Ödəniş qeydi əlavə olunmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ödənişlər</h1>
          <p className="text-muted-foreground">
            Daxil olan ödənişləri və geri ödəmələri izləyin
          </p>
        </div>
        <Button onClick={openDialog}>
          <Plus className="mr-2 size-4" />
          Ödəniş Qeyd Et
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <ArrowDownLeft className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalIncome.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Gəlir (AZN)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10">
                <ArrowUpRight className="size-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalRefunds.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Geri Ödəmə (AZN)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-warning/10">
                <Clock className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingAmount.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Gözləyən (AZN)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <CreditCard className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{payments.length}</p>
                <p className="text-xs text-muted-foreground">Əməliyyat</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Son Əməliyyatlar</CardTitle>
              <CardDescription>Bütün ödəniş əməliyyatları</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Axtar..."
                  className="pl-8 w-48"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <Select value={methodFilter} onValueChange={(value: 'all' | PaymentRow['method']) => setMethodFilter(value)}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Metod" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Bütün Metodlar</SelectItem>
                  <SelectItem value="card">Kart</SelectItem>
                  <SelectItem value="cash">Nağd</SelectItem>
                  <SelectItem value="transfer">Bank</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPayments.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                Seçilən filter-lərə uyğun əməliyyat tapılmadı
              </div>
            ) : (
              filteredPayments.map((payment) => {
                const MethodIcon = methodIcons[payment.method]
                const StatusIcon = statusIcons[payment.status]
                const isRefund = payment.type === 'refund'

                return (
                  <div
                    key={payment.id}
                    className="flex items-center gap-4 rounded-lg border p-4"
                  >
                    <Avatar className="size-10">
                      <AvatarFallback
                        className={cn(
                          'text-sm',
                          isRefund ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success',
                        )}
                      >
                        {isRefund ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{payment.customer}</p>
                        <Badge variant="outline" className="text-xs">
                          {payment.invoice}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MethodIcon className="size-3.5" />
                        <span>{methodLabels[payment.method]}</span>
                        <span>•</span>
                        <span>{new Date(payment.date).toLocaleString('az-AZ')}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={cn(
                          'font-semibold',
                          isRefund ? 'text-destructive' : 'text-success',
                        )}
                      >
                        {isRefund ? '-' : '+'}
                        {payment.amount.toLocaleString()} AZN
                      </p>
                      <Badge
                        variant="outline"
                        className={cn('mt-1 gap-1', statusStyles[payment.status])}
                      >
                        <StatusIcon className="size-3" />
                        {statusLabels[payment.status]}
                      </Badge>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ödəniş qeyd et</DialogTitle>
            <DialogDescription>
              Ödəniş yaradıldıqdan sonra bağlı fakturanın balansı avtomatik yenilənəcək.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label>Faktura</Label>
              <Select value={formState.invoice} onValueChange={handleInvoiceChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Faktura seçin" />
                </SelectTrigger>
                <SelectContent>
                  {invoices.map((invoice) => (
                    <SelectItem key={invoice.id} value={invoice.id}>
                      {invoice.id} • {invoice.customer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-customer">Müştəri</Label>
              <Input
                id="payment-customer"
                value={formState.customer}
                onChange={(event) => setFormState((current) => ({ ...current, customer: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-amount">Məbləğ</Label>
              <Input
                id="payment-amount"
                type="number"
                min="0"
                step="0.01"
                value={formState.amount}
                onChange={(event) => setFormState((current) => ({ ...current, amount: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Metod</Label>
                <Select
                  value={formState.method}
                  onValueChange={(value: 'card' | 'cash' | 'transfer') =>
                    setFormState((current) => ({ ...current, method: value }))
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
                  value={formState.type}
                  onValueChange={(value: 'income' | 'refund') =>
                    setFormState((current) => ({ ...current, type: value }))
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
                  value={formState.status}
                  onValueChange={(value: 'completed' | 'pending' | 'failed') =>
                    setFormState((current) => ({ ...current, status: value }))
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
                  value={formState.date}
                  onChange={(event) => setFormState((current) => ({ ...current, date: event.target.value }))}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Qeyd olunur...' : 'Yaz'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
