import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser } from '@/lib/backend/team-store'
import { isMutablePageDataKey, sendQuote } from '@/lib/backend/mutable-page-data'

export const runtime = 'nodejs'

export async function POST(
  request: Request,
  context: { params: Promise<{ key: string; id: string }> },
) {
  const { key, id } = await context.params

  if (!isMutablePageDataKey(key) || key !== 'quotes') {
    return NextResponse.json({ message: 'Bu əməliyyat dəstəklənmir' }, { status: 405 })
  }

  try {
    let payload: unknown = undefined
    try {
      payload = await request.json()
    } catch {
      payload = undefined
    }

    const currentUserId = await getSessionUserId()
    const currentUser = getCurrentTeamUser(currentUserId)
    const mergedPayload = {
      ...((payload ?? {}) as Record<string, unknown>),
      senderEmail: currentUser?.crmSenderEmail ?? null,
      senderWhatsappNumber: currentUser?.crmWhatsappNumber ?? null,
    }

    const result = sendQuote(id, mergedPayload)

    if (!result) {
      return NextResponse.json({ message: 'Təklif tapılmadı' }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Təklif göndərilmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}
