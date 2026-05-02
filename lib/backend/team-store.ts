import fs from 'fs'
import path from 'path'
import { addNotification } from '@/lib/backend/notifications-store'

export type TeamUser = {
  id: string
  name: string
  email: string
  phone: string
  crmSenderEmail: string
  crmWhatsappNumber: string
  role: 'admin' | 'manager' | 'agent' | 'accountant'
  department: string
  status: 'active' | 'inactive'
  lastLogin: string
  avatar: string
  password: string
}

export type TaskReceipt = {
  userId: string
  seenAt: string | null
  approvedAt: string | null
  readyAt: string | null
}

export type TaskActivity = {
  id: string
  taskId: number
  type: 'created' | 'assigned' | 'seen' | 'approved' | 'ready' | 'status_changed' | 'comment'
  actorId: string
  actorName: string
  note: string
  createdAt: string
}

export type ChatMessage = {
  id: string
  conversationId: string
  fromUserId: string
  toUserId: string
  message: string
  createdAt: string
}

type TeamStore = {
  users: TeamUser[]
  taskReceipts: Record<string, TaskReceipt[]>
  taskActivities: Record<string, TaskActivity[]>
  chatMessages: ChatMessage[]
}

const seededUsers: TeamUser[] = [
  { id: 'USR-001', name: 'Anar Kərimov', email: 'anar@tourerp.az', phone: '+994 50 555 1234', crmSenderEmail: 'anar@tourerp.az', crmWhatsappNumber: '+994 50 555 1234', role: 'admin', department: 'İdarəetmə', status: 'active', lastLogin: '15 May 2024 14:30', avatar: '/avatars/anar.jpg', password: 'Admin123!' },
  { id: 'USR-002', name: 'Nigar Əliyeva', email: 'nigar@tourerp.az', phone: '+994 55 444 5678', crmSenderEmail: 'nigar@tourerp.az', crmWhatsappNumber: '+994 55 444 5678', role: 'manager', department: 'Satış', status: 'active', lastLogin: '15 May 2024 12:15', avatar: '/avatars/nigar.jpg', password: 'Manager123!' },
  { id: 'USR-003', name: 'Elvin Hüseynov', email: 'elvin@tourerp.az', phone: '+994 70 333 9876', crmSenderEmail: 'elvin@tourerp.az', crmWhatsappNumber: '+994 70 333 9876', role: 'agent', department: 'Satış', status: 'active', lastLogin: '15 May 2024 09:45', avatar: '/avatars/elvin.jpg', password: 'Agent123!' },
  { id: 'USR-004', name: 'Leyla Məmmədova', email: 'leyla@tourerp.az', phone: '+994 77 222 4567', crmSenderEmail: 'leyla@tourerp.az', crmWhatsappNumber: '+994 77 222 4567', role: 'agent', department: 'Əməliyyatlar', status: 'active', lastLogin: '14 May 2024 16:20', avatar: '/avatars/leyla.jpg', password: 'Agent123!' },
  { id: 'USR-005', name: 'Vüsal İsmayılov', email: 'vusal@tourerp.az', phone: '+994 51 666 7890', crmSenderEmail: 'vusal@tourerp.az', crmWhatsappNumber: '+994 51 666 7890', role: 'accountant', department: 'Maliyyə', status: 'inactive', lastLogin: '10 May 2024 11:00', avatar: '/avatars/vusal.jpg', password: 'Finance123!' },
]

const seededStore: TeamStore = {
  users: seededUsers,
  taskReceipts: {},
  taskActivities: {},
  chatMessages: [],
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function nowIso() {
  return new Date().toISOString()
}

function getStorePath() {
  const dataDir = path.join(process.cwd(), 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  return path.join(dataDir, 'team-store.json')
}

function ensureStore() {
  const storePath = getStorePath()
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
  }
  return storePath
}

function readStore(): TeamStore {
  const storePath = ensureStore()
  try {
    const raw = JSON.parse(fs.readFileSync(storePath, 'utf8')) as Partial<TeamStore>
    const fallbackById = new Map(seededUsers.map((user) => [user.id, user]))
    return {
      users: Array.isArray(raw.users)
        ? raw.users.map((user) => {
            const fallback = fallbackById.get((user as Partial<TeamUser>).id ?? '') ?? seededUsers[0]
            return {
              ...fallback,
              ...user,
            }
          })
        : clone(seededUsers),
      taskReceipts: raw.taskReceipts ?? {},
      taskActivities: raw.taskActivities ?? {},
      chatMessages: Array.isArray(raw.chatMessages) ? raw.chatMessages : [],
    }
  } catch {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
    return clone(seededStore)
  }
}

function writeStore(store: TeamStore) {
  fs.writeFileSync(getStorePath(), JSON.stringify(store, null, 2))
}

function sanitizeUser(user: TeamUser) {
  const { password, ...rest } = user
  return rest
}

function getConversationId(a: string, b: string) {
  return [a, b].sort().join('__')
}

function ensureTaskState(store: TeamStore, taskId: number, assigneeName?: string) {
  const key = String(taskId)
  if (!store.taskReceipts[key]) {
    const users = store.users.filter((user) => user.status === 'active')
    store.taskReceipts[key] = users.map((user) => ({
      userId: user.id,
      seenAt: null,
      approvedAt: null,
      readyAt: assigneeName && user.name === assigneeName ? null : null,
    }))
  }
  if (!store.taskActivities[key]) {
    store.taskActivities[key] = []
  }
}

function getUser(store: TeamStore, userId: string) {
  return store.users.find((user) => user.id === userId) ?? store.users[0]
}

function appendTaskActivity(
  store: TeamStore,
  taskId: number,
  actorId: string,
  type: TaskActivity['type'],
  note: string,
) {
  ensureTaskState(store, taskId)
  const actor = getUser(store, actorId)
  const activity: TaskActivity = {
    id: `${taskId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    taskId,
    type,
    actorId,
    actorName: actor.name,
    note,
    createdAt: nowIso(),
  }
  store.taskActivities[String(taskId)].unshift(activity)
  return activity
}

export function listActiveTeamUsers() {
  return readStore().users.filter((user) => user.status === 'active').map(sanitizeUser)
}

export function listTeamUsers() {
  return readStore().users.map(sanitizeUser)
}

export function getUserManagementData(currentUserId?: string | null) {
  const store = readStore()
  const users = store.users.map(sanitizeUser)
  const roles = [
    {
      id: 'admin',
      name: 'Administrator',
      description: 'Tam sistem erişimi',
      color: 'bg-primary/10 text-primary',
      userCount: users.filter((user) => user.role === 'admin').length,
    },
    {
      id: 'manager',
      name: 'Menecer',
      description: 'Əməliyyat və hesabat erişimi',
      color: 'bg-purple-500/10 text-purple-500',
      userCount: users.filter((user) => user.role === 'manager').length,
    },
    {
      id: 'agent',
      name: 'Agent',
      description: 'Rezervasiya və müştəri erişimi',
      color: 'bg-blue-500/10 text-blue-500',
      userCount: users.filter((user) => user.role === 'agent').length,
    },
    {
      id: 'accountant',
      name: 'Mühasib',
      description: 'Maliyyə və faktura erişimi',
      color: 'bg-green-500/10 text-green-500',
      userCount: users.filter((user) => user.role === 'accountant').length,
    },
  ]

  const permissions = [
    { id: 'bookings', label: 'Rezervasiyalar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'customers', label: 'Müştərilər', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'suppliers', label: 'Təchizatçılar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'invoices', label: 'Fakturalar', modules: ['view', 'create', 'edit', 'delete'] },
    { id: 'reports', label: 'Hesabatlar', modules: ['view', 'export'] },
    { id: 'settings', label: 'Parametrlər', modules: ['view', 'edit'] },
  ]

  return { users, roles, permissions, currentUserId: currentUserId ?? null }
}

export function getCurrentTeamUser(userId?: string | null) {
  if (!userId) return null
  const store = readStore()
  const current = store.users.find((user) => user.id === userId) ?? null
  return current ? sanitizeUser(current) : null
}

export function updateCurrentUserProfile(userId: string, payload: {
  name?: string
  phone?: string
  department?: string
  avatar?: string
  crmSenderEmail?: string
  crmWhatsappNumber?: string
}) {
  const store = readStore()
  const current = store.users.find((user) => user.id === userId)
  if (!current) return null

  if (typeof payload.name === 'string') current.name = payload.name
  if (typeof payload.phone === 'string') current.phone = payload.phone
  if (typeof payload.department === 'string') current.department = payload.department
  if (typeof payload.avatar === 'string') current.avatar = payload.avatar
  if (typeof payload.crmSenderEmail === 'string') current.crmSenderEmail = payload.crmSenderEmail
  if (typeof payload.crmWhatsappNumber === 'string') current.crmWhatsappNumber = payload.crmWhatsappNumber
  writeStore(store)
  return sanitizeUser(current)
}

export function logoutCurrentUser(userId?: string | null) {
  const store = readStore()
  const current = store.users.find((user) => user.id === userId) ?? null
  return current ? sanitizeUser(current) : null
}

export function authenticateTeamUser(email: string, password: string) {
  const store = readStore()
  const normalizedEmail = email.trim().toLowerCase()
  const user = store.users.find(
    (item) =>
      item.status === 'active' &&
      item.email.trim().toLowerCase() === normalizedEmail &&
      item.password === password,
  )

  if (!user) return null

  user.lastLogin = new Date().toLocaleString('az-AZ', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  writeStore(store)
  return sanitizeUser(user)
}

export function createTeamUser(payload: {
  name: string
  email: string
  phone: string
  role: TeamUser['role']
  department: string
  status?: TeamUser['status']
  password: string
}) {
  const store = readStore()
  const nextId = `USR-${String(store.users.reduce((max, user) => Math.max(max, Number(user.id.replace(/\D/g, '')) || 0), 0) + 1).padStart(3, '0')}`
  const user: TeamUser = {
    id: nextId,
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    crmSenderEmail: payload.email,
    crmWhatsappNumber: payload.phone,
    role: payload.role,
    department: payload.department,
    status: payload.status ?? 'active',
    lastLogin: 'Heç daxil olmayıb',
    avatar: '',
    password: payload.password,
  }
  store.users.push(user)
  writeStore(store)
  return sanitizeUser(user)
}

export function updateTeamUser(id: string, payload: Partial<Omit<TeamUser, 'id' | 'password'>>) {
  const store = readStore()
  const user = store.users.find((item) => item.id === id)
  if (!user) return null

  if (typeof payload.name === 'string') user.name = payload.name
  if (typeof payload.email === 'string') user.email = payload.email
  if (typeof payload.phone === 'string') user.phone = payload.phone
  if (typeof payload.email === 'string') user.crmSenderEmail = payload.email
  if (typeof payload.phone === 'string') user.crmWhatsappNumber = payload.phone
  if (typeof payload.role === 'string') user.role = payload.role as TeamUser['role']
  if (typeof payload.department === 'string') user.department = payload.department
  if (typeof payload.status === 'string') user.status = payload.status as TeamUser['status']
  if (typeof payload.lastLogin === 'string') user.lastLogin = payload.lastLogin
  if (typeof payload.avatar === 'string') user.avatar = payload.avatar

  writeStore(store)
  return sanitizeUser(user)
}

export function updateUserEmail(id: string, email: string) {
  return updateTeamUser(id, { email })
}

export function updateUserPassword(id: string, password: string) {
  const store = readStore()
  const user = store.users.find((item) => item.id === id)
  if (!user) return null
  user.password = password
  writeStore(store)
  return sanitizeUser(user)
}

export function deleteTeamUser(id: string) {
  const store = readStore()
  if (id === 'USR-001') {
    throw new Error('Əsas administrator silinə bilməz')
  }
  const before = store.users.length
  store.users = store.users.filter((user) => user.id !== id)
  writeStore(store)
  return before !== store.users.length
}

export function getTaskWorkflow(taskId: number, assigneeName?: string) {
  const store = readStore()
  ensureTaskState(store, taskId, assigneeName)
  writeStore(store)

  return {
    users: store.users,
    receipts: store.taskReceipts[String(taskId)] ?? [],
    activities: store.taskActivities[String(taskId)] ?? [],
  }
}

export function createTaskWorkflow(taskId: number, title: string, assigneeName: string, actorId = 'USR-001') {
  const store = readStore()
  ensureTaskState(store, taskId, assigneeName)
  appendTaskActivity(store, taskId, actorId, 'created', `${title} tapşırığı yaradıldı`)
  appendTaskActivity(store, taskId, actorId, 'assigned', `${assigneeName} üzərinə təyin edildi`)
  writeStore(store)

  addNotification({
    type: 'booking',
    title: 'Yeni tapşırıq təyin edildi',
    description: `${title} → ${assigneeName}`,
    time: 'indi',
    read: false,
  })
}

export function recordTaskStatusChange(taskId: number, statusLabel: string, actorId = 'USR-001') {
  const store = readStore()
  ensureTaskState(store, taskId)
  appendTaskActivity(store, taskId, actorId, 'status_changed', `Status dəyişdi: ${statusLabel}`)
  writeStore(store)
}

export function reassignTaskWorkflow(taskId: number, assigneeName: string, actorId = 'USR-001') {
  const store = readStore()
  ensureTaskState(store, taskId)
  appendTaskActivity(store, taskId, actorId, 'assigned', `${assigneeName} üzərinə yenidən təyin edildi`)
  writeStore(store)

  addNotification({
    type: 'booking',
    title: 'Tapşırıq ötürüldü',
    description: `Tapşırıq yeni icraçıya verildi: ${assigneeName}`,
    time: 'indi',
    read: false,
  })
}

export function registerTaskReceipt(
  taskId: number,
  userId: string,
  action: 'seen' | 'approved' | 'ready',
) {
  const store = readStore()
  ensureTaskState(store, taskId)
  const receipts = store.taskReceipts[String(taskId)]
  const receipt = receipts.find((item) => item.userId === userId)
  if (!receipt) {
    receipts.push({ userId, seenAt: null, approvedAt: null, readyAt: null })
  }
  const target = receipts.find((item) => item.userId === userId)!
  const stamp = nowIso()
  const actor = getUser(store, userId)

  if (action === 'seen') {
    target.seenAt = stamp
    appendTaskActivity(store, taskId, userId, 'seen', `${actor.name} tapşırığı oxudu`)
  }

  if (action === 'approved') {
    target.approvedAt = stamp
    appendTaskActivity(store, taskId, userId, 'approved', `${actor.name} tapşırığı təsdiqlədi`)
  }

  if (action === 'ready') {
    target.readyAt = stamp
    appendTaskActivity(store, taskId, userId, 'ready', `${actor.name} işi hazır olaraq işarələdi`)
  }

  writeStore(store)
  return {
    users: store.users,
    receipts: store.taskReceipts[String(taskId)],
    activities: store.taskActivities[String(taskId)],
  }
}

export function listChatData(currentUserId?: string) {
  const store = readStore()
  const activeUserId = currentUserId ?? ''
  if (!activeUserId) {
    return {
      currentUserId: '',
      users: [],
      conversations: [],
    }
  }
  const users = store.users.filter((user) => user.id !== activeUserId && user.status === 'active').map(sanitizeUser)
  const conversations = users.map((user) => {
    const conversationId = getConversationId(activeUserId, user.id)
    const messages = store.chatMessages
      .filter((message) => message.conversationId === conversationId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    return {
      user,
      conversationId,
      messages,
      lastMessage: messages[messages.length - 1] ?? null,
    }
  })

  return {
    currentUserId: activeUserId,
    users,
    conversations,
  }
}

export function sendChatMessage(toUserId: string, message: string, fromUserId?: string) {
  const store = readStore()
  const activeUserId = fromUserId ?? ''
  if (!activeUserId) {
    throw new Error('Sessiya tapılmadı')
  }
  const conversationId = getConversationId(activeUserId, toUserId)
  const record: ChatMessage = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    conversationId,
    fromUserId: activeUserId,
    toUserId,
    message,
    createdAt: nowIso(),
  }

  store.chatMessages.push(record)
  writeStore(store)

  const sender = getUser(store, activeUserId)
  const recipient = getUser(store, toUserId)
  addNotification({
    type: 'customer',
    title: 'Yeni daxili mesaj',
    description: `${sender.name} → ${recipient.name}: ${message.slice(0, 60)}`,
    time: 'indi',
    read: false,
  })

  return record
}
