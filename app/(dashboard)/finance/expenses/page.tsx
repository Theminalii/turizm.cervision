'use client'

import * as React from 'react'
import {
  Wallet,
  Search,
  Plus,
  Filter,
  Download,
  MoreHorizontal,
  Receipt,
  Plane,
  Building,
  Car,
  Utensils,
  Users,
  TrendingUp,
  TrendingDown,
  Calendar,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { createPageData, deletePageData, updatePageData } from '@/lib/page-data-client'

type ExpenseCategoryRow = {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }>
  color: string
}

type ExpenseRow = {
  id: string
  description: string
  category: string
  amount: number
  date: string
  booking: string
  supplier: string
  status: string
  currency?: string
  originalAmount?: number
  exchangeRate?: number
  source?: 'manual' | 'booking'
}

const defaultExpenseCategories: ExpenseCategoryRow[] = [
  { id: 'flights', name: 'Aviabiletlər', icon: Plane, color: 'bg-blue-500/10 text-blue-500' },
  { id: 'hotels', name: 'Otellər', icon: Building, color: 'bg-purple-500/10 text-purple-500' },
  { id: 'transport', name: 'Nəqliyyat', icon: Car, color: 'bg-green-500/10 text-green-500' },
  { id: 'meals', name: 'Yemək', icon: Utensils, color: 'bg-orange-500/10 text-orange-500' },
  { id: 'staff', name: 'İşçi xərcləri', icon: Users, color: 'bg-pink-500/10 text-pink-500' },
  { id: 'other', name: 'Digər', icon: Receipt, color: 'bg-slate-500/10 text-slate-500' },
]

const defaultExpenses: ExpenseRow[] = [
  {
    id: 'EXP-001',
    description: 'Turkish Airlines - İstanbul qrup bileti',
    category: 'flights',
    amount: 8500,
    date: '15 May 2024',
    booking: 'BK-2024-0542',
    supplier: 'Turkish Airlines',
    status: 'approved',
  },
  {
    id: 'EXP-002',
    description: 'Hilton Istanbul - 5 gecə, 12 otaq',
    category: 'hotels',
    amount: 12400,
    date: '14 May 2024',
    booking: 'BK-2024-0542',
    supplier: 'Hilton Hotels',
    status: 'approved',
  },
  {
    id: 'EXP-003',
    description: 'Hava limanı transferi - Dubai qrup',
    category: 'transport',
    amount: 1200,
    date: '14 May 2024',
    booking: 'BK-2024-0538',
    supplier: 'Dubai Transfer Co.',
    status: 'pending',
  },
  {
    id: 'EXP-004',
    description: 'Qrup naharı - Roma turu',
    category: 'meals',
    amount: 850,
    date: '13 May 2024',
    booking: 'BK-2024-0536',
    supplier: 'La Pergola Restaurant',
    status: 'approved',
  },
  {
    id: 'EXP-005',
    description: 'Bələdçi haqqı - Paris turu',
    category: 'staff',
    amount: 600,
    date: '13 May 2024',
    booking: 'BK-2024-0534',
    supplier: 'Paris Guides',
    status: 'pending',
  },
  {
    id: 'EXP-006',
    description: 'Viza xidmət haqqı',
    category: 'other',
    amount: 2400,
    date: '12 May 2024',
    booking: 'BK-2024-0530',
    supplier: 'Visa Center',
    status: 'rejected',
  },
]

const defaultMonthlySummary = {
  total: 142580,
  flights: 45200,
  hotels: 52400,
  transport: 12500,
  meals: 8900,
  staff: 15200,
  other: 8380,
}

const statusLabels: Record<string, { label: string; className: string }> = {
  approved: { label: 'Təsdiqlənib', className: 'bg-success/10 text-success' },
  pending: { label: 'Gözləyir', className: 'bg-warning/10 text-warning' },
  rejected: { label: 'Rədd', className: 'bg-destructive/10 text-destructive' },
}

export default function ExpensesPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [categoryFilter, setCategoryFilter] = React.useState('all')
  const [expenseCategories, setExpenseCategories] = React.useState<ExpenseCategoryRow[]>(defaultExpenseCategories)
  const [expenses, setExpenses] = React.useState<ExpenseRow[]>(defaultExpenses)
  const [monthlySummary, setMonthlySummary] = React.useState(defaultMonthlySummary)
  const [exchangeRates, setExchangeRates] = React.useState<Array<{
    code: string
    name: string
    symbol: string
    rateToAZN: number
    updatedAt: string
  }>>([])
  const [displayCurrency, setDisplayCurrency] = React.useState('AZN')
  const [expenseDialogOpen, setExpenseDialogOpen] = React.useState(false)
  const [rateDialogOpen, setRateDialogOpen] = React.useState(false)
  const [editingExpenseId, setEditingExpenseId] = React.useState<string | null>(null)
  const [editingRateCode, setEditingRateCode] = React.useState<string | null>(null)
  const [expenseForm, setExpenseForm] = React.useState({
    category: 'other',
    description: '',
    originalAmount: '',
    currency: 'AZN',
    date: '',
    booking: '',
    supplier: '',
    notes: '',
  })
  const [rateForm, setRateForm] = React.useState({
    code: '',
    name: '',
    symbol: '',
    rateToAZN: '',
  })

  React.useEffect(() => {
    const loadExpenses = async () => {
      try {
        const response = await fetch('/api/page-data/expenses', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setExpenseCategories(
          (data.expenseCategories ?? defaultExpenseCategories).map((category: typeof defaultExpenseCategories[number]) => ({
            ...category,
            icon:
              category.id === 'flights'
                ? Plane
                : category.id === 'hotels'
                  ? Building
                  : category.id === 'transport'
                    ? Car
                    : category.id === 'meals'
                      ? Utensils
                      : category.id === 'staff'
                        ? Users
                        : Receipt,
          }))
        )
        setExpenses(data.expenses ?? defaultExpenses)
        setMonthlySummary(data.monthlySummary ?? defaultMonthlySummary)
        setExchangeRates(data.exchangeRates ?? [])
      } catch (error) {
        console.error('Xərc dataları yüklənmədi:', error)
      }
    }

    loadExpenses()
  }, [])

  const findRate = React.useCallback(
    (currencyCode: string) => exchangeRates.find((rate) => rate.code === currencyCode)?.rateToAZN ?? 1,
    [exchangeRates],
  )

  const convertAmount = React.useCallback(
    (amountAZN: number) => {
      const rate = findRate(displayCurrency)
      return rate > 0 ? amountAZN / rate : amountAZN
    },
    [displayCurrency, findRate],
  )

  const formatMoney = React.useCallback(
    (amountAZN: number) => `${convertAmount(amountAZN).toLocaleString('az-AZ', { maximumFractionDigits: 2 })} ${displayCurrency}`,
    [convertAmount, displayCurrency],
  )

  const loadExpenses = React.useCallback(async () => {
    try {
      const response = await fetch('/api/page-data/expenses', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
      if (!response.ok) return
      const data = await response.json()
      setExpenseCategories(
        (data.expenseCategories ?? defaultExpenseCategories).map((category: typeof defaultExpenseCategories[number]) => ({
          ...category,
          icon:
            category.id === 'flights'
              ? Plane
              : category.id === 'hotels'
                ? Building
                : category.id === 'transport'
                  ? Car
                  : category.id === 'meals'
                    ? Utensils
                    : category.id === 'staff'
                      ? Users
                      : Receipt,
        })),
      )
      setExpenses(data.expenses ?? defaultExpenses)
      setMonthlySummary(data.monthlySummary ?? defaultMonthlySummary)
      setExchangeRates(data.exchangeRates ?? [])
    } catch (error) {
      console.error('Xərc dataları yüklənmədi:', error)
    }
  }, [])

  const handleCreateExpense = async () => {
    try {
      const exchangeRate = findRate(expenseForm.currency)
      const originalAmount = Number(expenseForm.originalAmount)
      const payload = {
        category: expenseForm.category,
        description: expenseForm.description,
        amount: originalAmount * exchangeRate,
        originalAmount,
        currency: expenseForm.currency,
        exchangeRate,
        date: expenseForm.date,
        booking: expenseForm.booking,
        supplier: expenseForm.supplier,
        status: 'pending',
        notes: expenseForm.notes || null,
      }

      if (editingExpenseId) {
        await updatePageData('expenses', editingExpenseId, payload)
      } else {
        await createPageData('expenses', payload)
      }

      setExpenseDialogOpen(false)
      setEditingExpenseId(null)
      setExpenseForm({
        category: 'other',
        description: '',
        originalAmount: '',
        currency: 'AZN',
        date: '',
        booking: '',
        supplier: '',
        notes: '',
      })
      await loadExpenses()
      toast({ title: editingExpenseId ? 'Xərc yeniləndi' : 'Xərc əlavə edildi', description: expenseForm.description })
    } catch (error) {
      toast({
        title: 'Xərc əlavə olunmadı',
        description: error instanceof Error ? error.message : 'Xəta baş verdi',
      })
    }
  }

  const handleEditExpense = (expense: ExpenseRow) => {
    setEditingExpenseId(expense.id)
    setExpenseForm({
      category: expense.category,
      description: expense.description,
      originalAmount: String(expense.originalAmount ?? expense.amount),
      currency: expense.currency ?? 'AZN',
      date: expense.date,
      booking: expense.booking,
      supplier: expense.supplier,
      notes: '',
    })
    setExpenseDialogOpen(true)
  }

  const handleApproveExpense = async (expenseId: string) => {
    try {
      await updatePageData('expenses', expenseId, { status: 'approved' })
      await loadExpenses()
      toast({ title: 'Xərc təsdiqləndi', description: expenseId })
    } catch (error) {
      toast({
        title: 'Təsdiq alınmadı',
        description: error instanceof Error ? error.message : 'Xərc təsdiqlənmədi',
      })
    }
  }

  const handleDeleteExpense = async (expenseId: string) => {
    try {
      await deletePageData('expenses', expenseId)
      await loadExpenses()
      toast({ title: 'Xərc silindi', description: expenseId })
    } catch (error) {
      toast({
        title: 'Silinmə alınmadı',
        description: error instanceof Error ? error.message : 'Xərc silinmədi',
      })
    }
  }

  const handleSaveRate = async () => {
    try {
      const payload = {
        code: rateForm.code,
        name: rateForm.name,
        symbol: rateForm.symbol || rateForm.code,
        rateToAZN: Number(rateForm.rateToAZN),
        source: 'manual',
      }
      if (editingRateCode) {
        await updatePageData('exchange-rates', editingRateCode, payload)
      } else {
        await createPageData('exchange-rates', payload)
      }
      setRateDialogOpen(false)
      setEditingRateCode(null)
      setRateForm({ code: '', name: '', symbol: '', rateToAZN: '' })
      await loadExpenses()
      toast({ title: editingRateCode ? 'Kurs yeniləndi' : 'Kurs yadda saxlandı', description: rateForm.code.toUpperCase() })
    } catch (error) {
      toast({
        title: 'Kurs yadda saxlanmadı',
        description: error instanceof Error ? error.message : 'Xəta baş verdi',
      })
    }
  }

  const handleEditRate = (rate: { code: string; name: string; symbol: string; rateToAZN: number }) => {
    setEditingRateCode(rate.code)
    setRateForm({
      code: rate.code,
      name: rate.name,
      symbol: rate.symbol,
      rateToAZN: String(rate.rateToAZN),
    })
    setRateDialogOpen(true)
  }

  const handleDeleteRate = async (code: string) => {
    try {
      await deletePageData('exchange-rates', code)
      await loadExpenses()
      toast({ title: 'Valyuta silindi', description: code })
    } catch (error) {
      toast({
        title: 'Valyuta silinmədi',
        description: error instanceof Error ? error.message : 'Valyuta silinmədi',
      })
    }
  }

  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch =
      exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.supplier.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || exp.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Xərclər</h1>
          <p className="text-muted-foreground">Xərc izləmə və kateqoriyalaşdırma</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="size-4" />
            İxrac Et
          </Button>
          <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="size-4" />
                Yeni Xərc
              </Button>
            </DialogTrigger>
              <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingExpenseId ? 'Xərci Redaktə Et' : 'Yeni Xərc Əlavə Et'}</DialogTitle>
                <DialogDescription>Xərc detallarını daxil edin</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Kateqoriya</Label>
                  <Select value={expenseForm.category} onValueChange={(value) => setExpenseForm((current) => ({ ...current, category: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Kateqoriya seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Təsvir</Label>
                  <Textarea
                    placeholder="Xərcin təsviri"
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm((current) => ({ ...current, description: e.target.value }))}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Məbləğ</Label>
                    <Input
                      type="number"
                      placeholder="0.00"
                      value={expenseForm.originalAmount}
                      onChange={(e) => setExpenseForm((current) => ({ ...current, originalAmount: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Valyuta</Label>
                    <Select value={expenseForm.currency} onValueChange={(value) => setExpenseForm((current) => ({ ...current, currency: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {exchangeRates.map((rate) => (
                          <SelectItem key={rate.code} value={rate.code}>
                            {rate.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tarix</Label>
                    <Input
                      type="date"
                      value={expenseForm.date}
                      onChange={(e) => setExpenseForm((current) => ({ ...current, date: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Rezervasiya ID (opsional)</Label>
                  <Input
                    placeholder="BK-2024-XXXX"
                    value={expenseForm.booking}
                    onChange={(e) => setExpenseForm((current) => ({ ...current, booking: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Təchizatçı</Label>
                  <Input
                    placeholder="Təchizatçı adı"
                    value={expenseForm.supplier}
                    onChange={(e) => setExpenseForm((current) => ({ ...current, supplier: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Qeyd</Label>
                  <Textarea
                    placeholder="Əlavə qeyd"
                    value={expenseForm.notes}
                    onChange={(e) => setExpenseForm((current) => ({ ...current, notes: e.target.value }))}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setExpenseDialogOpen(false)
                  setEditingExpenseId(null)
                }}>Ləğv Et</Button>
                <Button onClick={() => void handleCreateExpense()}>{editingExpenseId ? 'Yenilə' : 'Əlavə Et'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Cəmi Xərclər (Bu ay)</p>
                <p className="text-2xl font-bold">{formatMoney(monthlySummary.total)}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
                <Wallet className="size-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Aviabiletlər</p>
                <p className="text-2xl font-bold">{formatMoney(monthlySummary.flights)}</p>
                <p className="text-xs text-muted-foreground">
                  {((monthlySummary.flights / monthlySummary.total) * 100).toFixed(1)}% payı
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10">
                <Plane className="size-5 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Otellər</p>
                <p className="text-2xl font-bold">{formatMoney(monthlySummary.hotels)}</p>
                <p className="text-xs text-muted-foreground">
                  {((monthlySummary.hotels / monthlySummary.total) * 100).toFixed(1)}% payı
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-purple-500/10">
                <Building className="size-5 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Digər Xərclər</p>
                <p className="text-2xl font-bold">
                  {formatMoney(
                    monthlySummary.transport +
                    monthlySummary.meals +
                    monthlySummary.staff +
                    monthlySummary.other
                  )}
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <Receipt className="size-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Valyuta Kursları</CardTitle>
              <div className="flex items-center gap-2">
                <Select value={displayCurrency} onValueChange={setDisplayCurrency}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {exchangeRates.map((rate) => (
                      <SelectItem key={rate.code} value={rate.code}>
                        {rate.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Dialog open={rateDialogOpen} onOpenChange={setRateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Plus className="size-4" />
                      Kurs əlavə et
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>{editingRateCode ? 'Valyuta Kursunu Redaktə Et' : 'Yeni Valyuta Kursu'}</DialogTitle>
                      <DialogDescription>Platformada yeni məzənnə əlavə edin</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Kod</Label>
                          <Input value={rateForm.code} disabled={editingRateCode !== null} onChange={(e) => setRateForm((c) => ({ ...c, code: e.target.value.toUpperCase() }))} placeholder="USD" />
                        </div>
                        <div className="space-y-2">
                          <Label>Simvol</Label>
                          <Input value={rateForm.symbol} onChange={(e) => setRateForm((c) => ({ ...c, symbol: e.target.value }))} placeholder="$" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Ad</Label>
                        <Input value={rateForm.name} onChange={(e) => setRateForm((c) => ({ ...c, name: e.target.value }))} placeholder="ABŞ Dolları" />
                      </div>
                      <div className="space-y-2">
                        <Label>1 vahid neçə AZN-dir?</Label>
                        <Input type="number" step="0.0001" value={rateForm.rateToAZN} onChange={(e) => setRateForm((c) => ({ ...c, rateToAZN: e.target.value }))} placeholder="1.7000" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => {
                        setRateDialogOpen(false)
                        setEditingRateCode(null)
                      }}>Ləğv Et</Button>
                      <Button onClick={() => void handleSaveRate()}>{editingRateCode ? 'Yenilə' : 'Yadda saxla'}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">Kod</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Valyuta</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">1 vahid</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Yenilənib</th>
                  <th className="px-4 py-3 text-left text-sm font-medium"></th>
                </tr>
              </thead>
              <tbody>
                  {exchangeRates.map((rate) => (
                    <tr key={rate.code} className="border-b last:border-0">
                      <td className="px-4 py-4 font-semibold">{rate.code}</td>
                      <td className="px-4 py-4">{rate.name}</td>
                      <td className="px-4 py-4">{rate.rateToAZN.toFixed(4)} AZN</td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">
                        {new Date(rate.updatedAt).toLocaleDateString('az-AZ')}
                      </td>
                      <td className="px-4 py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditRate(rate)}>
                              Redaktə et
                            </DropdownMenuItem>
                            {rate.code !== 'AZN' && (
                              <DropdownMenuItem className="text-destructive" onClick={() => void handleDeleteRate(rate.code)}>
                                Sil
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Çevrilmiş Göstərici</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Seçilən valyutada bu ayın cəmi xərci</p>
            <p className="text-3xl font-bold">{formatMoney(monthlySummary.total)}</p>
            <p className="text-sm text-muted-foreground">
              Baza valyuta AZN-dir, bütün hesablamalar backenddə AZN ilə saxlanılır.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <CardTitle>Xərc Siyahısı</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Axtar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-8"
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Kateqoriya" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Bütün Kateqoriyalar</SelectItem>
                  {expenseCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Təsvir</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Kateqoriya</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Məbləğ</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Tarix</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map((expense) => {
                  const category = expenseCategories.find((c) => c.id === expense.category)
                  const CategoryIcon = category?.icon || Receipt

                  return (
                    <tr key={expense.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="px-4 py-4">
                        <span className="font-mono text-sm">{expense.id}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <p className="font-medium">{expense.description}</p>
                          <p className="text-sm text-muted-foreground">{expense.supplier}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={`flex size-8 items-center justify-center rounded-lg ${category?.color}`}
                          >
                            <CategoryIcon className="size-4" />
                          </div>
                          <span className="text-sm">{category?.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div>
                          <span className="font-semibold">{formatMoney(expense.amount)}</span>
                          <p className="text-xs text-muted-foreground">
                            {expense.originalAmount?.toLocaleString?.('az-AZ') ?? expense.originalAmount} {expense.currency} • baza {expense.amount.toLocaleString('az-AZ')} AZN
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="size-4" />
                          {expense.date}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge
                          variant="secondary"
                          className={statusLabels[expense.status].className}
                        >
                          {statusLabels[expense.status].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {expense.source === 'manual' && (
                              <DropdownMenuItem onClick={() => handleEditExpense(expense)}>
                                Redaktə et
                              </DropdownMenuItem>
                            )}
                            {expense.source === 'manual' && expense.status !== 'approved' && (
                              <DropdownMenuItem onClick={() => void handleApproveExpense(expense.id)}>
                                Təsdiq Et
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {expense.source === 'manual' && (
                              <DropdownMenuItem className="text-destructive" onClick={() => void handleDeleteExpense(expense.id)}>
                                Sil
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
