import { NextResponse } from 'next/server'
import { getPageData } from '@/lib/backend/page-data'
import {
  createMutablePageDataItem,
  isMutablePageDataKey,
} from '@/lib/backend/mutable-page-data'

export const runtime = 'nodejs'

export async function GET(_request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params
  const data = getPageData(key)

  if (!data) {
    return NextResponse.json({ message: 'Data tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(data)
}

export async function POST(request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params

  if (!isMutablePageDataKey(key)) {
    return NextResponse.json({ message: 'Bu resurs yaradılmanı dəstəkləmir' }, { status: 405 })
  }

  try {
    const payload = await request.json()
    const item = createMutablePageDataItem(key, payload)
    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Resurs yaradılmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
