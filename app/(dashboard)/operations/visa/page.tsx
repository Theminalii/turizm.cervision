'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, Eye, Upload, Clock, CheckCircle2, XCircle, AlertCircle, FileText, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'
import { createPageData, listPageData, updatePageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type VisaRow = {
  id: string
  customer: string
  country: string
  type: string
  submittedDate: string
  appointmentDate: string | null
  status: 'pending_docs' | 'submitted' | 'processing' | 'approved' | 'rejected'
  progress: number
  documents: { submitted: number; required: number }
}

type VisaFormState = {
  customer: string
  country: string
  type: string
  submittedDate: string
  appointmentDate: string
  status: VisaRow['status']
  submittedDocuments: string
  requiredDocuments: string
}

const statusIcons = {
  pending_docs: AlertCircle,
  submitted: Clock,
  processing: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
}

const statusLabels: Record<VisaRow['status'], string> = {
  pending_docs: 'Sənəd Gözləyir',
  submitted: 'Təqdim Edilib',
  processing: 'İşlənir',
  approved: 'Təsdiqlənib',
  rejected: 'Rədd Edilib',
}

const statusStyles: Record<VisaRow['status'], string> = {
  pending_docs: 'bg-warning/10 text-warning border-warning/20',
  submitted: 'bg-primary/10 text-primary border-primary/20',
  processing: 'bg-primary/10 text-primary border-primary/20',
  approved: 'bg-success/10 text-success border-success/20',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
}

const defaultForm: VisaFormState = {
  customer: '',
  country: '',
  type: '',
  submittedDate: new Date().toISOString().slice(0, 10),
  appointmentDate: '',
  status: 'pending_docs',
  submittedDocuments: '0',
  requiredDocuments: '1',
}

export default function VisaPage() {
  const [visaApplications, setVisaApplications] = useState<VisaRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | VisaRow['status']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formState, setFormState] = useState<VisaFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)

  const loadVisaApplications = async () => {
    try {
      const data = await listPageData<VisaRow[]>('visa')
      setVisaApplications(data)
    } catch (error) {
      toast({
        title: 'Viza müraciətləri yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadVisaApplications()
  }, [])

  const filteredApplications = visaApplications.filter((application) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      application.id.toLowerCase().includes(query) ||
      application.customer.toLowerCase().includes(query) ||
      application.country.toLowerCase().includes(query) ||
      application.type.toLowerCase().includes(query)

    const matchesStatus = statusFilter === 'all' || application.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      await createPageData('visa', {
        customer: formState.customer,
        country: formState.country,
        type: formState.type,
        submittedDate: formState.submittedDate,
        appointmentDate: formState.appointmentDate,
        status: formState.status,
        submittedDocuments: Number(formState.submittedDocuments),
        requiredDocuments: Number(formState.requiredDocuments),
      })

      await loadVisaApplications()
      setDialogOpen(false)
      setFormState(defaultForm)
      toast({
        title: 'Viza müraciəti yaradıldı',
        description: formState.customer,
      })
    } catch (error) {
      toast({
        title: 'Müraciət yaradılmadı',
        description: error instanceof Error ? error.message : 'Viza müraciəti yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleDocumentUpload = async (application: VisaRow) => {
    const nextSubmitted = Math.min(application.documents.submitted + 1, application.documents.required)
    const nextStatus =
      nextSubmitted >= application.documents.required
        ? 'submitted'
        : application.status === 'pending_docs'
          ? 'processing'
          : application.status

    try {
      await updatePageData('visa', application.id, {
        submittedDocuments: nextSubmitted,
        requiredDocuments: application.documents.required,
        status: nextStatus,
      })
      await loadVisaApplications()
      toast({
        title: 'Sənəd əlavə olundu',
        description: `${application.customer} üçün ${nextSubmitted}/${application.documents.required}`,
      })
    } catch (error) {
      toast({
        title: 'Sənəd əlavə olunmadı',
        description: error instanceof Error ? error.message : 'Müraciət yenilənmədi',
      })
    }
  }

  const showApplication = (application: VisaRow) => {
    toast({
      title: application.customer,
      description: `${application.country} • ${application.documents.submitted}/${application.documents.required} sənəd • ${statusLabels[application.status]}`,
    })
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Viza İşləmə</h1>
          <p className="text-muted-foreground">
            Viza müraciətlərini izləyin və idarə edin
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 size-4" />
          Yeni Müraciət
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{visaApplications.length}</p>
                <p className="text-xs text-muted-foreground">Ümumi</p>
              </div>
              <FileText className="size-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {visaApplications.filter((application) => application.status === 'pending_docs').length}
                </p>
                <p className="text-xs text-muted-foreground">Sənəd Gözləyir</p>
              </div>
              <AlertCircle className="size-8 text-warning/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {visaApplications.filter((application) => application.status === 'processing' || application.status === 'submitted').length}
                </p>
                <p className="text-xs text-muted-foreground">İşlənir</p>
              </div>
              <Clock className="size-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {visaApplications.filter((application) => application.status === 'approved').length}
                </p>
                <p className="text-xs text-muted-foreground">Təsdiqlənib</p>
              </div>
              <CheckCircle2 className="size-8 text-success/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {visaApplications.filter((application) => application.status === 'rejected').length}
                </p>
                <p className="text-xs text-muted-foreground">Rədd Edilib</p>
              </div>
              <XCircle className="size-8 text-destructive/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Viza Müraciətləri</CardTitle>
              <CardDescription>Bütün aktiv viza müraciətləri</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Axtar..."
                  className="pl-8 w-48"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={(value: 'all' | VisaRow['status']) => setStatusFilter(value)}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Hamısı</SelectItem>
                  <SelectItem value="pending_docs">Sənəd Gözləyir</SelectItem>
                  <SelectItem value="submitted">Təqdim Edilib</SelectItem>
                  <SelectItem value="processing">İşlənir</SelectItem>
                  <SelectItem value="approved">Təsdiqlənib</SelectItem>
                  <SelectItem value="rejected">Rədd Edilib</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredApplications.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                Seçilən filter-lərə uyğun viza müraciəti tapılmadı
              </div>
            ) : (
              filteredApplications.map((application) => {
                const StatusIcon = statusIcons[application.status]

                return (
                  <div
                    key={application.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="size-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {application.customer.split(' ').map((namePart) => namePart[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{application.customer}</p>
                        <p className="text-sm text-muted-foreground">{application.id}</p>
                      </div>
                    </div>

                    <div className="flex-1 grid gap-4 sm:grid-cols-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Ölkə / Tip</p>
                        <p className="font-medium">{application.country}</p>
                        <p className="text-sm text-muted-foreground">{application.type}</p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">Sənədlər</p>
                        <p className="font-medium">
                          {application.documents.submitted} / {application.documents.required}
                        </p>
                        <Progress
                          value={(application.documents.submitted / application.documents.required) * 100}
                          className="h-1.5 mt-1"
                        />
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">Görüş Tarixi</p>
                        <div className="flex items-center gap-1">
                          <Calendar className="size-3.5 text-muted-foreground" />
                          <span className="font-medium">
                            {application.appointmentDate
                              ? new Date(application.appointmentDate).toLocaleDateString('az-AZ')
                              : 'Təyin edilməyib'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <Badge
                          variant="outline"
                          className={cn('mt-1 gap-1', statusStyles[application.status])}
                        >
                          <StatusIcon className="size-3" />
                          {statusLabels[application.status]}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => void handleDocumentUpload(application)}>
                        <Upload className="mr-2 size-4" />
                        Sənəd
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => showApplication(application)}>
                        <Eye className="size-4" />
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni viza müraciəti yarat</DialogTitle>
            <DialogDescription>
              Sənəd sayına əsasən progress avtomatik hesablanacaq və müraciət siyahıya düşəcək.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="visa-customer">Müştəri</Label>
              <Input
                id="visa-customer"
                value={formState.customer}
                onChange={(event) => setFormState((current) => ({ ...current, customer: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="visa-country">Ölkə</Label>
                <Input
                  id="visa-country"
                  value={formState.country}
                  onChange={(event) => setFormState((current) => ({ ...current, country: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-type">Tip</Label>
                <Input
                  id="visa-type"
                  value={formState.type}
                  onChange={(event) => setFormState((current) => ({ ...current, type: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="visa-submitted-date">Təqdim tarixi</Label>
                <Input
                  id="visa-submitted-date"
                  type="date"
                  value={formState.submittedDate}
                  onChange={(event) => setFormState((current) => ({ ...current, submittedDate: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-appointment-date">Görüş tarixi</Label>
                <Input
                  id="visa-appointment-date"
                  type="date"
                  value={formState.appointmentDate}
                  onChange={(event) => setFormState((current) => ({ ...current, appointmentDate: event.target.value }))}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(value: VisaRow['status']) =>
                    setFormState((current) => ({ ...current, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending_docs">Sənəd Gözləyir</SelectItem>
                    <SelectItem value="submitted">Təqdim Edilib</SelectItem>
                    <SelectItem value="processing">İşlənir</SelectItem>
                    <SelectItem value="approved">Təsdiqlənib</SelectItem>
                    <SelectItem value="rejected">Rədd Edilib</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-submitted-documents">Təqdim olunan sənəd</Label>
                <Input
                  id="visa-submitted-documents"
                  type="number"
                  min="0"
                  value={formState.submittedDocuments}
                  onChange={(event) => setFormState((current) => ({ ...current, submittedDocuments: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="visa-required-documents">Tələb olunan sənəd</Label>
                <Input
                  id="visa-required-documents"
                  type="number"
                  min="1"
                  value={formState.requiredDocuments}
                  onChange={(event) => setFormState((current) => ({ ...current, requiredDocuments: event.target.value }))}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yadda saxlanır...' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
