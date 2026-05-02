export interface PassengerInput {
  name: string
  passport_number: string
  birth_date: string
}

export interface CustomerRecord {
  id: number
  name: string
  email: string | null
  phone: string | null
  passport_number: string | null
  birth_date: string | null
  address: string | null
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface PackageItem {
  id: string
  type: 'flight' | 'hotel' | 'transfer' | 'activity' | 'insurance' | 'roaming' | 'service'
  title: string
  description: string
  cost: number
  price: number
}

export interface BookingServiceSegment {
  id: string
  type: PackageItem['type'] | 'tour'
  title: string
  description: string
  origin?: string | null
  destination?: string | null
  start_date?: string | null
  end_date?: string | null
  supplier?: string | null
  quantity?: number | null
  cost: number
  price: number
}

export interface GeneratedAgreementRecord {
  fileName: string
  contentType: string
  template: string
  content: string
  generatedAt: string
}

export interface PackageRecord {
  id: number
  name: string
  description: string | null
  destination: string | null
  image_url?: string | null
  status?: 'active' | 'inactive' | 'draft'
  duration_nights: number | null
  min_people: number | null
  max_people: number | null
  total_cost: number
  total_price: number
  items: PackageItem[]
  created_at: string
  updated_at: string
}

export interface PassengerRecord {
  id: number
  booking_id: number
  name: string
  passport_number: string
  birth_date: string
  created_at: string
  updated_at: string
}

export interface BookingRecord {
  id: number
  booking_number: string
  customer_id: number | null
  package_id: number | null
  customer: CustomerRecord | null
  package: PackageRecord | null
  customer_name: string
  service_type: 'flight' | 'hotel' | 'transfer' | 'tour'
  destination: string
  booking_date: string
  amount: number
  status: 'confirmed' | 'pending' | 'processing' | 'cancelled'
  metadata: Record<string, unknown>
  passengers: PassengerRecord[]
  created_at: string
  updated_at: string
}

export interface CreateCustomerInput {
  name: string
  email?: string
  phone?: string
  passport_number?: string
  birth_date?: string
  address?: string
  status?: 'active' | 'inactive'
}

export interface UpdateCustomerInput extends Partial<CreateCustomerInput> {}

export interface CreatePackageInput {
  name: string
  description?: string
  destination?: string
  image_url?: string
  status?: 'active' | 'inactive' | 'draft'
  duration_nights?: number
  min_people?: number
  max_people?: number
  total_cost: number
  total_price: number
  items: PackageItem[]
}

export interface UpdatePackageInput extends Partial<CreatePackageInput> {}

export interface CreateBookingInput {
  customer_id?: number
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  customer_passport?: string
  customer_birth_date?: string
  customer_address?: string
  package_id?: number
  service_type?: 'flight' | 'hotel' | 'transfer' | 'tour'
  destination?: string
  booking_date: string
  amount: number
  status?: 'confirmed' | 'pending' | 'processing' | 'cancelled'
  metadata?: Record<string, unknown>
  service_segments?: BookingServiceSegment[]
  agreement_template?: string
  passengers?: PassengerInput[]
}

export interface UpdateBookingInput extends Partial<CreateBookingInput> {}

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'
export type InvoiceStatus = 'paid' | 'pending' | 'partial' | 'overdue' | 'cancelled'
export type PaymentMethod = 'card' | 'cash' | 'transfer'
export type PaymentType = 'income' | 'refund'
export type PaymentStatus = 'completed' | 'pending' | 'failed'
export type ExpenseCategory = 'flights' | 'hotels' | 'transport' | 'meals' | 'staff' | 'other'
export type ExpenseStatus = 'approved' | 'pending' | 'rejected'
export type SupplierType = 'airline' | 'hotel' | 'transfer' | 'tour'
export type SupplierStatus = 'active' | 'inactive'
export type SupplierContractType = 'commission' | 'rate' | 'agent' | 'seasonal'
export type SupplierContractStatus = 'active' | 'pending' | 'expiring' | 'expired'
export type TaskPriority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type VisaStatus = 'pending_docs' | 'submitted' | 'processing' | 'approved' | 'rejected'
export type DocumentType = 'ticket' | 'voucher' | 'passport' | 'visa' | 'insurance' | 'other'

export interface QuoteRecord {
  id: string
  customer: string
  title: string
  items: number
  amount: number
  validUntil: string
  status: QuoteStatus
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

export interface ExpenseRecord {
  id: string
  description: string
  category: ExpenseCategory
  amount: number
  currency: string
  originalAmount: number
  exchangeRate: number
  date: string
  booking: string
  supplier: string
  status: ExpenseStatus
  notes?: string | null
  createdAt: string
}

export interface CurrencyRateRecord {
  id: string
  code: string
  name: string
  symbol: string
  rateToAZN: number
  inverseRate: number
  updatedAt: string
  source: 'manual' | 'seeded'
}

export interface InvoiceRecord {
  id: string
  customer: string
  booking: string
  amount: number
  paid: number
  dueDate: string
  status: InvoiceStatus
  createdAt: string
}

export interface PaymentRecord {
  id: string
  invoice: string
  customer: string
  amount: number
  method: PaymentMethod
  type: PaymentType
  status: PaymentStatus
  date: string
}

export interface SupplierRecord {
  id: string
  name: string
  type: SupplierType
  country: string
  email: string
  phone: string
  rating: number
  activeContracts: number
  totalBookings: number
  status: SupplierStatus
}

export interface SupplierContractRecord {
  id: string
  supplier: string
  title: string
  type: SupplierContractType
  startDate: string
  endDate: string
  value: number
  commission: number
  status: SupplierContractStatus
}

export interface SupplierRateRecord {
  id: number
  hotel: string
  roomType: string
  season: string
  ourRate: number
  competitor1: number
  competitor2: number
  competitor3: number
  commission: number
}

export interface TaskRecord {
  id: number
  title: string
  description: string
  booking: string
  assignee: string
  dueDate: string
  priority: TaskPriority
  status: TaskStatus
}

export interface VisaDocumentsRecord {
  submitted: number
  required: number
}

export interface VisaApplicationRecord {
  id: string
  customer: string
  country: string
  type: string
  submittedDate: string
  appointmentDate: string | null
  status: VisaStatus
  progress: number
  documents: VisaDocumentsRecord
}

export interface DocumentRecord {
  id: number
  name: string
  type: DocumentType
  booking: string
  customer: string
  size: string
  uploadedAt: string
  uploadedBy: string
  fileName?: string
  fileDataUrl?: string
}
