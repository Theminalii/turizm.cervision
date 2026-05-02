import { NextResponse } from 'next/server'
import {
  deleteMutablePageDataItem,
  getMutablePageDataItem,
  isMutablePageDataKey,
  updateMutablePageDataItem,
} from '@/lib/backend/mutable-page-data'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string; id: string }> },
) {
  const { key, id } = await context.params

  if (!isMutablePageDataKey(key)) {
    return NextResponse.json({ message: 'Bu resurs dəstəklənmir' }, { status: 405 })
  }

  const item = getMutablePageDataItem(key, id)
  if (!item) {
    return NextResponse.json({ message: 'Resurs tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(item)
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ key: string; id: string }> },
) {
  const { key, id } = await context.params

  if (!isMutablePageDataKey(key)) {
    return NextResponse.json({ message: 'Bu resurs yenilənməni dəstəkləmir' }, { status: 405 })
  }

  try {
    const payload = await request.json()
    const item = updateMutablePageDataItem(key, id, payload)

    if (!item) {
      return NextResponse.json({ message: 'Resurs tapılmadı' }, { status: 404 })
    }

    return NextResponse.json(item)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Resurs yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ key: string; id: string }> },
) {
  const { key, id } = await context.params

  if (!isMutablePageDataKey(key)) {
    return NextResponse.json({ message: 'Bu resurs silinməni dəstəkləmir' }, { status: 405 })
  }

  try {
    const deleted = deleteMutablePageDataItem(key, id)

    if (!deleted) {
      return NextResponse.json({ message: 'Resurs tapılmadı' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Resurs silinmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}
