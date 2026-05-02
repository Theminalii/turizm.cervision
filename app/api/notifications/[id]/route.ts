import { NextResponse } from 'next/server'
import { deleteNotification, markNotificationAsRead } from '@/lib/backend/notifications-store'

export const runtime = 'nodejs'

export async function PUT(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const updated = markNotificationAsRead(Number(id))
  return NextResponse.json(updated)
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const updated = deleteNotification(Number(id))

  if (!updated) {
    return NextResponse.json({ message: 'Bildiriş tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(updated)
}
