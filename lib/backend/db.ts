import fs from 'fs'
import path from 'path'
import {
  documentsSeed,
  invoicesSeed,
  paymentsSeed,
  quotesSeed,
  supplierContractsSeed,
  supplierRatesSeed,
  suppliersSeed,
  tasksSeed,
  visaApplicationsSeed,
} from '@/lib/backend/seed-data'
import type {
  CurrencyRateRecord,
  CustomerRecord,
  DocumentRecord,
  ExpenseRecord,
  InvoiceRecord,
  PackageItem,
  PackageRecord,
  PassengerRecord,
  PaymentRecord,
  QuoteRecord,
  SupplierContractRecord,
  SupplierRateRecord,
  SupplierRecord,
  TaskRecord,
  VisaApplicationRecord,
} from '@/lib/backend/types'

export type StoredBooking = {
  id: number
  booking_number: string
  customer_id: number | null
  package_id: number | null
  service_type: 'flight' | 'hotel' | 'transfer' | 'tour'
  destination: string
  booking_date: string
  amount: number
  status: 'confirmed' | 'pending' | 'processing' | 'cancelled'
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type StoreMeta = {
  nextCustomerId: number
  nextPackageId: number
  nextBookingId: number
  nextPassengerId: number
  nextQuoteId: number
  nextInvoiceId: number
  nextPaymentId: number
  nextExpenseId: number
  nextSupplierId: number
  nextSupplierContractId: number
  nextSupplierRateId: number
  nextTaskId: number
  nextVisaId: number
  nextDocumentId: number
}

export type StoreData = {
  meta: StoreMeta
  customers: CustomerRecord[]
  packages: PackageRecord[]
  bookings: StoredBooking[]
  passengers: PassengerRecord[]
  quotes: QuoteRecord[]
  invoices: InvoiceRecord[]
  payments: PaymentRecord[]
  expenses: ExpenseRecord[]
  currencyRates: CurrencyRateRecord[]
  suppliers: SupplierRecord[]
  supplierContracts: SupplierContractRecord[]
  supplierRates: SupplierRateRecord[]
  tasks: TaskRecord[]
  visaApplications: VisaApplicationRecord[]
  documents: DocumentRecord[]
}

function nowIso() {
  return new Date().toISOString()
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function getStorePath() {
  const dataDir = path.join(process.cwd(), 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  return path.join(dataDir, 'tour-erp-store.json')
}

function extractTrailingNumber(value: string) {
  const match = value.match(/(\d+)(?!.*\d)/)
  return match ? Number(match[1]) : 0
}

function getMaxNumericId<T>(items: T[], getId: (item: T) => number | string) {
  return items.reduce((max, item) => {
    const id = getId(item)
    const numericId = typeof id === 'number' ? id : extractTrailingNumber(id)
    return Math.max(max, numericId)
  }, 0)
}

function seedStore(): StoreData {
  const timestamp = nowIso()
  const packages: PackageRecord[] = [
    {
      id: 1,
      name: 'İstanbul Klassik 4 Gecə',
      description: 'İstanbul şəhər turu, uçuş və otel daxil paket',
      destination: 'İstanbul, Türkiyə',
      status: 'active',
      duration_nights: 4,
      min_people: 1,
      max_people: 6,
      total_cost: 980,
      total_price: 1450,
      items: [
        { id: '1', type: 'flight', title: 'Bakı - İstanbul Uçuşu', description: 'Gediş-dönüş, ekonom sinif', cost: 350, price: 450 },
        { id: '2', type: 'hotel', title: 'Hilton Istanbul', description: '4 gecə, 2 nəfərlik otaq', cost: 550, price: 820 },
        { id: '3', type: 'transfer', title: 'Hava limanı transferi', description: 'Gediş-dönüş transfer', cost: 80, price: 180 },
      ] satisfies PackageItem[],
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 2,
      name: 'Dubai Premium 5 Gecə',
      description: 'Dubai premium paket, otel və şəhər turu ilə',
      destination: 'Dubai, BƏƏ',
      status: 'active',
      duration_nights: 5,
      min_people: 1,
      max_people: 4,
      total_cost: 2050,
      total_price: 2890,
      items: [
        { id: '1', type: 'flight', title: 'Bakı - Dubai Uçuşu', description: 'Gediş-dönüş', cost: 680, price: 890 },
        { id: '2', type: 'hotel', title: 'JW Marriott Dubai', description: '5 gecə, deluxe otaq', cost: 1220, price: 1580 },
        { id: '3', type: 'activity', title: 'Şəhər turu', description: 'Dubai city tour', cost: 150, price: 420 },
      ] satisfies PackageItem[],
      created_at: timestamp,
      updated_at: timestamp,
    },
    {
      id: 3,
      name: 'Antalya All Inclusive 7 Gecə',
      description: 'Ailə üçün all inclusive yay tətili',
      destination: 'Antalya, Türkiyə',
      status: 'inactive',
      duration_nights: 7,
      min_people: 2,
      max_people: 8,
      total_cost: 1550,
      total_price: 2150,
      items: [
        { id: '1', type: 'flight', title: 'Bakı - Antalya Uçuşu', description: 'Gediş-dönüş', cost: 500, price: 650 },
        { id: '2', type: 'hotel', title: 'Rixos Premium', description: '7 gecə, all inclusive', cost: 970, price: 1250 },
        { id: '3', type: 'transfer', title: 'Airport shuttle', description: 'Qrup transferi', cost: 80, price: 250 },
      ] satisfies PackageItem[],
      created_at: timestamp,
      updated_at: timestamp,
    },
  ]

  const customers: CustomerRecord[] = [
    { id: 1, name: 'Əli Həsənov', email: 'ali.hasanov@email.com', phone: '+994 50 123 45 67', passport_number: 'AZE123456', birth_date: '1988-03-15', address: 'Bakı, Azərbaycan', status: 'active', created_at: timestamp, updated_at: timestamp },
    { id: 2, name: 'Leyla Məmmədova', email: 'leyla.m@email.com', phone: '+994 55 234 56 78', passport_number: 'AZE234567', birth_date: '1991-06-22', address: 'Bakı, Azərbaycan', status: 'active', created_at: timestamp, updated_at: timestamp },
    { id: 3, name: 'Orxan Quliyev', email: 'orxan.q@email.com', phone: '+994 70 345 67 89', passport_number: 'AZE345678', birth_date: '1986-11-05', address: 'Sumqayıt, Azərbaycan', status: 'active', created_at: timestamp, updated_at: timestamp },
    { id: 4, name: 'Nigar Əliyeva', email: 'nigar.a@email.com', phone: '+994 51 456 78 90', passport_number: 'AZE456789', birth_date: '1993-09-09', address: 'Gəncə, Azərbaycan', status: 'active', created_at: timestamp, updated_at: timestamp },
    { id: 5, name: 'Tural Hüseynov', email: 'tural.h@email.com', phone: '+994 77 567 89 01', passport_number: 'AZE567890', birth_date: '1989-02-18', address: 'Şəki, Azərbaycan', status: 'inactive', created_at: timestamp, updated_at: timestamp },
    { id: 6, name: 'AzərTur MMC', email: 'info@azertur.az', phone: '+994 12 498 00 00', passport_number: null, birth_date: null, address: 'Bakı, Azərbaycan', status: 'active', created_at: timestamp, updated_at: timestamp },
  ]

  const bookings: StoredBooking[] = [
    { id: 1, booking_number: 'BK-2024-001', customer_id: 1, package_id: 1, service_type: 'flight', destination: 'İstanbul, Türkiyə', booking_date: '2024-01-15', amount: 1250, status: 'confirmed', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 2, booking_number: 'BK-2024-002', customer_id: 2, package_id: 2, service_type: 'hotel', destination: 'Dubai, BƏƏ', booking_date: '2024-01-18', amount: 3500, status: 'pending', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 3, booking_number: 'BK-2024-003', customer_id: 3, package_id: null, service_type: 'tour', destination: 'Roma, İtaliya', booking_date: '2024-01-20', amount: 2800, status: 'confirmed', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 4, booking_number: 'BK-2024-004', customer_id: 4, package_id: null, service_type: 'transfer', destination: 'Paris, Fransa', booking_date: '2024-01-22', amount: 4200, status: 'processing', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 5, booking_number: 'BK-2024-005', customer_id: 5, package_id: null, service_type: 'flight', destination: 'Tbilisi, Gürcüstan', booking_date: '2024-01-25', amount: 450, status: 'confirmed', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 6, booking_number: 'BK-2024-0542', customer_id: 6, package_id: 1, service_type: 'tour', destination: 'İstanbul, Türkiyə', booking_date: '2024-05-15', amount: 2450, status: 'pending', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 7, booking_number: 'BK-2024-0538', customer_id: 1, package_id: 2, service_type: 'tour', destination: 'Dubai, BƏƏ', booking_date: '2024-05-14', amount: 2890, status: 'confirmed', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
    { id: 8, booking_number: 'BK-2024-0534', customer_id: 4, package_id: 3, service_type: 'tour', destination: 'Antalya, Türkiyə', booking_date: '2024-05-13', amount: 2150, status: 'cancelled', metadata: { seeded: true }, created_at: timestamp, updated_at: timestamp },
  ]

  const passengers: PassengerRecord[] = [
    { id: 1, booking_id: 1, name: 'Əli Həsənov', passport_number: 'AZE123456', birth_date: '1988-03-15', created_at: timestamp, updated_at: timestamp },
    { id: 2, booking_id: 2, name: 'Leyla Məmmədova', passport_number: 'AZE234567', birth_date: '1991-06-22', created_at: timestamp, updated_at: timestamp },
    { id: 3, booking_id: 3, name: 'Orxan Quliyev', passport_number: 'AZE345678', birth_date: '1986-11-05', created_at: timestamp, updated_at: timestamp },
    { id: 4, booking_id: 4, name: 'Nigar Əliyeva', passport_number: 'AZE456789', birth_date: '1993-09-09', created_at: timestamp, updated_at: timestamp },
    { id: 5, booking_id: 5, name: 'Tural Hüseynov', passport_number: 'AZE567890', birth_date: '1989-02-18', created_at: timestamp, updated_at: timestamp },
    { id: 6, booking_id: 6, name: 'AzərTur MMC nümayəndəsi', passport_number: 'CORP0001', birth_date: '1990-01-01', created_at: timestamp, updated_at: timestamp },
  ]

  const expenses: ExpenseRecord[] = [
    {
      id: 'EXP-001',
      description: 'Turkish Airlines - İstanbul qrup bileti',
      category: 'flights',
      amount: 8500,
      currency: 'AZN',
      originalAmount: 8500,
      exchangeRate: 1,
      date: '2024-05-15',
      booking: 'BK-2024-0542',
      supplier: 'Turkish Airlines',
      status: 'approved',
      notes: null,
      createdAt: timestamp,
    },
    {
      id: 'EXP-002',
      description: 'Hilton Istanbul - 5 gecə, 12 otaq',
      category: 'hotels',
      amount: 12400,
      currency: 'AZN',
      originalAmount: 12400,
      exchangeRate: 1,
      date: '2024-05-14',
      booking: 'BK-2024-0542',
      supplier: 'Hilton Hotels',
      status: 'approved',
      notes: null,
      createdAt: timestamp,
    },
    {
      id: 'EXP-003',
      description: 'Hava limanı transferi - Dubai qrup',
      category: 'transport',
      amount: 1200,
      currency: 'AED',
      originalAmount: 700,
      exchangeRate: 1.7143,
      date: '2024-05-14',
      booking: 'BK-2024-0538',
      supplier: 'Dubai Transfer Co.',
      status: 'pending',
      notes: null,
      createdAt: timestamp,
    },
  ]

  const currencyRates: CurrencyRateRecord[] = [
    { id: 'AZN', code: 'AZN', name: 'Azərbaycan Manatı', symbol: '₼', rateToAZN: 1, inverseRate: 1, updatedAt: timestamp, source: 'seeded' },
    { id: 'USD', code: 'USD', name: 'ABŞ Dolları', symbol: '$', rateToAZN: 1.7, inverseRate: 0.588235, updatedAt: timestamp, source: 'seeded' },
    { id: 'EUR', code: 'EUR', name: 'Avro', symbol: '€', rateToAZN: 1.84, inverseRate: 0.543478, updatedAt: timestamp, source: 'seeded' },
    { id: 'AED', code: 'AED', name: 'BƏƏ Dirhəmi', symbol: 'AED', rateToAZN: 0.463, inverseRate: 2.159827, updatedAt: timestamp, source: 'seeded' },
    { id: 'GEL', code: 'GEL', name: 'Gürcü Larisi', symbol: '₾', rateToAZN: 0.62, inverseRate: 1.612903, updatedAt: timestamp, source: 'seeded' },
    { id: 'TRY', code: 'TRY', name: 'Türk Lirəsi', symbol: '₺', rateToAZN: 0.052, inverseRate: 19.230769, updatedAt: timestamp, source: 'seeded' },
    { id: 'SAR', code: 'SAR', name: 'Səudiyyə Riyalı', symbol: 'SAR', rateToAZN: 0.453, inverseRate: 2.207506, updatedAt: timestamp, source: 'seeded' },
    { id: 'GBP', code: 'GBP', name: 'İngilis Funtu', symbol: '£', rateToAZN: 2.15, inverseRate: 0.465116, updatedAt: timestamp, source: 'seeded' },
  ]

  return {
    meta: {
      nextCustomerId: 7,
      nextPackageId: 4,
      nextBookingId: 9,
      nextPassengerId: 7,
      nextQuoteId: 7,
      nextInvoiceId: 7,
      nextPaymentId: 7,
      nextExpenseId: 4,
      nextSupplierId: 8,
      nextSupplierContractId: 7,
      nextSupplierRateId: 7,
      nextTaskId: 7,
      nextVisaId: 6,
      nextDocumentId: 7,
    },
    customers,
    packages,
    bookings,
    passengers,
    quotes: clone(quotesSeed),
    invoices: clone(invoicesSeed),
    payments: clone(paymentsSeed),
    expenses,
    currencyRates,
    suppliers: clone(suppliersSeed),
    supplierContracts: clone(supplierContractsSeed),
    supplierRates: clone(supplierRatesSeed),
    tasks: clone(tasksSeed),
    visaApplications: clone(visaApplicationsSeed),
    documents: clone(documentsSeed),
  }
}

function normalizeStore(raw: Partial<StoreData>): StoreData {
  const seeded = seedStore()

  const store: StoreData = {
    meta: {
      ...seeded.meta,
      ...(raw.meta ?? {}),
    },
    customers: Array.isArray(raw.customers) ? raw.customers : seeded.customers,
    packages: Array.isArray(raw.packages) ? raw.packages : seeded.packages,
    bookings: Array.isArray(raw.bookings) ? raw.bookings : seeded.bookings,
    passengers: Array.isArray(raw.passengers) ? raw.passengers : seeded.passengers,
    quotes: Array.isArray(raw.quotes) ? raw.quotes : seeded.quotes,
    invoices: Array.isArray(raw.invoices) ? raw.invoices : seeded.invoices,
    payments: Array.isArray(raw.payments) ? raw.payments : seeded.payments,
    expenses: Array.isArray((raw as Partial<StoreData>).expenses) ? (raw as Partial<StoreData>).expenses as ExpenseRecord[] : seeded.expenses,
    currencyRates: Array.isArray((raw as Partial<StoreData>).currencyRates) ? (raw as Partial<StoreData>).currencyRates as CurrencyRateRecord[] : seeded.currencyRates,
    suppliers: Array.isArray(raw.suppliers) ? raw.suppliers : seeded.suppliers,
    supplierContracts: Array.isArray(raw.supplierContracts) ? raw.supplierContracts : seeded.supplierContracts,
    supplierRates: Array.isArray(raw.supplierRates) ? raw.supplierRates : seeded.supplierRates,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : seeded.tasks,
    visaApplications: Array.isArray(raw.visaApplications) ? raw.visaApplications : seeded.visaApplications,
    documents: Array.isArray(raw.documents) ? raw.documents : seeded.documents,
  }

  store.meta.nextCustomerId = Math.max(store.meta.nextCustomerId, getMaxNumericId(store.customers, (item) => item.id) + 1)
  store.meta.nextPackageId = Math.max(store.meta.nextPackageId, getMaxNumericId(store.packages, (item) => item.id) + 1)
  store.meta.nextBookingId = Math.max(store.meta.nextBookingId, getMaxNumericId(store.bookings, (item) => item.id) + 1)
  store.meta.nextPassengerId = Math.max(store.meta.nextPassengerId, getMaxNumericId(store.passengers, (item) => item.id) + 1)
  store.meta.nextQuoteId = Math.max(store.meta.nextQuoteId, getMaxNumericId(store.quotes, (item) => item.id) + 1)
  store.meta.nextInvoiceId = Math.max(store.meta.nextInvoiceId, getMaxNumericId(store.invoices, (item) => item.id) + 1)
  store.meta.nextPaymentId = Math.max(store.meta.nextPaymentId, getMaxNumericId(store.payments, (item) => item.id) + 1)
  store.meta.nextExpenseId = Math.max(store.meta.nextExpenseId, getMaxNumericId(store.expenses, (item) => item.id) + 1)
  store.meta.nextSupplierId = Math.max(store.meta.nextSupplierId, getMaxNumericId(store.suppliers, (item) => item.id) + 1)
  store.meta.nextSupplierContractId = Math.max(store.meta.nextSupplierContractId, getMaxNumericId(store.supplierContracts, (item) => item.id) + 1)
  store.meta.nextSupplierRateId = Math.max(store.meta.nextSupplierRateId, getMaxNumericId(store.supplierRates, (item) => item.id) + 1)
  store.meta.nextTaskId = Math.max(store.meta.nextTaskId, getMaxNumericId(store.tasks, (item) => item.id) + 1)
  store.meta.nextVisaId = Math.max(store.meta.nextVisaId, getMaxNumericId(store.visaApplications, (item) => item.id) + 1)
  store.meta.nextDocumentId = Math.max(store.meta.nextDocumentId, getMaxNumericId(store.documents, (item) => item.id) + 1)

  return store
}

export function readStore(): StoreData {
  const storePath = getStorePath()

  if (!fs.existsSync(storePath)) {
    const initialStore = seedStore()
    fs.writeFileSync(storePath, JSON.stringify(initialStore, null, 2), 'utf8')
    return initialStore
  }

  const rawStore = JSON.parse(fs.readFileSync(storePath, 'utf8')) as Partial<StoreData>
  return normalizeStore(rawStore)
}

export function writeStore(store: StoreData) {
  fs.writeFileSync(getStorePath(), JSON.stringify(normalizeStore(store), null, 2), 'utf8')
}

export function mutateStore<T>(mutator: (store: StoreData) => T): T {
  const store = readStore()
  const result = mutator(store)
  writeStore(store)
  return result
}
