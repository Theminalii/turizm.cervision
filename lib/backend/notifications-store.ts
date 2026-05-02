import fs from 'fs'
import path from 'path'

export type NotificationType =
  | 'booking'
  | 'payment'
  | 'customer'
  | 'alert'
  | 'document'
  | 'reminder'

export type StoredNotification = {
  id: number
  type: NotificationType
  title: string
  description: string
  time: string
  read: boolean
}

export type NotificationSetting = {
  id: string
  label: string
  enabled: boolean
}

export type NotificationSettingsCategory = {
  category: string
  settings: NotificationSetting[]
}

type NotificationStore = {
  notifications: StoredNotification[]
  notificationSettings: NotificationSettingsCategory[]
}

const seededStore: NotificationStore = {
  notifications: [
    {
      id: 1,
      type: 'booking',
      title: 'Yeni rezervasiya',
      description: 'Əli Həsənov İstanbul 4 Gecə paketi üçün rezervasiya etdi',
      time: '5 dəq əvvəl',
      read: false,
    },
    {
      id: 2,
      type: 'payment',
      title: 'Ödəniş alındı',
      description: 'Faktura #INV-2024-0156 üçün 2,450 AZN ödəniş qəbul edildi',
      time: '15 dəq əvvəl',
      read: false,
    },
    {
      id: 3,
      type: 'customer',
      title: 'Yeni müştəri qeydiyyatı',
      description: 'Nigar Məmmədova B2C portaldan qeydiyyatdan keçdi',
      time: '1 saat əvvəl',
      read: false,
    },
    {
      id: 4,
      type: 'alert',
      title: 'Kredit limiti xəbərdarlığı',
      description: 'Mountain View Tours agentinin kredit limiti 95%-ə çatıb',
      time: '2 saat əvvəl',
      read: true,
    },
    {
      id: 5,
      type: 'document',
      title: 'Sənəd hazırdır',
      description: 'Leyla Əliyevanın viza sənədləri hazırlanıb',
      time: '3 saat əvvəl',
      read: true,
    },
    {
      id: 6,
      type: 'booking',
      title: 'Rezervasiya ləğv edildi',
      description: 'Tural İbrahimov Antalya turunu ləğv etdi',
      time: '4 saat əvvəl',
      read: true,
    },
    {
      id: 7,
      type: 'reminder',
      title: 'Ödəniş xatırlatması',
      description: 'Silk Road Travel agentinin ödəniş müddəti 2 gün qalıb',
      time: '5 saat əvvəl',
      read: true,
    },
  ],
  notificationSettings: [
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
  ],
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function getStorePath() {
  const dataDir = path.join(process.cwd(), 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  return path.join(dataDir, 'notifications-store.json')
}

function ensureStore() {
  const storePath = getStorePath()
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
  }
  return storePath
}

function readStore(): NotificationStore {
  const storePath = ensureStore()
  try {
    const raw = fs.readFileSync(storePath, 'utf-8')
    return { ...clone(seededStore), ...JSON.parse(raw) }
  } catch {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
    return clone(seededStore)
  }
}

function writeStore(store: NotificationStore) {
  fs.writeFileSync(getStorePath(), JSON.stringify(store, null, 2))
}

export function getNotificationsPageData() {
  return readStore()
}

export function markNotificationAsRead(id: number) {
  const store = readStore()
  store.notifications = store.notifications.map((item) =>
    item.id === id ? { ...item, read: true } : item,
  )
  writeStore(store)
  return store
}

export function markAllNotificationsAsRead() {
  const store = readStore()
  store.notifications = store.notifications.map((item) => ({ ...item, read: true }))
  writeStore(store)
  return store
}

export function deleteNotification(id: number) {
  const store = readStore()
  const before = store.notifications.length
  store.notifications = store.notifications.filter((item) => item.id !== id)
  writeStore(store)
  return before !== store.notifications.length ? store : null
}

export function updateNotificationSettings(settings: NotificationSettingsCategory[]) {
  const store = readStore()
  store.notificationSettings = settings
  writeStore(store)
  return store
}

export function getTopbarNotifications() {
  return readStore().notifications.slice(0, 5)
}

export function addNotification(notification: Omit<StoredNotification, 'id'>) {
  const store = readStore()
  const nextId = store.notifications.reduce((max, item) => Math.max(max, item.id), 0) + 1

  const record: StoredNotification = {
    id: nextId,
    ...notification,
  }

  store.notifications.unshift(record)
  writeStore(store)
  return record
}

export function getDashboardNotifications() {
  const typeMap = {
    booking: 'pending',
    payment: 'success',
    customer: 'info',
    alert: 'warning',
    document: 'success',
    reminder: 'warning',
  } as const

  return readStore().notifications.slice(0, 5).map((item) => ({
    id: item.id,
    type: typeMap[item.type],
    title: item.title,
    description: item.description,
    time: item.time,
  }))
}
