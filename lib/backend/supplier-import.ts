import * as XLSX from 'xlsx'
import mammoth from 'mammoth'
import { PDFParse } from 'pdf-parse'

type SupplierDraft = {
  name: string
  type: 'airline' | 'hotel' | 'transfer' | 'tour'
  country: string
  email: string
  phone: string
  rating: number
  totalBookings: number
  status: 'active' | 'inactive'
}

const defaultDraft: SupplierDraft = {
  name: '',
  type: 'hotel',
  country: '',
  email: '',
  phone: '',
  rating: 4.5,
  totalBookings: 0,
  status: 'active',
}

const fieldAliases: Record<keyof SupplierDraft, string[]> = {
  name: ['name', 'supplier', 'company', 'hotel', 'airline', 'təchizatçı', 'ad'],
  type: ['type', 'category', 'supplier type', 'növ'],
  country: ['country', 'location', 'ölkə', 'city', 'şəhər'],
  email: ['email', 'e-mail', 'mail', 'epoct', 'e-poçt'],
  phone: ['phone', 'tel', 'telephone', 'mobil', 'telefon'],
  rating: ['rating', 'score', 'reytinq'],
  totalBookings: ['bookings', 'reservations', 'total bookings', 'rezervasiya'],
  status: ['status', 'state', 'aktiv', 'vəziyyət'],
}

function normalizeLabel(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function inferField(header: string): keyof SupplierDraft | null {
  const normalized = normalizeLabel(header)
  for (const [field, aliases] of Object.entries(fieldAliases) as Array<[keyof SupplierDraft, string[]]>) {
    if (aliases.some((alias) => normalized.includes(normalizeLabel(alias)))) {
      return field
    }
  }
  return null
}

function parseSupplierType(value: string): SupplierDraft['type'] {
  const normalized = normalizeLabel(value)
  if (normalized.includes('air')) return 'airline'
  if (normalized.includes('transfer')) return 'transfer'
  if (normalized.includes('tour')) return 'tour'
  return 'hotel'
}

function parseSupplierStatus(value: string): SupplierDraft['status'] {
  return normalizeLabel(value).includes('inactive') ? 'inactive' : 'active'
}

function toNumber(value: unknown, fallback: number) {
  const parsed = typeof value === 'number' ? value : Number(String(value ?? '').replace(/[^0-9.]/g, ''))
  return Number.isFinite(parsed) ? parsed : fallback
}

function finalizeDraft(source: Partial<SupplierDraft>): SupplierDraft {
  return {
    name: String(source.name ?? '').trim(),
    type: source.type ?? 'hotel',
    country: String(source.country ?? '').trim(),
    email: String(source.email ?? '').trim(),
    phone: String(source.phone ?? '').trim(),
    rating: source.rating ?? 4.5,
    totalBookings: source.totalBookings ?? 0,
    status: source.status ?? 'active',
  }
}

function parseTableRows(rows: unknown[][]) {
  const [headerRow, ...dataRows] = rows
  const headerMap = (headerRow ?? []).map((cell) => inferField(String(cell ?? '')))
  return dataRows
    .map((row) => {
      const draft: Partial<SupplierDraft> = { ...defaultDraft }
      row.forEach((cell, index) => {
        const field = headerMap[index]
        if (!field) return
        const value = String(cell ?? '').trim()
        if (!value) return

        if (field === 'rating') draft.rating = toNumber(value, 4.5)
        else if (field === 'totalBookings') draft.totalBookings = Math.max(0, Math.trunc(toNumber(value, 0)))
        else if (field === 'type') draft.type = parseSupplierType(value)
        else if (field === 'status') draft.status = parseSupplierStatus(value)
        else draft[field] = value as never
      })

      return finalizeDraft(draft)
    })
    .filter((item) => item.name)
}

function parseKeyValueText(text: string) {
  const blocks = text
    .split(/\n\s*\n/g)
    .map((block) => block.trim())
    .filter(Boolean)

  return blocks
    .map((block) => {
      const lines = block.split('\n').map((line) => line.trim()).filter(Boolean)
      const draft: Partial<SupplierDraft> = { ...defaultDraft }

      for (const line of lines) {
        const parts = line.split(/[:\-]/)
        if (parts.length < 2) continue
        const key = inferField(parts[0] ?? '')
        const value = parts.slice(1).join(':').trim()
        if (!key || !value) continue

        if (key === 'rating') draft.rating = toNumber(value, 4.5)
        else if (key === 'totalBookings') draft.totalBookings = Math.max(0, Math.trunc(toNumber(value, 0)))
        else if (key === 'type') draft.type = parseSupplierType(value)
        else if (key === 'status') draft.status = parseSupplierStatus(value)
        else draft[key] = value as never
      }

      if (!draft.name && lines.length > 0) {
        draft.name = lines[0]
      }

      return finalizeDraft(draft)
    })
    .filter((item) => item.name)
}

export async function parseSupplierImport(fileName: string, mimeType: string, buffer: Buffer) {
  const extension = fileName.toLowerCase().split('.').pop() ?? ''

  if (mimeType.includes('sheet') || mimeType.includes('excel') || extension === 'xlsx' || extension === 'xls' || extension === 'csv') {
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const firstSheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[firstSheetName]
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][]
    return {
      sourceType: 'excel',
      items: parseTableRows(rows),
    }
  }

  if (mimeType.includes('wordprocessingml') || extension === 'docx') {
    const { value } = await mammoth.extractRawText({ buffer })
    return {
      sourceType: 'word',
      items: parseKeyValueText(value),
      extractedText: value,
    }
  }

  if (mimeType.includes('pdf') || extension === 'pdf') {
    const parser = new PDFParse({ data: buffer })
    const parsed = await parser.getText()
    return {
      sourceType: 'pdf',
      items: parseKeyValueText(parsed.text),
      extractedText: parsed.text,
    }
  }

  const text = buffer.toString('utf8')
  return {
    sourceType: 'text',
    items: parseKeyValueText(text),
    extractedText: text,
  }
}
