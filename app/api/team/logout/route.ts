import { NextResponse } from 'next/server'
import { AUTH_COOKIE_NAME, getSessionUserId } from '@/lib/backend/auth'
import { logoutCurrentUser } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function POST() {
  const userId = await getSessionUserId()
  const response = NextResponse.json({
    success: true,
    user: logoutCurrentUser(userId),
  })
  response.cookies.delete(AUTH_COOKIE_NAME)
  return response
}
