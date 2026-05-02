'use client'

import * as React from 'react'
import { Shield, Search, Plus, MoreHorizontal, KeyRound, Edit, Trash2, Mail, Users, MessageCircle } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from '@/hooks/use-toast'

type UserRow = {
  id: string
  name: string
  email: string
  phone: string
  role: 'admin' | 'manager' | 'agent' | 'accountant'
  department: string
  status: 'active' | 'inactive'
  lastLogin: string
  avatar: string
}

type RoleRow = {
  id: string
  name: string
  description: string
  color: string
  userCount: number
}

type PermissionRow = {
  id: string
  label: string
  modules: string[]
}

type UserManagementResponse = {
  users: UserRow[]
  roles: RoleRow[]
  permissions: PermissionRow[]
  currentUserId: string
}

const roleLabels: Record<string, { label: string; className: string }> = {
  admin: { label: 'Administrator', className: 'bg-primary/10 text-primary' },
  manager: { label: 'Menecer', className: 'bg-purple-500/10 text-purple-500' },
  agent: { label: 'Agent', className: 'bg-blue-500/10 text-blue-500' },
  accountant: { label: 'Mühasib', className: 'bg-green-500/10 text-green-500' },
}

const statusLabels: Record<string, { label: string; className: string }> = {
  active: { label: 'Aktiv', className: 'bg-success/10 text-success' },
  inactive: { label: 'Qeyri-aktiv', className: 'bg-muted text-muted-foreground' },
}

const defaultData: UserManagementResponse = {
  users: [],
  roles: [],
  permissions: [],
  currentUserId: 'USR-001',
}

const emptyUserForm = {
  name: '',
  email: '',
  phone: '',
  role: 'agent',
  department: '',
  status: 'active',
  password: '',
}

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [roleFilter, setRoleFilter] = React.useState('all')
  const [data, setData] = React.useState<UserManagementResponse>(defaultData)
  const [userDialogOpen, setUserDialogOpen] = React.useState(false)
  const [editUser, setEditUser] = React.useState<UserRow | null>(null)
  const [userForm, setUserForm] = React.useState(emptyUserForm)
  const [emailDialogUser, setEmailDialogUser] = React.useState<UserRow | null>(null)
  const [passwordDialogUser, setPasswordDialogUser] = React.useState<UserRow | null>(null)
  const [newEmail, setNewEmail] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')

  const loadData = React.useCallback(async () => {
    try {
      const response = await fetch('/api/team/admin', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
      if (!response.ok) return
      setData(await response.json())
    } catch (error) {
      console.error('İstifadəçi məlumatları yüklənmədi:', error)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  const filteredUsers = data.users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  const activeUsers = data.users.filter((user) => user.status === 'active').length
  const chatUsers = data.users.filter((user) => user.status === 'active' && user.id !== data.currentUserId).length

  const openCreateDialog = () => {
    setEditUser(null)
    setUserForm(emptyUserForm)
    setUserDialogOpen(true)
  }

  const openEditDialog = (user: UserRow) => {
    setEditUser(user)
    setUserForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      department: user.department,
      status: user.status,
      password: '',
    })
    setUserDialogOpen(true)
  }

  const submitUser = async () => {
    try {
      const payload = {
        name: userForm.name,
        email: userForm.email,
        phone: userForm.phone,
        role: userForm.role,
        department: userForm.department,
        status: userForm.status,
        password: userForm.password,
      }

      const response = await fetch(editUser ? `/api/team/users/${editUser.id}` : '/api/team/admin', {
        method: editUser ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message ?? 'İstifadəçi yadda saxlanmadı')
      }

      await loadData()
      setUserDialogOpen(false)
      toast({
        title: editUser ? 'İstifadəçi yeniləndi' : 'İstifadəçi yaradıldı',
        description: userForm.name,
      })
    } catch (error) {
      toast({
        title: 'Əməliyyat alınmadı',
        description: error instanceof Error ? error.message : 'İstifadəçi yadda saxlanmadı',
      })
    }
  }

  const changeEmail = async () => {
    if (!emailDialogUser) return
    const response = await fetch(`/api/team/users/${emailDialogUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change-email', email: newEmail }),
    })
    if (!response.ok) return
    await loadData()
    setEmailDialogUser(null)
    setNewEmail('')
  }

  const changePassword = async () => {
    if (!passwordDialogUser) return
    const response = await fetch(`/api/team/users/${passwordDialogUser.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change-password', password: newPassword }),
    })
    if (!response.ok) return
    setPasswordDialogUser(null)
    setNewPassword('')
    toast({
      title: 'Parol yeniləndi',
      description: passwordDialogUser.name,
    })
  }

  const deleteUser = async (user: UserRow) => {
    if (!window.confirm(`${user.name} silinsin?`)) return
    const response = await fetch(`/api/team/users/${user.id}`, { method: 'DELETE' })
    if (!response.ok) {
      const error = await response.json()
      toast({ title: 'Silinmədi', description: error.message ?? 'İstifadəçi silinmədi' })
      return
    }
    await loadData()
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">İstifadəçilər və İcazələr</h1>
          <p className="text-muted-foreground">Giriş, parol, email və komanda istifadəçiləri vahid mərkəzdən idarə olunur</p>
        </div>
        <Button className="gap-2" onClick={openCreateDialog}>
          <Plus className="size-4" />
          Yeni İstifadəçi
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <SummaryCard icon={Users} title="Cəmi istifadəçi" value={String(data.users.length)} />
        <SummaryCard icon={Shield} title="Aktiv girişlər" value={String(activeUsers)} />
        <SummaryCard icon={MessageCircle} title="Chat istifadəçiləri" value={String(chatUsers)} />
      </div>

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">İstifadəçilər</TabsTrigger>
          <TabsTrigger value="roles">Rollar</TabsTrigger>
          <TabsTrigger value="permissions">İcazələr</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardTitle>İstifadəçi Siyahısı</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Axtar..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-64 pl-8"
                    />
                  </div>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-36">
                      <SelectValue placeholder="Rol" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Bütün Rollar</SelectItem>
                      {data.roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-medium">İstifadəçi</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Rol</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Şöbə</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Son Giriş</th>
                      <th className="px-4 py-3 text-left text-sm font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10">
                              <AvatarImage src={user.avatar} />
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {user.name.split(' ').map((n) => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              <p className="text-xs text-muted-foreground">{user.phone}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge variant="secondary" className={roleLabels[user.role].className}>
                            {roleLabels[user.role].label}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-sm">{user.department}</td>
                        <td className="px-4 py-4">
                          <Badge variant="secondary" className={statusLabels[user.status].className}>
                            {statusLabels[user.status].label}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-sm text-muted-foreground">{user.lastLogin}</td>
                        <td className="px-4 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                <Edit className="mr-2 size-4" />
                                Redaktə Et
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setEmailDialogUser(user); setNewEmail(user.email) }}>
                                <Mail className="mr-2 size-4" />
                                Maili Dəyiş
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setPasswordDialogUser(user); setNewPassword('') }}>
                                <KeyRound className="mr-2 size-4" />
                                Parolu Dəyiş
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => void deleteUser(user)}>
                                <Trash2 className="mr-2 size-4" />
                                Sil
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {data.roles.map((role) => (
              <Card key={role.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`flex size-12 items-center justify-center rounded-xl ${role.color}`}>
                      <Shield className="size-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{role.name}</h3>
                      <p className="text-sm text-muted-foreground">{role.description}</p>
                      <p className="text-sm text-muted-foreground mt-2">{role.userCount} istifadəçi</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>İcazə Matrisi</CardTitle>
                  <CardDescription>Rollar üzrə modul girişləri</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left text-sm font-medium">Modul</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Bax</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Yarat</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Redaktə</th>
                      <th className="px-4 py-3 text-center text-sm font-medium">Sil</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.permissions.map((perm) => (
                      <tr key={perm.id} className="border-b last:border-0">
                        <td className="px-4 py-4 font-medium">{perm.label}</td>
                        <td className="px-4 py-4 text-center"><Checkbox checked disabled /></td>
                        <td className="px-4 py-4 text-center"><Checkbox checked={perm.modules.includes('create')} disabled /></td>
                        <td className="px-4 py-4 text-center"><Checkbox checked={perm.modules.includes('edit')} disabled /></td>
                        <td className="px-4 py-4 text-center"><Checkbox checked={perm.modules.includes('delete')} disabled /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editUser ? 'İstifadəçini redaktə et' : 'Yeni istifadəçi əlavə et'}</DialogTitle>
            <DialogDescription>Giriş, rol və profil məlumatlarını idarə edin</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Ad Soyad</Label>
              <Input value={userForm.name} onChange={(e) => setUserForm((current) => ({ ...current, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={userForm.email} onChange={(e) => setUserForm((current) => ({ ...current, email: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Telefon</Label>
              <Input value={userForm.phone} onChange={(e) => setUserForm((current) => ({ ...current, phone: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Rol</Label>
                <Select value={userForm.role} onValueChange={(value) => setUserForm((current) => ({ ...current, role: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Administrator</SelectItem>
                    <SelectItem value="manager">Menecer</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                    <SelectItem value="accountant">Mühasib</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={userForm.status} onValueChange={(value) => setUserForm((current) => ({ ...current, status: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktiv</SelectItem>
                    <SelectItem value="inactive">Qeyri-aktiv</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Şöbə</Label>
              <Input value={userForm.department} onChange={(e) => setUserForm((current) => ({ ...current, department: e.target.value }))} />
            </div>
            {!editUser && (
              <div className="space-y-2">
                <Label>İlkin parol</Label>
                <Input type="password" value={userForm.password} onChange={(e) => setUserForm((current) => ({ ...current, password: e.target.value }))} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUserDialogOpen(false)}>Ləğv et</Button>
            <Button onClick={() => void submitUser()}>{editUser ? 'Yenilə' : 'Əlavə et'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={emailDialogUser !== null} onOpenChange={(open) => !open && setEmailDialogUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Maili dəyiş</DialogTitle>
            <DialogDescription>{emailDialogUser?.name} üçün yeni giriş email-i</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label>Yeni email</Label>
            <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailDialogUser(null)}>Ləğv et</Button>
            <Button onClick={() => void changeEmail()}>Yadda saxla</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={passwordDialogUser !== null} onOpenChange={(open) => !open && setPasswordDialogUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Parolu dəyiş</DialogTitle>
            <DialogDescription>{passwordDialogUser?.name} üçün yeni giriş parolu</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label>Yeni parol</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPasswordDialogUser(null)}>Ləğv et</Button>
            <Button onClick={() => void changePassword()}>Parolu yenilə</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SummaryCard({
  icon: Icon,
  title,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  value: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
          </div>
          <Icon className="size-5 text-primary" />
        </div>
      </CardContent>
    </Card>
  )
}
