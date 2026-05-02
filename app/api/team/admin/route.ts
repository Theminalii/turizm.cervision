import { NextResponse } from 'next/server'
import { getSessionUserId } from '@/lib/backend/auth'
import { createTeamUser, getCurrentTeamUser, getUserManagementData } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function GET() {
  const currentUserId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(currentUserId)

  if (!currentUserId || !currentUser) {
    return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
  }

  return NextResponse.json(getUserManagementData(currentUserId))
}

export async function POST(request: Request) {
  try {
    const currentUserId = await getSessionUserId()
    const currentUser = getCurrentTeamUser(currentUserId)

    if (!currentUserId || !currentUser) {
      return NextResponse.json({ message: 'Sessiya tapılmadı' }, { status: 401 })
    }

    const payload = await request.json()
    const user = createTeamUser({
      name: String(payload?.name ?? '').trim(),
      email: String(payload?.email ?? '').trim(),
      phone: String(payload?.phone ?? '').trim(),
      role: String(payload?.role ?? 'agent').trim() as 'admin' | 'manager' | 'agent' | 'accountant',
      department: String(payload?.department ?? '').trim(),
      status: String(payload?.status ?? 'active').trim() as 'active' | 'inactive',
      password: String(payload?.password ?? '').trim(),
    })
    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'İstifadəçi yaradılmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
