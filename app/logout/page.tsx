'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogOut } from 'lucide-react'

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LogoutPage() {
  const router = useRouter()

  React.useEffect(() => {
    const run = async () => {
      try {
        await fetch('/api/team/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      } finally {
        router.replace('/login')
        router.refresh()
      }
    }

    void run()
  }, [router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/20 p-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <LogOut className="size-6" />
          </div>
          <CardTitle>Çıxış edilir...</CardTitle>
          <CardDescription className="flex items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            Sessiya bağlanır və giriş səhifəsinə yönləndirilirsiniz.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
