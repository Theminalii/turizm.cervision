'use client'

import { Bell, CheckCircle2, AlertCircle, Clock, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const defaultNotifications: DashboardNotification[] = []

const typeIcons = {
  success: CheckCircle2,
  warning: AlertCircle,
  info: Info,
  pending: Clock,
  error: AlertCircle,
}

const typeStyles = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-primary/10 text-primary',
  pending: 'bg-muted text-muted-foreground',
  error: 'bg-destructive/10 text-destructive',
}

type DashboardNotification = {
  id: number
  type: 'success' | 'warning' | 'info' | 'pending' | 'error'
  title: string
  description: string
  time: string
}

export function NotificationsPanel({
  notifications = defaultNotifications,
}: {
  notifications?: DashboardNotification[]
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Bell className="size-5" />
          <CardTitle>Bildirişlər</CardTitle>
        </div>
        <CardDescription>Son sistem bildirişləri</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {notifications.length === 0 && (
            <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
              Hələ bildiriş yoxdur
            </div>
          )}
          {notifications.map((notification) => {
            const Icon = typeIcons[notification.type as keyof typeof typeIcons]
            return (
              <div
                key={notification.id}
                className="flex gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50"
              >
                <div
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full',
                    typeStyles[notification.type as keyof typeof typeStyles]
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{notification.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                    {notification.description}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
