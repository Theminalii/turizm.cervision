'use client'

import * as React from 'react'
import { Camera, KeyRound, Mail, Phone, Shield, User } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { toast } from '@/hooks/use-toast'

type ProfileUser = {
  id: string
  name: string
  email: string
  phone: string
  crmSenderEmail: string
  crmWhatsappNumber: string
  role: string
  department: string
  status: string
  lastLogin: string
  avatar: string
}

const emptyUser: ProfileUser = {
  id: '',
  name: '',
  email: '',
  phone: '',
  crmSenderEmail: '',
  crmWhatsappNumber: '',
  role: '',
  department: '',
  status: '',
  lastLogin: '',
  avatar: '',
}

export default function ProfilePage() {
  const [user, setUser] = React.useState<ProfileUser>(emptyUser)
  const [profileForm, setProfileForm] = React.useState({
    name: '',
    phone: '',
    department: '',
    avatar: '',
    crmSenderEmail: '',
    crmWhatsappNumber: '',
  })
  const [emailDialogOpen, setEmailDialogOpen] = React.useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = React.useState(false)
  const [newEmail, setNewEmail] = React.useState('')
  const [newPassword, setNewPassword] = React.useState('')

  const loadProfile = React.useCallback(async () => {
    try {
      const response = await fetch('/api/team/profile', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })
      if (!response.ok) return
      const data = await response.json()
      const nextUser = data.user ?? emptyUser
      setUser(nextUser)
      setProfileForm({
        name: nextUser.name ?? '',
        phone: nextUser.phone ?? '',
        department: nextUser.department ?? '',
        avatar: nextUser.avatar ?? '',
        crmSenderEmail: nextUser.crmSenderEmail ?? '',
        crmWhatsappNumber: nextUser.crmWhatsappNumber ?? '',
      })
      setNewEmail(nextUser.email ?? '')
    } catch (error) {
      console.error('Profil yüklənmədi:', error)
    }
  }, [])

  React.useEffect(() => {
    void loadProfile()
  }, [loadProfile])

  const saveProfile = async () => {
    const response = await fetch('/api/team/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    })
    if (!response.ok) {
      const error = await response.json()
      toast({ title: 'Profil yenilənmədi', description: error.message ?? 'Xəta baş verdi' })
      return
    }
    await loadProfile()
    toast({ title: 'Profil yeniləndi', description: profileForm.name })
  }

  const saveEmail = async () => {
    const response = await fetch('/api/team/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change-email', email: newEmail }),
    })
    if (!response.ok) return
    setEmailDialogOpen(false)
    await loadProfile()
  }

  const savePassword = async () => {
    const response = await fetch('/api/team/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'change-password', password: newPassword }),
    })
    if (!response.ok) return
    setPasswordDialogOpen(false)
    setNewPassword('')
    toast({ title: 'Parol yeniləndi', description: 'Yeni parol saxlanıldı' })
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil Ayarları</h1>
        <p className="text-muted-foreground">Şəxsi məlumatlar, email və parol ayarları</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Hesab</CardTitle>
            <CardDescription>Aktiv istifadəçi məlumatı</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center gap-3 text-center">
              <Avatar className="size-24">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-primary/10 text-primary text-xl">
                  {user.name.split(' ').map((n) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-lg font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <Info icon={Shield} label="Rol" value={user.role} />
              <Info icon={User} label="Şöbə" value={user.department} />
              <Info icon={Phone} label="Telefon" value={user.phone} />
              <Info icon={Mail} label="Son giriş" value={user.lastLogin} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profil Məlumatları</CardTitle>
            <CardDescription>Sidebar və sistem daxilində görünən profiliniz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ad Soyad" value={profileForm.name} onChange={(value) => setProfileForm((current) => ({ ...current, name: value }))} />
              <Field label="Telefon" value={profileForm.phone} onChange={(value) => setProfileForm((current) => ({ ...current, phone: value }))} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Şöbə" value={profileForm.department} onChange={(value) => setProfileForm((current) => ({ ...current, department: value }))} />
              <Field label="Avatar URL" value={profileForm.avatar} onChange={(value) => setProfileForm((current) => ({ ...current, avatar: value }))} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="CRM Gmail" value={profileForm.crmSenderEmail} onChange={(value) => setProfileForm((current) => ({ ...current, crmSenderEmail: value }))} />
              <Field label="CRM WhatsApp Nömrəsi" value={profileForm.crmWhatsappNumber} onChange={(value) => setProfileForm((current) => ({ ...current, crmWhatsappNumber: value }))} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void saveProfile()}>
                <Camera className="mr-2 size-4" />
                Profili Yenilə
              </Button>
              <Button variant="outline" onClick={() => setEmailDialogOpen(true)}>
                <Mail className="mr-2 size-4" />
                Emaili Dəyiş
              </Button>
              <Button variant="outline" onClick={() => setPasswordDialogOpen(true)}>
                <KeyRound className="mr-2 size-4" />
                Parolu Dəyiş
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Email Dəyişdir</DialogTitle>
            <DialogDescription>Yeni giriş email ünvanını daxil edin</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label>Yeni email</Label>
            <Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmailDialogOpen(false)}>Ləğv et</Button>
            <Button onClick={() => void saveEmail()}>Yadda saxla</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Parol Dəyişdir</DialogTitle>
            <DialogDescription>Yeni giriş parolunu daxil edin</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label>Yeni parol</Label>
            <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPasswordDialogOpen(false)}>Ləğv et</Button>
            <Button onClick={() => void savePassword()}>Parolu yenilə</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <Icon className="size-4 text-primary" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  )
}
