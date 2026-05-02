import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { deleteTeamUser, getCurrentTeamUser, updateTeamUser, updateUserEmail, updateUserPassword } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  const { id } = await context.params

  try {
    const payload = await request.json()

    if (payload?.action === 'change-email') {
      const user = updateUserEmail(id, String(payload.email ?? '').trim())
      if (!user) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
      return NextResponse.json(user)
    }

    if (payload?.action === 'change-password') {
      const user = updateUserPassword(id, String(payload.password ?? '').trim())
      if (!user) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
      return NextResponse.json(user)
    }

    const user = updateTeamUser(id, payload)
    if (!user) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
    return NextResponse.json(user)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'İstifadəçi yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  const { id } = await context.params
  try {
    const deleted = deleteTeamUser(id)
    if (!deleted) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'İstifadəçi silinmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}
