import { NextResponse } from 'next/server'

import { AUTH_COOKIE_NAME } from '@/lib/backend/auth'
import { authenticateTeamUser } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const email = String(payload?.email ?? '').trim()
    const password = String(payload?.password ?? '').trim()

    if (!email || !password) {
      return NextResponse.json({ message: 'Email və parol tələb olunur' }, { status: 400 })
    }

    const user = authenticateTeamUser(email, password)

    if (!user) {
      return NextResponse.json({ message: 'Email və ya parol yanlışdır' }, { status: 401 })
    }

    const response = NextResponse.json({ success: true, user })
    response.cookies.set(AUTH_COOKIE_NAME, user.id, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })

    return response
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Giriş mümkün olmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
