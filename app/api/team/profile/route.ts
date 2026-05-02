import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser, updateCurrentUserProfile, updateUserEmail, updateUserPassword, getUserManagementData } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function GET() {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  const management = getUserManagementData(currentUserId)

  return NextResponse.json({
    user: currentUser,
    roles: management.roles,
  })
}

export async function PUT(request: Request) {
  try {
    const payload = await request.json()
    const currentUserId = await getSessionUserId()

    if (!currentUserId) {
      return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
    }

    if (payload?.action === 'change-email') {
      const user = updateUserEmail(currentUserId, String(payload.email ?? '').trim())
      if (!user) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
      return NextResponse.json(user)
    }

    if (payload?.action === 'change-password') {
      const user = updateUserPassword(currentUserId, String(payload.password ?? '').trim())
      if (!user) return NextResponse.json({ message: 'İstifadəçi tapılmadı' }, { status: 404 })
      return NextResponse.json(user)
    }

    const user = updateCurrentUserProfile(currentUserId, {
      name: typeof payload?.name === 'string' ? payload.name.trim() : undefined,
      phone: typeof payload?.phone === 'string' ? payload.phone.trim() : undefined,
      department: typeof payload?.department === 'string' ? payload.department.trim() : undefined,
      avatar: typeof payload?.avatar === 'string' ? payload.avatar.trim() : undefined,
      crmSenderEmail: typeof payload?.crmSenderEmail === 'string' ? payload.crmSenderEmail.trim() : undefined,
      crmWhatsappNumber: typeof payload?.crmWhatsappNumber === 'string' ? payload.crmWhatsappNumber.trim() : undefined,
    })

    if (!user) return NextResponse.json({ message: 'Profil tapılmadı' }, { status: 404 })
    return NextResponse.json(user)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Profil yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}
