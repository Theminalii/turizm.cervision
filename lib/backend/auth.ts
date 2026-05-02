import { cookies } from 'next/headers'

export const AUTH_COOKIE_NAME = 'tourerp_session'

export async function getSessionUserId() {
  return (await cookies()).get(AUTH_COOKIE_NAME)?.value ?? null
}
