import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser, listActiveTeamUsers } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function GET() {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  return NextResponse.json(listActiveTeamUsers())
}
