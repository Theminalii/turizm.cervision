import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser, listChatData, sendChatMessage } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function GET() {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  return NextResponse.json(listChatData(currentUserId))
}

export async function POST(request: Request) {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  const payload = await request.json()
  const toUserId = String(payload?.toUserId ?? '').trim()
  const message = String(payload?.message ?? '').trim()

  if (!toUserId || !message) {
    return NextResponse.json({ message: 'Mesaj və istifadəçi tələb olunur' }, { status: 400 })
  }

  return NextResponse.json(sendChatMessage(toUserId, message, currentUserId))
}
