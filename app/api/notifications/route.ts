import { NextResponse } from 'next/server'
import {
  getNotificationsPageData,
  markAllNotificationsAsRead,
  updateNotificationSettings,
} from '@/lib/backend/notifications-store'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json(getNotificationsPageData())
}

export async function PUT(request: Request) {
  try {
    const payload = await request.json()

    if (payload?.action === 'mark-all-read') {
      return NextResponse.json(markAllNotificationsAsRead())
    }

    if (Array.isArray(payload?.notificationSettings)) {
      return NextResponse.json(updateNotificationSettings(payload.notificationSettings))
    }

    return NextResponse.json({ message: 'Dəstəklənməyən əməliyyat' }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Bildirişlər yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}
