import { mutateStore, readStore, type StoreData } from '@/lib/backend/db'
import { listCustomers } from '@/lib/backend/core'
import { addNotification } from '@/lib/backend/notifications-store'
import type {
  CurrencyRateRecord,
  DocumentRecord,
  ExpenseRecord,
  ExpenseStatus,
  InvoiceRecord,
  InvoiceStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  PaymentType,
  QuoteRecord,
  QuoteStatus,
  SupplierContractRecord,
  SupplierRateRecord,
  SupplierRecord,
  TaskPriority,
  TaskRecord,
  TaskStatus,
  VisaApplicationRecord,
  VisaStatus,
} from '@/lib/backend/types'

export const mutablePageDataKeys = [
  'expenses',
  'exchange-rates',
  'quotes',
  'invoices',
  'payments',
  'suppliers',
  'supplier-contracts',
  'supplier-rates',
  'tasks',
  'visa',
  'documents',
] as const

export type MutablePageDataKey = (typeof mutablePageDataKeys)[number]

type MutablePageDataRecord =
  | QuoteRecord
  | ExpenseRecord
  | CurrencyRateRecord
  | InvoiceRecord
  | PaymentRecord
  | SupplierRecord
  | SupplierContractRecord
  | SupplierRateRecord
  | TaskRecord
  | VisaApplicationRecord
  | DocumentRecord

function nowDate() {
  return new Date().toISOString().slice(0, 10)
}

function nowDateTime() {
  return new Date().toISOString()
}

function startOfToday() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function requireRecord(value: unknown) {
  if (!isRecord(value)) {
    throw new Error('Keçərsiz məlumat göndərildi')
  }

  return value
}

function requireString(payload: Record<string, unknown>, key: string, label: string) {
  const value = payload[key]
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} tələb olunur`)
  }
  return value.trim()
}

function optionalString(payload: Record<string, unknown>, key: string, fallback = '') {
  const value = payload[key]
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback
}

function optionalNullableString(payload: Record<string, unknown>, key: string) {
  const value = payload[key]
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function optionalNullableNumber(payload: Record<string, unknown>, key: string) {
  const value = payload[key]

  if (value === undefined || value === null || value === '') {
    return null
  }

  const parsed = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error(`${key} düzgün formatda deyil`)
  }

  return parsed
}

function numberValue(payload: Record<string, unknown>, key: string, label: string) {
  const rawValue = payload[key]
  const value = typeof rawValue === 'number' ? rawValue : Number(rawValue)
  if (!Number.isFinite(value)) {
    throw new Error(`${label} düzgün formatda deyil`)
  }
  return value
}

function integerValue(payload: Record<string, unknown>, key: string, label: string) {
  return Math.trunc(numberValue(payload, key, label))
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function extractTrailingNumber(value: string) {
  const match = value.match(/(\d+)(?!.*\d)/)
  return match ? Number(match[1]) : 0
}

function sortByDateDesc<T>(items: T[], getDate: (item: T) => string, getId?: (item: T) => string | number) {
  return [...items].sort((a, b) => {
    const dateDiff = new Date(getDate(b)).getTime() - new Date(getDate(a)).getTime()
    if (dateDiff !== 0) return dateDiff

    if (!getId) return 0

    const aId = getId(a)
    const bId = getId(b)
    const normalizedA = typeof aId === 'number' ? aId : extractTrailingNumber(aId)
    const normalizedB = typeof bId === 'number' ? bId : extractTrailingNumber(bId)
    return normalizedB - normalizedA
  })
}

function buildQuoteId(store: StoreData) {
  return `Q-${new Date().getFullYear()}-${String(store.meta.nextQuoteId++).padStart(3, '0')}`
}

function buildExpenseId(store: StoreData) {
  return `EXP-${String(store.meta.nextExpenseId++).padStart(3, '0')}`
}

function buildInvoiceId(store: StoreData) {
  return `INV-${new Date().getFullYear()}-${String(store.meta.nextInvoiceId++).padStart(3, '0')}`
}

function buildPaymentId(store: StoreData) {
  return `PAY-${String(store.meta.nextPaymentId++).padStart(3, '0')}`
}

function buildSupplierId(store: StoreData) {
  return `SUP-${String(store.meta.nextSupplierId++).padStart(3, '0')}`
}

function buildSupplierContractId(store: StoreData) {
  return `CTR-${String(store.meta.nextSupplierContractId++).padStart(3, '0')}`
}

function buildVisaId(store: StoreData) {
  return `VIS-${String(store.meta.nextVisaId++).padStart(3, '0')}`
}

function getCompletedPaymentNet(invoiceId: string, payments: PaymentRecord[]) {
  return payments.reduce((sum, payment) => {
    if (payment.invoice !== invoiceId || payment.status !== 'completed') {
      return sum
    }

    return sum + (payment.type === 'refund' ? -payment.amount : payment.amount)
  }, 0)
}

function applyInvoiceDerivedValues(invoice: InvoiceRecord, paymentNet?: number) {
  const paidValue = paymentNet === undefined ? invoice.paid : paymentNet
  invoice.paid = clamp(paidValue, 0, invoice.amount)

  if (invoice.status === 'cancelled') {
    return invoice
  }

  if (invoice.paid >= invoice.amount) {
    invoice.status = 'paid'
    return invoice
  }

  if (invoice.paid > 0) {
    invoice.status = 'partial'
    return invoice
  }

  invoice.status = new Date(invoice.dueDate) < startOfToday() ? 'overdue' : 'pending'
  return invoice
}

function recalculateInvoiceFromPayments(store: StoreData, invoiceId: string) {
  const invoice = store.invoices.find((item) => item.id === invoiceId)
  if (!invoice) {
    return null
  }

  return applyInvoiceDerivedValues(invoice, getCompletedPaymentNet(invoiceId, store.payments))
}

function normalizeQuoteStatus(quote: QuoteRecord): QuoteStatus {
  if (quote.status === 'accepted' || quote.status === 'rejected') {
    return quote.status
  }

  if (new Date(quote.validUntil) < startOfToday()) {
    return 'expired'
  }

  return quote.status === 'expired' ? 'draft' : quote.status
}

function normalizeQuoteRecord(quote: QuoteRecord): QuoteRecord {
  return {
    ...quote,
    status: normalizeQuoteStatus(quote),
    customerId: quote.customerId ?? null,
    customerEmail: quote.customerEmail ?? null,
    customerGmail: quote.customerGmail ?? null,
    customerPhone: quote.customerPhone ?? null,
    packageId: quote.packageId ?? null,
    packageName: quote.packageName ?? null,
    message: quote.message ?? null,
    lastSentAt: quote.lastSentAt ?? null,
    lastSentStatus: quote.lastSentStatus ?? null,
  }
}

function getQuoteRecipient(quote: QuoteRecord) {
  return quote.customerGmail ?? quote.customerEmail ?? null
}

function getQuotePhone(quote: QuoteRecord) {
  if (quote.customerPhone?.trim()) {
    return quote.customerPhone.trim()
  }

  if (quote.customerId) {
    const customer = listCustomers().find((item) => item.id === quote.customerId)
    return customer?.phone?.trim() ?? null
  }

  return null
}

function buildQuoteMessage(quote: QuoteRecord) {
  const packageLabel = quote.packageName ? ` Paket: ${quote.packageName}.` : ''
  return `Hörmətli ${quote.customer}, ${quote.title} təklifiniz hazırdır.${packageLabel} Məbləğ: ${quote.amount.toLocaleString('az-AZ')} AZN. Etibarlılıq tarixi: ${quote.validUntil}.`
}

function normalizeWhatsappNumber(value: string) {
  return value.replace(/[^\d]/g, '')
}

function buildGmailComposeUrl(to: string, subject: string, body: string) {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to,
    su: subject,
    body,
  })
  return `https://mail.google.com/mail/?${params.toString()}`
}

function buildWhatsappUrl(phone: string, text: string) {
  const normalizedPhone = normalizeWhatsappNumber(phone)
  const params = new URLSearchParams({ text })
  return `https://wa.me/${normalizedPhone}?${params.toString()}`
}

function normalizeInvoiceRecord(invoice: InvoiceRecord): InvoiceRecord {
  const draft = { ...invoice }
  return applyInvoiceDerivedValues(draft)
}

function normalizeVisaProgress(record: VisaApplicationRecord) {
  if (record.status === 'approved' || record.status === 'rejected') {
    return 100
  }

  const required = Math.max(1, record.documents.required)
  const base = Math.round((record.documents.submitted / required) * 100)

  if (record.status === 'submitted') {
    return Math.max(base, 80)
  }

  if (record.status === 'processing') {
    return Math.max(base, 60)
  }

  return clamp(base, 0, 100)
}

function normalizeVisaRecord(record: VisaApplicationRecord): VisaApplicationRecord {
  return {
    ...record,
    progress: normalizeVisaProgress(record),
    documents: {
      submitted: Math.max(0, record.documents.submitted),
      required: Math.max(record.documents.submitted, record.documents.required),
    },
  }
}

function buildSuppliersView(store: StoreData) {
  return [...store.suppliers]
    .map((supplier) => ({
      ...supplier,
      activeContracts: store.supplierContracts.filter(
        (contract) => contract.supplier === supplier.name && contract.status !== 'expired',
      ).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'az'))
}

function parsePaymentMethod(value: string): PaymentMethod {
  if (value === 'cash' || value === 'transfer') {
    return value
  }
  return 'card'
}

function parsePaymentType(value: string): PaymentType {
  return value === 'refund' ? 'refund' : 'income'
}

function parsePaymentStatus(value: string): PaymentStatus {
  if (value === 'pending' || value === 'failed') {
    return value
  }
  return 'completed'
}

function parseTaskPriority(value: string): TaskPriority {
  if (value === 'high' || value === 'low') {
    return value
  }
  return 'medium'
}

function parseTaskStatus(value: string): TaskStatus {
  if (value === 'in_progress' || value === 'done') {
    return value
  }
  return 'todo'
}

function parseVisaStatus(value: string): VisaStatus {
  if (value === 'submitted' || value === 'processing' || value === 'approved' || value === 'rejected') {
    return value
  }
  return 'pending_docs'
}

function parseInvoiceStatus(value: string): InvoiceStatus {
  if (value === 'cancelled') {
    return value
  }
  if (value === 'paid' || value === 'partial' || value === 'overdue') {
    return value
  }
  return 'pending'
}

function parseExpenseStatus(value: string): ExpenseStatus {
  if (value === 'approved' || value === 'rejected') {
    return value
  }
  return 'pending'
}

function findItemByKey(store: StoreData, key: MutablePageDataKey, id: string) {
  switch (key) {
    case 'expenses':
      return store.expenses.find((item) => item.id === id) ?? null
    case 'exchange-rates':
      return store.currencyRates.find((item) => item.id === id) ?? null
    case 'quotes':
      return store.quotes.find((item) => item.id === id) ?? null
    case 'invoices':
      return store.invoices.find((item) => item.id === id) ?? null
    case 'payments':
      return store.payments.find((item) => item.id === id) ?? null
    case 'suppliers':
      return buildSuppliersView(store).find((item) => item.id === id) ?? null
    case 'supplier-contracts':
      return store.supplierContracts.find((item) => item.id === id) ?? null
    case 'supplier-rates': {
      const numericId = Number(id)
      return store.supplierRates.find((item) => item.id === numericId) ?? null
    }
    case 'tasks': {
      const numericId = Number(id)
      return store.tasks.find((item) => item.id === numericId) ?? null
    }
    case 'visa':
      return store.visaApplications.find((item) => item.id === id) ?? null
    case 'documents': {
      const numericId = Number(id)
      return store.documents.find((item) => item.id === numericId) ?? null
    }
  }
}

export function isMutablePageDataKey(key: string): key is MutablePageDataKey {
  return mutablePageDataKeys.includes(key as MutablePageDataKey)
}

export function listMutablePageData(key: MutablePageDataKey) {
  const store = readStore()

  switch (key) {
    case 'expenses':
      return sortByDateDesc(store.expenses, (item) => item.date, (item) => item.id)
    case 'exchange-rates':
      return [...store.currencyRates].sort((a, b) => a.code.localeCompare(b.code, 'az'))
    case 'quotes':
      return sortByDateDesc(store.quotes.map(normalizeQuoteRecord), (item) => item.createdAt, (item) => item.id)
    case 'invoices':
      return sortByDateDesc(store.invoices.map(normalizeInvoiceRecord), (item) => item.createdAt, (item) => item.id)
    case 'payments':
      return sortByDateDesc(store.payments, (item) => item.date, (item) => item.id)
    case 'suppliers':
      return buildSuppliersView(store)
    case 'supplier-contracts':
      return sortByDateDesc(store.supplierContracts, (item) => item.endDate, (item) => item.id)
    case 'supplier-rates':
      return [...store.supplierRates].sort((a, b) => {
        const hotelDiff = a.hotel.localeCompare(b.hotel, 'az')
        if (hotelDiff !== 0) return hotelDiff
        return a.roomType.localeCompare(b.roomType, 'az')
      })
    case 'tasks':
      return [...store.tasks].sort((a, b) => {
        const dateDiff = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        return dateDiff !== 0 ? dateDiff : a.id - b.id
      })
    case 'visa':
      return sortByDateDesc(store.visaApplications.map(normalizeVisaRecord), (item) => item.submittedDate, (item) => item.id)
    case 'documents':
      return sortByDateDesc(store.documents, (item) => item.uploadedAt, (item) => item.id)
  }
}

export function getMutablePageDataItem(key: MutablePageDataKey, id: string) {
  const store = readStore()
  const item = findItemByKey(store, key, id)

  if (!item) {
    return null
  }

  if (key === 'quotes') return normalizeQuoteRecord(item as QuoteRecord)
  if (key === 'invoices') return normalizeInvoiceRecord(item as InvoiceRecord)
  if (key === 'visa') return normalizeVisaRecord(item as VisaApplicationRecord)

  return item
}

export function createMutablePageDataItem(key: MutablePageDataKey, payload: unknown) {
  const body = requireRecord(payload)

  return mutateStore((store) => {
    switch (key) {
      case 'expenses': {
        const currency = optionalString(body, 'currency', 'AZN').toUpperCase()
        const exchangeRate = Math.max(0.000001, numberValue(body, 'exchangeRate', 'Məzənnə'))
        const originalAmount = Math.max(0, numberValue(body, 'originalAmount', 'Orijinal məbləğ'))
        const expense: ExpenseRecord = {
          id: buildExpenseId(store),
          description: requireString(body, 'description', 'Təsvir'),
          category: optionalString(body, 'category', 'other') as ExpenseRecord['category'],
          amount: Math.max(0, numberValue(body, 'amount', 'AZN məbləği')),
          currency,
          originalAmount,
          exchangeRate,
          date: requireString(body, 'date', 'Tarix'),
          booking: optionalString(body, 'booking', ''),
          supplier: requireString(body, 'supplier', 'Təchizatçı'),
          status: parseExpenseStatus(optionalString(body, 'status', 'pending')),
          notes: optionalNullableString(body, 'notes'),
          createdAt: optionalString(body, 'createdAt', nowDate()),
        }
        store.expenses.push(expense)
        return expense
      }
      case 'exchange-rates': {
        const code = requireString(body, 'code', 'Kod').toUpperCase()
        const rateToAZN = Math.max(0.000001, numberValue(body, 'rateToAZN', 'AZN məzənnəsi'))
        const rate: CurrencyRateRecord = {
          id: code,
          code,
          name: requireString(body, 'name', 'Valyuta adı'),
          symbol: optionalString(body, 'symbol', code),
          rateToAZN,
          inverseRate: Number((1 / rateToAZN).toFixed(6)),
          updatedAt: optionalString(body, 'updatedAt', nowDateTime()),
          source: optionalString(body, 'source', 'manual') === 'seeded' ? 'seeded' : 'manual',
        }

        const existingIndex = store.currencyRates.findIndex((item) => item.id === code)
        if (existingIndex >= 0) {
          store.currencyRates[existingIndex] = rate
        } else {
          store.currencyRates.push(rate)
        }
        return rate
      }
      case 'quotes': {
        const quote: QuoteRecord = {
          id: buildQuoteId(store),
          customer: requireString(body, 'customer', 'Müştəri'),
          title: requireString(body, 'title', 'Başlıq'),
          items: Math.max(1, integerValue(body, 'items', 'Element sayı')),
          amount: Math.max(0, numberValue(body, 'amount', 'Məbləğ')),
          validUntil: requireString(body, 'validUntil', 'Etibarlılıq tarixi'),
          status: body.status && typeof body.status === 'string' ? normalizeQuoteStatus({
            id: 'temp',
            customer: '',
            title: '',
            items: 1,
            amount: 0,
            validUntil: requireString(body, 'validUntil', 'Etibarlılıq tarixi'),
            status: body.status as QuoteStatus,
            createdAt: nowDate(),
          }) : 'draft',
          createdAt: optionalString(body, 'createdAt', nowDate()),
          customerId: optionalNullableNumber(body, 'customerId'),
          customerEmail: optionalNullableString(body, 'customerEmail'),
          customerGmail: optionalNullableString(body, 'customerGmail'),
          customerPhone: optionalNullableString(body, 'customerPhone'),
          packageId: optionalNullableNumber(body, 'packageId'),
          packageName: optionalNullableString(body, 'packageName'),
          message: optionalNullableString(body, 'message'),
          lastSentAt: optionalNullableString(body, 'lastSentAt'),
          lastSentStatus: optionalNullableString(body, 'lastSentStatus'),
        }
        store.quotes.push(quote)
        return normalizeQuoteRecord(quote)
      }
      case 'invoices': {
        const invoice: InvoiceRecord = {
          id: buildInvoiceId(store),
          customer: requireString(body, 'customer', 'Müştəri'),
          booking: requireString(body, 'booking', 'Rezervasiya nömrəsi'),
          amount: Math.max(0, numberValue(body, 'amount', 'Məbləğ')),
          paid: Math.max(0, numberValue(body, 'paid', 'Ödənilən məbləğ')),
          dueDate: requireString(body, 'dueDate', 'Son tarix'),
          status: parseInvoiceStatus(optionalString(body, 'status', 'pending')),
          createdAt: optionalString(body, 'createdAt', nowDate()),
        }
        applyInvoiceDerivedValues(invoice)
        store.invoices.push(invoice)
        recalculateInvoiceFromPayments(store, invoice.id)
        return normalizeInvoiceRecord(invoice)
      }
      case 'payments': {
        const invoiceId = requireString(body, 'invoice', 'Faktura')
        const existingInvoice = store.invoices.find((item) => item.id === invoiceId)
        const payment: PaymentRecord = {
          id: buildPaymentId(store),
          invoice: invoiceId,
          customer: optionalString(body, 'customer', existingInvoice?.customer ?? ''),
          amount: Math.max(0, numberValue(body, 'amount', 'Məbləğ')),
          method: parsePaymentMethod(optionalString(body, 'method', 'card')),
          type: parsePaymentType(optionalString(body, 'type', 'income')),
          status: parsePaymentStatus(optionalString(body, 'status', 'completed')),
          date: optionalString(body, 'date', nowDateTime()),
        }

        if (!payment.customer) {
          throw new Error('Müştəri tələb olunur')
        }

        store.payments.push(payment)
        recalculateInvoiceFromPayments(store, payment.invoice)
        return payment
      }
      case 'suppliers': {
        const supplier: SupplierRecord = {
          id: buildSupplierId(store),
          name: requireString(body, 'name', 'Təchizatçı adı'),
          type: (optionalString(body, 'type', 'hotel') as SupplierRecord['type']),
          country: requireString(body, 'country', 'Ölkə'),
          email: requireString(body, 'email', 'E-poçt'),
          phone: requireString(body, 'phone', 'Telefon'),
          rating: clamp(numberValue(body, 'rating', 'Reytinq'), 0, 5),
          activeContracts: 0,
          totalBookings: Math.max(0, integerValue(body, 'totalBookings', 'Rezervasiya sayı')),
          status: optionalString(body, 'status', 'active') === 'inactive' ? 'inactive' : 'active',
        }
        store.suppliers.push(supplier)
        return supplier
      }
      case 'supplier-contracts': {
        const contract: SupplierContractRecord = {
          id: buildSupplierContractId(store),
          supplier: requireString(body, 'supplier', 'Təchizatçı'),
          title: requireString(body, 'title', 'Başlıq'),
          type: (optionalString(body, 'type', 'commission') as SupplierContractRecord['type']),
          startDate: requireString(body, 'startDate', 'Başlama tarixi'),
          endDate: requireString(body, 'endDate', 'Bitmə tarixi'),
          value: Math.max(0, numberValue(body, 'value', 'Dəyər')),
          commission: clamp(numberValue(body, 'commission', 'Kommissiya'), 0, 100),
          status: (optionalString(body, 'status', 'pending') as SupplierContractRecord['status']),
        }
        store.supplierContracts.push(contract)
        return contract
      }
      case 'supplier-rates': {
        const rate: SupplierRateRecord = {
          id: store.meta.nextSupplierRateId++,
          hotel: requireString(body, 'hotel', 'Otel'),
          roomType: requireString(body, 'roomType', 'Otaq tipi'),
          season: requireString(body, 'season', 'Sezon'),
          ourRate: Math.max(0, numberValue(body, 'ourRate', 'Bizim qiymət')),
          competitor1: Math.max(0, numberValue(body, 'competitor1', 'Rəqib 1')),
          competitor2: Math.max(0, numberValue(body, 'competitor2', 'Rəqib 2')),
          competitor3: Math.max(0, numberValue(body, 'competitor3', 'Rəqib 3')),
          commission: clamp(numberValue(body, 'commission', 'Kommissiya'), 0, 100),
        }
        store.supplierRates.push(rate)
        return rate
      }
      case 'tasks': {
        const task: TaskRecord = {
          id: store.meta.nextTaskId++,
          title: requireString(body, 'title', 'Tapşırıq adı'),
          description: requireString(body, 'description', 'Təsvir'),
          booking: requireString(body, 'booking', 'Rezervasiya'),
          assignee: requireString(body, 'assignee', 'İcraçı'),
          dueDate: requireString(body, 'dueDate', 'Son tarix'),
          priority: parseTaskPriority(optionalString(body, 'priority', 'medium')),
          status: parseTaskStatus(optionalString(body, 'status', 'todo')),
        }
        store.tasks.push(task)
        return task
      }
      case 'visa': {
        const requiredDocs = Math.max(1, integerValue(body, 'requiredDocuments', 'Tələb olunan sənəd sayı'))
        const submittedDocs = clamp(integerValue(body, 'submittedDocuments', 'Təqdim olunan sənəd sayı'), 0, requiredDocs)
        const application: VisaApplicationRecord = {
          id: buildVisaId(store),
          customer: requireString(body, 'customer', 'Müştəri'),
          country: requireString(body, 'country', 'Ölkə'),
          type: requireString(body, 'type', 'Viza tipi'),
          submittedDate: optionalString(body, 'submittedDate', nowDate()),
          appointmentDate: optionalNullableString(body, 'appointmentDate'),
          status: parseVisaStatus(optionalString(body, 'status', 'pending_docs')),
          progress: 0,
          documents: {
            submitted: submittedDocs,
            required: requiredDocs,
          },
        }
        const normalized = normalizeVisaRecord(application)
        store.visaApplications.push(normalized)
        return normalized
      }
      case 'documents': {
        const document: DocumentRecord = {
          id: store.meta.nextDocumentId++,
          name: requireString(body, 'name', 'Sənəd adı'),
          type: (optionalString(body, 'type', 'other') as DocumentRecord['type']),
          booking: requireString(body, 'booking', 'Rezervasiya'),
          customer: requireString(body, 'customer', 'Müştəri'),
          size: requireString(body, 'size', 'Ölçü'),
          uploadedAt: optionalString(body, 'uploadedAt', nowDateTime()),
          uploadedBy: requireString(body, 'uploadedBy', 'Yükləyən şəxs'),
          fileName: optionalString(body, 'fileName'),
          fileDataUrl: optionalString(body, 'fileDataUrl'),
        }
        store.documents.push(document)
        return document
      }
    }
  })
}

export function updateMutablePageDataItem(key: MutablePageDataKey, id: string, payload: unknown) {
  const body = requireRecord(payload)

  return mutateStore((store) => {
    switch (key) {
      case 'expenses': {
        const expense = store.expenses.find((item) => item.id === id)
        if (!expense) return null

        expense.description = optionalString(body, 'description', expense.description)
        expense.category = body.category && typeof body.category === 'string' ? body.category as ExpenseRecord['category'] : expense.category
        expense.amount = body.amount === undefined ? expense.amount : Math.max(0, numberValue(body, 'amount', 'AZN məbləği'))
        expense.currency = body.currency && typeof body.currency === 'string' ? body.currency.toUpperCase() : expense.currency
        expense.originalAmount = body.originalAmount === undefined ? expense.originalAmount : Math.max(0, numberValue(body, 'originalAmount', 'Orijinal məbləğ'))
        expense.exchangeRate = body.exchangeRate === undefined ? expense.exchangeRate : Math.max(0.000001, numberValue(body, 'exchangeRate', 'Məzənnə'))
        expense.date = optionalString(body, 'date', expense.date)
        expense.booking = optionalString(body, 'booking', expense.booking)
        expense.supplier = optionalString(body, 'supplier', expense.supplier)
        expense.status = body.status && typeof body.status === 'string' ? parseExpenseStatus(body.status) : expense.status
        if (body.notes !== undefined) {
          expense.notes = optionalNullableString(body, 'notes')
        }
        return expense
      }
      case 'exchange-rates': {
        const rate = store.currencyRates.find((item) => item.id === id)
        if (!rate) return null

        rate.name = optionalString(body, 'name', rate.name)
        rate.symbol = optionalString(body, 'symbol', rate.symbol)
        if (body.rateToAZN !== undefined) {
          rate.rateToAZN = Math.max(0.000001, numberValue(body, 'rateToAZN', 'AZN məzənnəsi'))
          rate.inverseRate = Number((1 / rate.rateToAZN).toFixed(6))
        }
        rate.updatedAt = optionalString(body, 'updatedAt', nowDateTime())
        rate.source = body.source === 'seeded' ? 'seeded' : 'manual'
        return rate
      }
      case 'quotes': {
        const quote = store.quotes.find((item) => item.id === id)
        if (!quote) return null

        quote.customer = optionalString(body, 'customer', quote.customer)
        quote.title = optionalString(body, 'title', quote.title)
        quote.items = body.items === undefined ? quote.items : Math.max(1, integerValue(body, 'items', 'Element sayı'))
        quote.amount = body.amount === undefined ? quote.amount : Math.max(0, numberValue(body, 'amount', 'Məbləğ'))
        quote.validUntil = optionalString(body, 'validUntil', quote.validUntil)
        quote.status = body.status && typeof body.status === 'string' ? (body.status as QuoteStatus) : quote.status
        if (body.customerId !== undefined) {
          quote.customerId = optionalNullableNumber(body, 'customerId')
        }
        if (body.customerEmail !== undefined) {
          quote.customerEmail = optionalNullableString(body, 'customerEmail')
        }
        if (body.customerGmail !== undefined) {
          quote.customerGmail = optionalNullableString(body, 'customerGmail')
        }
        if (body.customerPhone !== undefined) {
          quote.customerPhone = optionalNullableString(body, 'customerPhone')
        }
        if (body.packageId !== undefined) {
          quote.packageId = optionalNullableNumber(body, 'packageId')
        }
        if (body.packageName !== undefined) {
          quote.packageName = optionalNullableString(body, 'packageName')
        }
        if (body.message !== undefined) {
          quote.message = optionalNullableString(body, 'message')
        }
        if (body.lastSentAt !== undefined) {
          quote.lastSentAt = optionalNullableString(body, 'lastSentAt')
        }
        if (body.lastSentStatus !== undefined) {
          quote.lastSentStatus = optionalNullableString(body, 'lastSentStatus')
        }
        return normalizeQuoteRecord(quote)
      }
      case 'invoices': {
        const invoice = store.invoices.find((item) => item.id === id)
        if (!invoice) return null

        invoice.customer = optionalString(body, 'customer', invoice.customer)
        invoice.booking = optionalString(body, 'booking', invoice.booking)
        invoice.amount = body.amount === undefined ? invoice.amount : Math.max(0, numberValue(body, 'amount', 'Məbləğ'))
        invoice.paid = body.paid === undefined ? invoice.paid : Math.max(0, numberValue(body, 'paid', 'Ödənilən məbləğ'))
        invoice.dueDate = optionalString(body, 'dueDate', invoice.dueDate)
        if (body.status !== undefined && typeof body.status === 'string') {
          invoice.status = parseInvoiceStatus(body.status)
        }
        applyInvoiceDerivedValues(invoice)
        recalculateInvoiceFromPayments(store, invoice.id)
        return normalizeInvoiceRecord(invoice)
      }
      case 'payments': {
        const payment = store.payments.find((item) => item.id === id)
        if (!payment) return null

        const previousInvoiceId = payment.invoice
        payment.invoice = optionalString(body, 'invoice', payment.invoice)
        const linkedInvoice = store.invoices.find((item) => item.id === payment.invoice)
        payment.customer = optionalString(body, 'customer', linkedInvoice?.customer ?? payment.customer)
        payment.amount = body.amount === undefined ? payment.amount : Math.max(0, numberValue(body, 'amount', 'Məbləğ'))
        payment.method = body.method && typeof body.method === 'string' ? parsePaymentMethod(body.method) : payment.method
        payment.type = body.type && typeof body.type === 'string' ? parsePaymentType(body.type) : payment.type
        payment.status = body.status && typeof body.status === 'string' ? parsePaymentStatus(body.status) : payment.status
        payment.date = optionalString(body, 'date', payment.date)

        recalculateInvoiceFromPayments(store, previousInvoiceId)
        if (payment.invoice !== previousInvoiceId) {
          recalculateInvoiceFromPayments(store, payment.invoice)
        } else {
          recalculateInvoiceFromPayments(store, previousInvoiceId)
        }
        return payment
      }
      case 'suppliers': {
        const supplier = store.suppliers.find((item) => item.id === id)
        if (!supplier) return null

        const previousName = supplier.name
        supplier.name = optionalString(body, 'name', supplier.name)
        supplier.type = body.type && typeof body.type === 'string' ? (body.type as SupplierRecord['type']) : supplier.type
        supplier.country = optionalString(body, 'country', supplier.country)
        supplier.email = optionalString(body, 'email', supplier.email)
        supplier.phone = optionalString(body, 'phone', supplier.phone)
        supplier.rating = body.rating === undefined ? supplier.rating : clamp(numberValue(body, 'rating', 'Reytinq'), 0, 5)
        supplier.totalBookings = body.totalBookings === undefined ? supplier.totalBookings : Math.max(0, integerValue(body, 'totalBookings', 'Rezervasiya sayı'))
        supplier.status = optionalString(body, 'status', supplier.status) === 'inactive' ? 'inactive' : 'active'

        if (supplier.name !== previousName) {
          store.supplierContracts.forEach((contract) => {
            if (contract.supplier === previousName) {
              contract.supplier = supplier.name
            }
          })
        }

        return buildSuppliersView(store).find((item) => item.id === id) ?? supplier
      }
      case 'supplier-contracts': {
        const contract = store.supplierContracts.find((item) => item.id === id)
        if (!contract) return null

        contract.supplier = optionalString(body, 'supplier', contract.supplier)
        contract.title = optionalString(body, 'title', contract.title)
        contract.type = body.type && typeof body.type === 'string' ? (body.type as SupplierContractRecord['type']) : contract.type
        contract.startDate = optionalString(body, 'startDate', contract.startDate)
        contract.endDate = optionalString(body, 'endDate', contract.endDate)
        contract.value = body.value === undefined ? contract.value : Math.max(0, numberValue(body, 'value', 'Dəyər'))
        contract.commission = body.commission === undefined ? contract.commission : clamp(numberValue(body, 'commission', 'Kommissiya'), 0, 100)
        contract.status = body.status && typeof body.status === 'string' ? (body.status as SupplierContractRecord['status']) : contract.status
        return contract
      }
      case 'supplier-rates': {
        const rate = store.supplierRates.find((item) => item.id === Number(id))
        if (!rate) return null

        rate.hotel = optionalString(body, 'hotel', rate.hotel)
        rate.roomType = optionalString(body, 'roomType', rate.roomType)
        rate.season = optionalString(body, 'season', rate.season)
        rate.ourRate = body.ourRate === undefined ? rate.ourRate : Math.max(0, numberValue(body, 'ourRate', 'Bizim qiymət'))
        rate.competitor1 = body.competitor1 === undefined ? rate.competitor1 : Math.max(0, numberValue(body, 'competitor1', 'Rəqib 1'))
        rate.competitor2 = body.competitor2 === undefined ? rate.competitor2 : Math.max(0, numberValue(body, 'competitor2', 'Rəqib 2'))
        rate.competitor3 = body.competitor3 === undefined ? rate.competitor3 : Math.max(0, numberValue(body, 'competitor3', 'Rəqib 3'))
        rate.commission = body.commission === undefined ? rate.commission : clamp(numberValue(body, 'commission', 'Kommissiya'), 0, 100)
        return rate
      }
      case 'tasks': {
        const task = store.tasks.find((item) => item.id === Number(id))
        if (!task) return null

        task.title = optionalString(body, 'title', task.title)
        task.description = optionalString(body, 'description', task.description)
        task.booking = optionalString(body, 'booking', task.booking)
        task.assignee = optionalString(body, 'assignee', task.assignee)
        task.dueDate = optionalString(body, 'dueDate', task.dueDate)
        task.priority = body.priority && typeof body.priority === 'string' ? parseTaskPriority(body.priority) : task.priority
        task.status = body.status && typeof body.status === 'string' ? parseTaskStatus(body.status) : task.status
        return task
      }
      case 'visa': {
        const application = store.visaApplications.find((item) => item.id === id)
        if (!application) return null

        application.customer = optionalString(body, 'customer', application.customer)
        application.country = optionalString(body, 'country', application.country)
        application.type = optionalString(body, 'type', application.type)
        application.submittedDate = optionalString(body, 'submittedDate', application.submittedDate)
        application.appointmentDate = body.appointmentDate === undefined ? application.appointmentDate : optionalNullableString(body, 'appointmentDate')
        application.status = body.status && typeof body.status === 'string' ? parseVisaStatus(body.status) : application.status
        if (body.requiredDocuments !== undefined) {
          application.documents.required = Math.max(1, integerValue(body, 'requiredDocuments', 'Tələb olunan sənəd sayı'))
        }
        if (body.submittedDocuments !== undefined) {
          application.documents.submitted = clamp(
            integerValue(body, 'submittedDocuments', 'Təqdim olunan sənəd sayı'),
            0,
            application.documents.required,
          )
        }
        const normalized = normalizeVisaRecord(application)
        Object.assign(application, normalized)
        return application
      }
      case 'documents': {
        const document = store.documents.find((item) => item.id === Number(id))
        if (!document) return null

        document.name = optionalString(body, 'name', document.name)
        document.type = body.type && typeof body.type === 'string' ? (body.type as DocumentRecord['type']) : document.type
        document.booking = optionalString(body, 'booking', document.booking)
        document.customer = optionalString(body, 'customer', document.customer)
        document.size = optionalString(body, 'size', document.size)
        document.uploadedAt = optionalString(body, 'uploadedAt', document.uploadedAt)
        document.uploadedBy = optionalString(body, 'uploadedBy', document.uploadedBy)
        return document
      }
    }
  })
}

export function deleteMutablePageDataItem(key: MutablePageDataKey, id: string) {
  return mutateStore((store) => {
    switch (key) {
      case 'expenses': {
        const index = store.expenses.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.expenses.splice(index, 1)
        return true
      }
      case 'exchange-rates': {
        if (id === 'AZN') {
          throw new Error('AZN əsas valyutadır və silinə bilməz')
        }
        const index = store.currencyRates.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.currencyRates.splice(index, 1)
        return true
      }
      case 'quotes': {
        const index = store.quotes.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.quotes.splice(index, 1)
        return true
      }
      case 'invoices': {
        if (store.payments.some((payment) => payment.invoice === id)) {
          throw new Error('Bu faktura ilə bağlı ödəniş qeydləri var')
        }
        const index = store.invoices.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.invoices.splice(index, 1)
        return true
      }
      case 'payments': {
        const index = store.payments.findIndex((item) => item.id === id)
        if (index === -1) return false
        const invoiceId = store.payments[index].invoice
        store.payments.splice(index, 1)
        recalculateInvoiceFromPayments(store, invoiceId)
        return true
      }
      case 'suppliers': {
        const supplier = store.suppliers.find((item) => item.id === id)
        if (!supplier) return false
        if (store.supplierContracts.some((contract) => contract.supplier === supplier.name && contract.status !== 'expired')) {
          throw new Error('Aktiv müqaviləsi olan təchizatçı silinə bilməz')
        }
        store.suppliers = store.suppliers.filter((item) => item.id !== id)
        return true
      }
      case 'supplier-contracts': {
        const index = store.supplierContracts.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.supplierContracts.splice(index, 1)
        return true
      }
      case 'supplier-rates': {
        const numericId = Number(id)
        const index = store.supplierRates.findIndex((item) => item.id === numericId)
        if (index === -1) return false
        store.supplierRates.splice(index, 1)
        return true
      }
      case 'tasks': {
        const numericId = Number(id)
        const index = store.tasks.findIndex((item) => item.id === numericId)
        if (index === -1) return false
        store.tasks.splice(index, 1)
        return true
      }
      case 'visa': {
        const index = store.visaApplications.findIndex((item) => item.id === id)
        if (index === -1) return false
        store.visaApplications.splice(index, 1)
        return true
      }
      case 'documents': {
        const numericId = Number(id)
        const index = store.documents.findIndex((item) => item.id === numericId)
        if (index === -1) return false
        store.documents.splice(index, 1)
        return true
      }
    }
  })
}

export function duplicateQuote(id: string) {
  return mutateStore((store) => {
    const quote = store.quotes.find((item) => item.id === id)
    if (!quote) return null

    const duplicated: QuoteRecord = {
      ...quote,
      id: buildQuoteId(store),
      status: 'draft',
      createdAt: nowDate(),
      message: null,
      lastSentAt: null,
      lastSentStatus: null,
    }
    store.quotes.push(duplicated)
    return normalizeQuoteRecord(duplicated)
  })
}

export function sendQuote(
  id: string,
  options?: {
    channels?: string[]
    reminderAt?: string | null
    campaignName?: string | null
    senderEmail?: string | null
    senderWhatsappNumber?: string | null
  },
) {
  return mutateStore((store) => {
    const quote = store.quotes.find((item) => item.id === id)
    if (!quote) return null

    if (new Date(quote.validUntil) < startOfToday()) {
      throw new Error('Vaxtı keçmiş təklif göndərilə bilməz. Əvvəlcə etibarlılıq tarixini yeniləyin.')
    }

    const channels = options?.channels?.length ? options.channels : ['gmail']
    const recipient = getQuoteRecipient(quote)
    const recipientPhone = getQuotePhone(quote)
    const senderEmail = options?.senderEmail?.trim() || null
    const senderWhatsappNumber = options?.senderWhatsappNumber?.trim() || null
    const subject = `${quote.title} - qiymət təklifi`
    const message = buildQuoteMessage(quote)

    if (channels.includes('gmail') && !recipient) {
      throw new Error('Gmail göndərişi üçün müştərinin e-poçt ünvanı lazımdır')
    }

    if (channels.includes('whatsapp') && !recipientPhone) {
      throw new Error('WhatsApp göndərişi üçün müştərinin telefon nömrəsi lazımdır')
    }

    if (channels.includes('gmail') && !senderEmail) {
      throw new Error('Əvvəlcə Profil Ayarlarında CRM Gmail ünvanını qeyd edin')
    }

    if (channels.includes('whatsapp') && !senderWhatsappNumber) {
      throw new Error('Əvvəlcə Profil Ayarlarında CRM WhatsApp nömrəsini qeyd edin')
    }

    quote.status = 'sent'
    quote.message = message
    quote.lastSentAt = nowDateTime()
    quote.lastSentStatus = `prepared:${channels.join(',')}`

    if (options?.reminderAt) {
      addNotification({
        type: 'reminder',
        title: 'CRM xatırlatma planlandı',
        description: `${quote.customer} üçün ${options.reminderAt} tarixində xatırlatma quruldu`,
        time: 'indi',
        read: false,
      })
    }

    if (options?.campaignName) {
      addNotification({
        type: 'customer',
        title: 'Toplu kampaniya göndərildi',
        description: `${options.campaignName}: ${quote.customer}`,
        time: 'indi',
        read: false,
      })
    }

    addNotification({
      type: 'payment',
      title: 'Təklif göndərildi',
      description: `${quote.customer} üçün ${channels.join(', ')} kanalları ilə göndərildi`,
      time: 'indi',
      read: false,
    })

    return {
      quote: normalizeQuoteRecord(quote),
      delivery: channels.map((channel) => ({
        channel,
        recipient: channel === 'whatsapp' ? recipientPhone ?? '' : recipient ?? '',
        subject,
        message,
        status: 'prepared',
        url:
          channel === 'whatsapp'
            ? buildWhatsappUrl(recipientPhone ?? '', message)
            : buildGmailComposeUrl(recipient ?? '', subject, message),
      })),
    }
  })
}
