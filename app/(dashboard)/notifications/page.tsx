'use client'

import * as React from 'react'
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  CalendarCheck,
  CreditCard,
  Users,
  AlertTriangle,
  FileText,
  Plane,
  Clock,
} from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

const defaultNotifications: Array<{
  id: number
  type: string
  title: string
  description: string
  time: string
  read: boolean
  icon?: React.ComponentType<{ className?: string }>
}> = []

const defaultNotificationSettings = [
  {
    category: 'Rezervasiyalar',
    settings: [
      { id: 'new_booking', label: 'Yeni rezervasiya', enabled: true },
      { id: 'booking_cancelled', label: 'Rezervasiya ləğvi', enabled: true },
      { id: 'booking_modified', label: 'Rezervasiya dəyişikliyi', enabled: true },
    ],
  },
  {
    category: 'Ödənişlər',
    settings: [
      { id: 'payment_received', label: 'Ödəniş alındı', enabled: true },
      { id: 'payment_due', label: 'Ödəniş vaxtı yaxınlaşır', enabled: true },
      { id: 'payment_overdue', label: 'Gecikmiş ödəniş', enabled: true },
    ],
  },
  {
    category: 'Müştərilər',
    settings: [
      { id: 'new_customer', label: 'Yeni müştəri', enabled: true },
      { id: 'customer_feedback', label: 'Müştəri rəyi', enabled: false },
    ],
  },
  {
    category: 'Sistem',
    settings: [
      { id: 'credit_warning', label: 'Kredit limiti xəbərdarlığı', enabled: true },
      { id: 'document_ready', label: 'Sənəd hazırdır', enabled: true },
      { id: 'ai_insights', label: 'AI tövsiyələri', enabled: true },
    ],
  },
]

const typeColors: Record<string, string> = {
  booking: 'bg-primary/10 text-primary',
  payment: 'bg-success/10 text-success',
  customer: 'bg-blue-500/10 text-blue-500',
  alert: 'bg-warning/10 text-warning',
  document: 'bg-purple-500/10 text-purple-500',
  reminder: 'bg-orange-500/10 text-orange-500',
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  booking: CalendarCheck,
  payment: CreditCard,
  customer: Users,
  alert: AlertTriangle,
  document: FileText,
  reminder: Clock,
}

export default function NotificationsPage() {
  const [activeNotifications, setActiveNotifications] = React.useState(defaultNotifications)
  const [notificationSettings, setNotificationSettings] = React.useState(defaultNotificationSettings)
  const [settingsDraft, setSettingsDraft] = React.useState(defaultNotificationSettings)
  const unreadCount = activeNotifications.filter((n) => !n.read).length

  React.useEffect(() => {
    const loadNotifications = async () => {
      try {
        const response = await fetch('/api/page-data/notifications', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        })

        if (!response.ok) return

        const data = await response.json()
        setActiveNotifications(data.notifications ?? defaultNotifications)
        setNotificationSettings(data.notificationSettings ?? defaultNotificationSettings)
        setSettingsDraft(data.notificationSettings ?? defaultNotificationSettings)
      } catch (error) {
        console.error('Bildirişlər yüklənmədi:', error)
      }
    }

    loadNotifications()
  }, [])

  const markAllAsRead = async () => {
    setActiveNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    await fetch('/api/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark-all-read' }),
    })
  }

  const markAsRead = async (id: number) => {
    setActiveNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
    await fetch(`/api/notifications/${id}`, { method: 'PUT' })
  }

  const deleteNotification = async (id: number) => {
    setActiveNotifications((prev) => prev.filter((n) => n.id !== id))
    await fetch(`/api/notifications/${id}`, { method: 'DELETE' })
  }

  const toggleSetting = (categoryIndex: number, settingId: string, enabled: boolean) => {
    setSettingsDraft((prev) =>
      prev.map((category, index) =>
        index !== categoryIndex
          ? category
          : {
              ...category,
              settings: category.settings.map((setting) =>
                setting.id === settingId ? { ...setting, enabled } : setting,
              ),
            },
      ),
    )
  }

  const saveSettings = async () => {
    const response = await fetch('/api/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationSettings: settingsDraft }),
    })

    if (!response.ok) return

    const data = await response.json()
    setNotificationSettings(data.notificationSettings ?? settingsDraft)
    setSettingsDraft(data.notificationSettings ?? settingsDraft)
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bildirişlər</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} oxunmamış bildiriş var`
              : 'Bütün bildirişlər oxunub'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" className="gap-2" onClick={markAllAsRead}>
              <CheckCheck className="size-4" />
              Hamısını Oxunmuş Kimi İşarələ
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">
            Hamısı
            {unreadCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="unread">Oxunmamış</TabsTrigger>
          <TabsTrigger value="settings">Parametrlər</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {activeNotifications.map((notification) => {
                  const NotifIcon = typeIcons[notification.type] ?? Bell
                  return (
                    <div
                      key={notification.id}
                      className={`flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors ${
                        !notification.read ? 'bg-primary/5' : ''
                      }`}
                    >
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                          typeColors[notification.type]
                        }`}
                      >
                        <NotifIcon className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium">{notification.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {notification.description}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {notification.time}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => markAsRead(notification.id)}
                              >
                                <Check className="size-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-muted-foreground hover:text-destructive"
                              onClick={() => deleteNotification(notification.id)}
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                      {!notification.read && (
                        <span className="size-2 shrink-0 rounded-full bg-primary mt-2" />
                      )}
                    </div>
                  )
                })}
                {activeNotifications.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    <Bell className="size-12 mx-auto mb-4 opacity-50" />
                    <p>Heç bir bildiriş yoxdur</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unread" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {activeNotifications
                  .filter((n) => !n.read)
                  .map((notification) => {
                    const NotifIcon = typeIcons[notification.type] ?? Bell
                    return (
                      <div
                        key={notification.id}
                        className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors bg-primary/5"
                      >
                        <div
                          className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                            typeColors[notification.type]
                          }`}
                        >
                          <NotifIcon className="size-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">{notification.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {notification.description}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {notification.time}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                onClick={() => markAsRead(notification.id)}
                              >
                                <Check className="size-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 text-muted-foreground hover:text-destructive"
                                onClick={() => deleteNotification(notification.id)}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                        <span className="size-2 shrink-0 rounded-full bg-primary mt-2" />
                      </div>
                    )
                  })}
                {activeNotifications.filter((n) => !n.read).length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    <CheckCheck className="size-12 mx-auto mb-4 opacity-50" />
                    <p>Bütün bildirişlər oxunub</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Bildiriş Parametrləri</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {settingsDraft.map((category, index) => (
                <div key={category.category}>
                  {index > 0 && <Separator className="my-6" />}
                  <div className="space-y-4">
                    <h3 className="font-medium">{category.category}</h3>
                    <div className="space-y-3">
                      {category.settings.map((setting) => (
                        <div
                          key={setting.id}
                          className="flex items-center justify-between rounded-lg border p-3"
                        >
                          <Label htmlFor={setting.id} className="cursor-pointer">
                            {setting.label}
                          </Label>
                          <Switch
                            id={setting.id}
                            checked={setting.enabled}
                            onCheckedChange={(enabled) => toggleSetting(index, setting.id, enabled)}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex justify-end pt-4">
                <Button onClick={saveSettings} disabled={JSON.stringify(settingsDraft) === JSON.stringify(notificationSettings)}>
                  Dəyişiklikləri Saxla
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
