import { redirect } from 'next/navigation'

import { LoginForm } from './login-form'
import { getSessionUserId } from '@/lib/backend/auth'
import { getCurrentTeamUser } from '@/lib/backend/team-store'

export default async function LoginPage() {
  const userId = await getSessionUserId()
  const currentUser = getCurrentTeamUser(userId)

  if (currentUser) {
    redirect('/')
  }

  return <LoginForm />
}
