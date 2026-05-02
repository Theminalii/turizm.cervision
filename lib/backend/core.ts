import {
  mutateStore,
  readStore,
  type StoreData,
  type StoredBooking,
} from '@/lib/backend/db'
import type {
  BookingServiceSegment,
  BookingRecord,
  CreateBookingInput,
  CreateCustomerInput,
  CreatePackageInput,
  CustomerRecord,
  GeneratedAgreementRecord,
  PackageRecord,
  PassengerRecord,
  UpdateBookingInput,
  UpdateCustomerInput,
  UpdatePackageInput,
} from '@/lib/backend/types'

function nowIso() {
  return new Date().toISOString()
}

function generateBookingNumber() {
  const stamp = Date.now().toString().slice(-6)
  return `BK-${new Date().getFullYear()}-${stamp}`
}

function sortByCreatedDesc<T extends { created_at: string; id: number }>(items: T[]) {
  return [...items].sort((a, b) => {
    const timeDiff = new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    return timeDiff !== 0 ? timeDiff : b.id - a.id
  })
}

function sortBookings(bookings: StoredBooking[]) {
  return [...bookings].sort((a, b) => {
    const timeDiff = new Date(b.booking_date).getTime() - new Date(a.booking_date).getTime()
    return timeDiff !== 0 ? timeDiff : b.id - a.id
  })
}

function toRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return null
  }

  return value as Record<string, unknown>
}

function toStringValue(value: unknown) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function toNumberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function safeArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? value as T[] : []
}

function buildCustomerSnapshot(customer: CustomerRecord | null) {
  if (!customer) {
    return null
  }

  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    passport_number: customer.passport_number,
    birth_date: customer.birth_date,
    address: customer.address,
  }
}

function buildPackageSnapshot(pkg: PackageRecord | null) {
  if (!pkg) {
    return null
  }

  return {
    id: pkg.id,
    name: pkg.name,
    description: pkg.description,
    destination: pkg.destination,
    image_url: pkg.image_url ?? null,
    duration_nights: pkg.duration_nights,
    min_people: pkg.min_people,
    max_people: pkg.max_people,
    total_cost: pkg.total_cost,
    total_price: pkg.total_price,
    items: pkg.items,
  }
}

function normalizeSegmentType(value: unknown): BookingServiceSegment['type'] {
  if (
    value === 'flight' ||
    value === 'hotel' ||
    value === 'transfer' ||
    value === 'activity' ||
    value === 'insurance' ||
    value === 'roaming' ||
    value === 'service' ||
    value === 'tour'
  ) {
    return value
  }

  return 'service'
}

function normalizeServiceSegments(
  source: unknown,
  selectedPackage: PackageRecord | null,
  fallbackServiceType: CreateBookingInput['service_type'],
  fallbackDestination: string,
  fallbackAmount: number,
) {
  const rawSegments = safeArray<Record<string, unknown>>(source)

  if (rawSegments.length > 0) {
    return rawSegments.map((segment, index) => ({
      id: toStringValue(segment.id) ?? `segment-${index + 1}`,
      type: normalizeSegmentType(segment.type),
      title: toStringValue(segment.title) ?? `${normalizeSegmentType(segment.type)} ${index + 1}`,
      description: toStringValue(segment.description) ?? '',
      origin: toStringValue(segment.origin),
      destination: toStringValue(segment.destination),
      start_date: toStringValue(segment.start_date),
      end_date: toStringValue(segment.end_date),
      supplier: toStringValue(segment.supplier),
      quantity: toNumberValue(segment.quantity),
      cost: toNumberValue(segment.cost) ?? 0,
      price: toNumberValue(segment.price) ?? 0,
    })) satisfies BookingServiceSegment[]
  }

  if (selectedPackage?.items?.length) {
    return selectedPackage.items.map((item, index) => ({
      id: item.id || `pkg-${index + 1}`,
      type: item.type,
      title: item.title,
      description: item.description,
      origin: null,
      destination: selectedPackage.destination,
      start_date: null,
      end_date: null,
      supplier: null,
      quantity: 1,
      cost: item.cost,
      price: item.price,
    })) satisfies BookingServiceSegment[]
  }

  return [
    {
      id: 'segment-1',
      type: (fallbackServiceType ?? 'tour') as BookingServiceSegment['type'],
      title: fallbackDestination || 'Rezervasiya xidməti',
      description: '',
      origin: null,
      destination: fallbackDestination || null,
      start_date: null,
      end_date: null,
      supplier: null,
      quantity: 1,
      cost: 0,
      price: fallbackAmount,
    },
  ] satisfies BookingServiceSegment[]
}

function buildAgreementContext(
  input: CreateBookingInput | UpdateBookingInput,
  customer: CustomerRecord | null,
  pkg: PackageRecord | null,
  bookingNumber: string,
) {
  const customerName = input.customer_name ?? customer?.name ?? 'Müştəri'
  const phone = input.customer_phone ?? customer?.phone ?? ''
  const email = input.customer_email ?? customer?.email ?? ''
  const passport = input.customer_passport ?? customer?.passport_number ?? ''
  const birthDate = input.customer_birth_date ?? customer?.birth_date ?? ''
  const address = input.customer_address ?? customer?.address ?? ''
  const packageName = pkg?.name ?? ''
  const destination = input.destination ?? pkg?.destination ?? ''
  const bookingDate = input.booking_date ?? ''
  const amount = input.amount ?? 0
  const passengers = (input.passengers ?? [])
    .map((passenger, index) => `${index + 1}. ${passenger.name} / ${passenger.passport_number} / ${passenger.birth_date}`)
    .join('\n')

  return {
    booking_number: bookingNumber,
    customer_name: customerName,
    customer_phone: phone,
    customer_email: email,
    customer_passport: passport,
    customer_birth_date: birthDate,
    customer_address: address,
    package_name: packageName,
    destination,
    booking_date: bookingDate,
    amount: amount.toLocaleString('az-AZ'),
    passengers,
    today: new Date().toLocaleDateString('az-AZ'),
  }
}

function generateAgreement(
  template: string | undefined,
  input: CreateBookingInput | UpdateBookingInput,
  customer: CustomerRecord | null,
  pkg: PackageRecord | null,
  bookingNumber: string,
) {
  const normalizedTemplate = template?.trim()
  if (!normalizedTemplate) {
    return null
  }

  const context = buildAgreementContext(input, customer, pkg, bookingNumber)
  const content = normalizedTemplate.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    return String(context[key as keyof typeof context] ?? '')
  })

  return {
    fileName: `${bookingNumber}-muqavile.txt`,
    contentType: 'text/plain;charset=utf-8',
    template: normalizedTemplate,
    content,
    generatedAt: nowIso(),
  } satisfies GeneratedAgreementRecord
}

function normalizeBookingServiceType(value: unknown): StoredBooking['service_type'] {
  if (value === 'flight' || value === 'hotel' || value === 'transfer') {
    return value
  }

  return 'tour'
}

function hydrateBookingMetadata(
  source: Record<string, unknown> | undefined,
  customer: CustomerRecord | null,
  pkg: PackageRecord | null,
  amount: number,
) {
  const metadata = { ...(source ?? {}) }
  const pricing = toRecord(metadata.pricing)

  metadata.pricing = {
    ...(pricing ?? {}),
    cost_amount: toNumberValue(pricing?.cost_amount) ?? pkg?.total_cost ?? 0,
    sale_amount: toNumberValue(pricing?.sale_amount) ?? amount,
  }

  if (customer) {
    metadata.customer_snapshot = {
      ...(toRecord(metadata.customer_snapshot) ?? {}),
      ...buildCustomerSnapshot(customer),
    }
  }

  if (pkg) {
    metadata.package_snapshot = {
      ...(toRecord(metadata.package_snapshot) ?? {}),
      ...buildPackageSnapshot(pkg),
    }
  }

  return metadata
}

function serializeBooking(store: StoreData, booking: StoredBooking): BookingRecord {
  const customer = store.customers.find((item) => item.id === booking.customer_id) ?? null
  const pkg = store.packages.find((item) => item.id === booking.package_id) ?? null
  const passengers = store.passengers.filter((item) => item.booking_id === booking.id)
  const customerSnapshot = toRecord(booking.metadata?.customer_snapshot)

  return {
    id: booking.id,
    booking_number: booking.booking_number,
    customer_id: booking.customer_id,
    package_id: booking.package_id,
    customer,
    package: pkg,
    customer_name: customer?.name ?? toStringValue(customerSnapshot?.name) ?? 'Naməlum müştəri',
    service_type: booking.service_type,
    destination: booking.destination,
    booking_date: booking.booking_date,
    amount: booking.amount,
    status: booking.status,
    metadata: booking.metadata,
    passengers,
    created_at: booking.created_at,
    updated_at: booking.updated_at,
  }
}

function ensureCustomerForBooking(store: StoreData, input: CreateBookingInput | UpdateBookingInput, currentCustomerId?: number | null) {
  if (input.customer_id) {
    const selectedCustomer = store.customers.find((item) => item.id === input.customer_id)
    if (selectedCustomer) {
      selectedCustomer.name = input.customer_name ?? selectedCustomer.name
      selectedCustomer.email = input.customer_email ?? selectedCustomer.email
      selectedCustomer.phone = input.customer_phone ?? selectedCustomer.phone
      selectedCustomer.passport_number = input.customer_passport ?? selectedCustomer.passport_number
      selectedCustomer.birth_date = input.customer_birth_date ?? selectedCustomer.birth_date
      selectedCustomer.address = input.customer_address ?? selectedCustomer.address
      selectedCustomer.updated_at = nowIso()
    }
    return input.customer_id
  }

  if (!input.customer_name && currentCustomerId) {
    return currentCustomerId
  }

  if (!input.customer_name) {
    return null
  }

  if (currentCustomerId) {
    const currentCustomer = store.customers.find((item) => item.id === currentCustomerId)
    if (currentCustomer) {
      currentCustomer.name = input.customer_name
      currentCustomer.email = input.customer_email ?? currentCustomer.email
      currentCustomer.phone = input.customer_phone ?? currentCustomer.phone
      currentCustomer.passport_number = input.customer_passport ?? currentCustomer.passport_number
      currentCustomer.birth_date = input.customer_birth_date ?? currentCustomer.birth_date
      currentCustomer.address = input.customer_address ?? currentCustomer.address
      currentCustomer.updated_at = nowIso()
      return currentCustomer.id
    }
  }

  const createdAt = nowIso()
  const customer: CustomerRecord = {
    id: store.meta.nextCustomerId++,
    name: input.customer_name,
    email: input.customer_email ?? null,
    phone: input.customer_phone ?? null,
    passport_number: input.customer_passport ?? null,
    birth_date: input.customer_birth_date ?? null,
    address: input.customer_address ?? null,
    status: 'active',
    created_at: createdAt,
    updated_at: createdAt,
  }
  store.customers.push(customer)
  return customer.id
}

export function listCustomers() {
  return sortByCreatedDesc(readStore().customers)
}

export function getCustomer(id: number) {
  return readStore().customers.find((item) => item.id === id) ?? null
}

export function createCustomer(input: CreateCustomerInput) {
  return mutateStore((store) => {
    const timestamp = nowIso()
    const customer: CustomerRecord = {
      id: store.meta.nextCustomerId++,
      name: input.name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      passport_number: input.passport_number ?? null,
      birth_date: input.birth_date ?? null,
      address: input.address ?? null,
      status: input.status ?? 'active',
      created_at: timestamp,
      updated_at: timestamp,
    }
    store.customers.push(customer)
    return customer
  })
}

export function updateCustomer(id: number, input: UpdateCustomerInput) {
  return mutateStore((store) => {
    const customer = store.customers.find((item) => item.id === id)
    if (!customer) return null

    customer.name = input.name ?? customer.name
    customer.email = input.email ?? customer.email
    customer.phone = input.phone ?? customer.phone
    customer.passport_number = input.passport_number ?? customer.passport_number
    customer.birth_date = input.birth_date ?? customer.birth_date
    customer.address = input.address ?? customer.address
    customer.status = input.status ?? customer.status
    customer.updated_at = nowIso()

    return customer
  })
}

export function deleteCustomer(id: number) {
  return mutateStore((store) => {
    const index = store.customers.findIndex((item) => item.id === id)
    if (index === -1) return false
    store.customers.splice(index, 1)
    store.bookings.forEach((booking) => {
      if (booking.customer_id === id) booking.customer_id = null
    })
    return true
  })
}

export function listPackages() {
  return sortByCreatedDesc(readStore().packages)
}

export function getPackage(id: number) {
  return readStore().packages.find((item) => item.id === id) ?? null
}

export function createPackage(input: CreatePackageInput) {
  return mutateStore((store) => {
    const timestamp = nowIso()
    const pkg: PackageRecord = {
      id: store.meta.nextPackageId++,
      name: input.name,
      description: input.description ?? null,
      destination: input.destination ?? null,
      image_url: input.image_url ?? null,
      status: input.status ?? 'draft',
      duration_nights: input.duration_nights ?? null,
      min_people: input.min_people ?? null,
      max_people: input.max_people ?? null,
      total_cost: input.total_cost,
      total_price: input.total_price,
      items: input.items,
      created_at: timestamp,
      updated_at: timestamp,
    }
    store.packages.push(pkg)
    return pkg
  })
}

export function updatePackage(id: number, input: UpdatePackageInput) {
  return mutateStore((store) => {
    const pkg = store.packages.find((item) => item.id === id)
    if (!pkg) return null

    pkg.name = input.name ?? pkg.name
    pkg.description = input.description ?? pkg.description
    pkg.destination = input.destination ?? pkg.destination
    if (input.image_url !== undefined) pkg.image_url = input.image_url ?? null
    if (input.status !== undefined) pkg.status = input.status
    pkg.duration_nights = input.duration_nights ?? pkg.duration_nights
    pkg.min_people = input.min_people ?? pkg.min_people
    pkg.max_people = input.max_people ?? pkg.max_people
    pkg.total_cost = input.total_cost ?? pkg.total_cost
    pkg.total_price = input.total_price ?? pkg.total_price
    pkg.items = input.items ?? pkg.items
    pkg.updated_at = nowIso()

    return pkg
  })
}

export function deletePackage(id: number) {
  return mutateStore((store) => {
    const index = store.packages.findIndex((item) => item.id === id)
    if (index === -1) return false
    store.packages.splice(index, 1)
    store.bookings.forEach((booking) => {
      if (booking.package_id === id) booking.package_id = null
    })
    return true
  })
}

export function listBookings() {
  const store = readStore()
  return sortBookings(store.bookings).map((booking) => serializeBooking(store, booking))
}

export function getBooking(id: number) {
  const store = readStore()
  const booking = store.bookings.find((item) => item.id === id)
  return booking ? serializeBooking(store, booking) : null
}

export function createBooking(input: CreateBookingInput) {
  return mutateStore((store) => {
    const timestamp = nowIso()
    const customerId = ensureCustomerForBooking(store, input)
    const selectedPackage = input.package_id ? store.packages.find((item) => item.id === input.package_id) ?? null : null
    const linkedCustomer = customerId ? store.customers.find((item) => item.id === customerId) ?? null : null
    const bookingNumber = generateBookingNumber()
    const serviceSegments = normalizeServiceSegments(
      input.service_segments,
      selectedPackage,
      input.service_type,
      input.destination ?? selectedPackage?.destination ?? selectedPackage?.name ?? '',
      input.amount,
    )
    const metadata = hydrateBookingMetadata(input.metadata, linkedCustomer, selectedPackage, input.amount)
    metadata.service_segments = serviceSegments
    const generatedAgreement = generateAgreement(
      input.agreement_template,
      input,
      linkedCustomer,
      selectedPackage,
      bookingNumber,
    )
    if (generatedAgreement) {
      metadata.generated_agreement = generatedAgreement
    }
    const derivedDestination =
      input.destination ?? serviceSegments.map((segment) => segment.destination ?? segment.title).filter(Boolean).join(', ')
    const booking: StoredBooking = {
      id: store.meta.nextBookingId++,
      booking_number: bookingNumber,
      customer_id: customerId,
      package_id: input.package_id ?? null,
      service_type: normalizeBookingServiceType(input.service_type ?? serviceSegments[0]?.type ?? 'tour'),
      destination: derivedDestination || selectedPackage?.destination || selectedPackage?.name || 'Təyin olunmayıb',
      booking_date: input.booking_date,
      amount: input.amount,
      status: input.status ?? 'pending',
      metadata,
      created_at: timestamp,
      updated_at: timestamp,
    }

    store.bookings.push(booking)

    for (const passenger of input.passengers ?? []) {
      const passengerRecord: PassengerRecord = {
        id: store.meta.nextPassengerId++,
        booking_id: booking.id,
        name: passenger.name,
        passport_number: passenger.passport_number,
        birth_date: passenger.birth_date,
        created_at: timestamp,
        updated_at: timestamp,
      }
      store.passengers.push(passengerRecord)
    }

    return serializeBooking(store, booking)
  })
}

export function updateBooking(id: number, input: UpdateBookingInput) {
  return mutateStore((store) => {
    const booking = store.bookings.find((item) => item.id === id)
    if (!booking) return null

    const selectedPackage = input.package_id
      ? store.packages.find((item) => item.id === input.package_id) ?? null
      : booking.package_id
        ? store.packages.find((item) => item.id === booking.package_id) ?? null
        : null

    booking.customer_id = ensureCustomerForBooking(store, input, booking.customer_id)
    const linkedCustomer = booking.customer_id ? store.customers.find((item) => item.id === booking.customer_id) ?? null : null
    booking.package_id = input.package_id ?? booking.package_id
    const existingMetadata = toRecord(booking.metadata)
    const agreementRecord = toRecord(existingMetadata?.generated_agreement)
    const serviceSegments = normalizeServiceSegments(
      input.service_segments ?? existingMetadata?.service_segments,
      selectedPackage,
      input.service_type ?? booking.service_type,
      input.destination ?? booking.destination,
      input.amount ?? booking.amount,
    )
    const derivedDestination =
      input.destination ?? serviceSegments.map((segment) => segment.destination ?? segment.title).filter(Boolean).join(', ')
    booking.service_type = normalizeBookingServiceType(input.service_type ?? serviceSegments[0]?.type ?? booking.service_type)
    booking.destination = derivedDestination || selectedPackage?.destination || booking.destination
    booking.booking_date = input.booking_date ?? booking.booking_date
    booking.amount = input.amount ?? booking.amount
    booking.status = input.status ?? booking.status
    const nextMetadata = hydrateBookingMetadata(input.metadata ?? booking.metadata, linkedCustomer, selectedPackage, booking.amount)
    nextMetadata.service_segments = serviceSegments
    const nextPricing = toRecord(nextMetadata.pricing)
    if (input.amount !== undefined) {
      nextMetadata.pricing = {
        ...(nextPricing ?? {}),
        sale_amount: booking.amount,
      }
    }
    const regeneratedAgreement = generateAgreement(
      input.agreement_template ?? toStringValue(agreementRecord?.template) ?? undefined,
      {
        ...input,
        booking_date: input.booking_date ?? booking.booking_date,
        amount: input.amount ?? booking.amount,
        destination: input.destination ?? booking.destination,
        customer_name: input.customer_name ?? linkedCustomer?.name ?? undefined,
      },
      linkedCustomer,
      selectedPackage,
      booking.booking_number,
    )
    if (regeneratedAgreement) {
      nextMetadata.generated_agreement = regeneratedAgreement
    }
    booking.metadata = nextMetadata
    booking.updated_at = nowIso()

    if (input.passengers) {
      store.passengers = store.passengers.filter((item) => item.booking_id !== id)
      for (const passenger of input.passengers) {
        store.passengers.push({
          id: store.meta.nextPassengerId++,
          booking_id: id,
          name: passenger.name,
          passport_number: passenger.passport_number,
          birth_date: passenger.birth_date,
          created_at: booking.updated_at,
          updated_at: booking.updated_at,
        })
      }
    }

    return serializeBooking(store, booking)
  })
}

export function deleteBooking(id: number) {
  return mutateStore((store) => {
    const index = store.bookings.findIndex((item) => item.id === id)
    if (index === -1) return false
    store.bookings.splice(index, 1)
    store.passengers = store.passengers.filter((item) => item.booking_id !== id)
    return true
  })
}
