'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Plus, Search, FileText, Calendar, AlertTriangle, CheckCircle2, Clock, MoreHorizontal, Eye, Edit, Upload } from 'lucide-react'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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

type ContractRow = {
  id: string
  supplier: string
  title: string
  type: 'commission' | 'rate' | 'agent' | 'seasonal'
  startDate: string
  endDate: string
  value: number
  commission: number
  status: 'active' | 'pending' | 'expiring' | 'expired'
}

type ContractFormState = {
  supplier: string
  title: string
  type: ContractRow['type']
  startDate: string
  endDate: string
  value: string
  commission: string
  status: ContractRow['status']
}

const typeLabels: Record<ContractRow['type'], string> = {
  commission: 'Kommissiya',
  rate: 'Tarif',
  agent: 'Agent',
  seasonal: 'Mövsümi',
}

const statusLabels: Record<ContractRow['status'], string> = {
  active: 'Aktiv',
  pending: 'Gözləyir',
  expiring: 'Bitir',
  expired: 'Bitmiş',
}

const statusStyles: Record<ContractRow['status'], string> = {
  active: 'bg-success/10 text-success border-success/20',
  pending: 'bg-primary/10 text-primary border-primary/20',
  expiring: 'bg-warning/10 text-warning border-warning/20',
  expired: 'bg-muted text-muted-foreground border-muted',
}

const statusIcons = {
  active: CheckCircle2,
  pending: Clock,
  expiring: AlertTriangle,
  expired: Clock,
}

const defaultForm: ContractFormState = {
  supplier: '',
  title: '',
  type: 'commission',
  startDate: '',
  endDate: '',
  value: '',
  commission: '',
  status: 'pending',
}

function getDaysRemaining(endDate: string): number {
  const end = new Date(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function getProgressPercentage(startDate: string, endDate: string): number {
  const start = new Date(startDate).getTime()
  const end = new Date(endDate).getTime()
  const now = new Date().getTime()

  if (now >= end) return 100
  if (now <= start) return 0

  return ((now - start) / (end - start)) * 100
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<ContractRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | ContractRow['status']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingContract, setEditingContract] = useState<ContractRow | null>(null)
  const [formState, setFormState] = useState<ContractFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)
  const [previewDocument, setPreviewDocument] = useState<{ fileName: string; dataUrl: string } | null>(null)
  const [uploadTarget, setUploadTarget] = useState<ContractRow | null>(null)
  const [pendingDocument, setPendingDocument] = useState<{ fileName: string; mimeType: string; dataUrl: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const loadContracts = async () => {
    try {
      const data = await listPageData<ContractRow[]>('supplier-contracts')
      setContracts(data)
    } catch (error) {
      toast({
        title: 'Müqavilələr yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadContracts()
  }, [])

  const filteredContracts = contracts.filter((contract) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      contract.id.toLowerCase().includes(query) ||
      contract.title.toLowerCase().includes(query) ||
      contract.supplier.toLowerCase().includes(query)

    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const openCreateDialog = () => {
    setEditingContract(null)
    setFormState(defaultForm)
    setPendingDocument(null)
    setDialogOpen(true)
  }

  const openEditDialog = (contract: ContractRow) => {
    setEditingContract(contract)
    setFormState({
      supplier: contract.supplier,
      title: contract.title,
      type: contract.type,
      startDate: contract.startDate,
      endDate: contract.endDate,
      value: String(contract.value),
      commission: String(contract.commission),
      status: contract.status,
    })
    setPendingDocument(null)
    setDialogOpen(true)
  }

  const uploadContractDocument = async (contractId: string, document: { fileName: string; mimeType: string; dataUrl: string }) => {
    const response = await fetch(`/api/contracts/${contractId}/document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(document),
    })

    if (!response.ok) {
      throw new Error('Sənəd yüklənmədi')
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      const payload = {
        supplier: formState.supplier,
        title: formState.title,
        type: formState.type,
        startDate: formState.startDate,
        endDate: formState.endDate,
        value: Number(formState.value),
        commission: Number(formState.commission),
        status: formState.status,
      }

      let savedContract: ContractRow
      if (editingContract) {
        savedContract = await updatePageData('supplier-contracts', editingContract.id, payload)
      } else {
        savedContract = await createPageData('supplier-contracts', payload)
      }

      if (pendingDocument) {
        await uploadContractDocument(editingContract?.id ?? savedContract.id, pendingDocument)
      }

      await loadContracts()
      setDialogOpen(false)
      setEditingContract(null)
      setPendingDocument(null)
      setFormState(defaultForm)
      toast({
        title: editingContract ? 'Müqavilə yeniləndi' : 'Müqavilə yaradıldı',
        description: payload.title,
      })
    } catch (error) {
      toast({
        title: 'Yadda saxlamaq olmadı',
        description: error instanceof Error ? error.message : 'Müqavilə yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const showContract = async (contract: ContractRow) => {
    try {
      const response = await fetch(`/api/contracts/${contract.id}/document`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })

      if (!response.ok) {
      toast({
        title: contract.title,
        description: 'Bu müqavilə üçün sənəd yüklənməyib',
      })
      return
      }

      const document = await response.json()
      setPreviewDocument({ fileName: document.fileName, dataUrl: document.dataUrl })
    } catch (error) {
      toast({
        title: 'Sənəd açılmadı',
        description: error instanceof Error ? error.message : 'Sənəd göstərilə bilmədi',
      })
    }
  }

  const startUpload = (contract: ContractRow) => {
    setUploadTarget(contract)
    fileInputRef.current?.click()
  }

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !uploadTarget) return

    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      toast({
        title: 'PDF və Word qəbul olunur',
        description: '`.pdf`, `.doc`, `.docx` faylı seçin',
      })
      return
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('PDF oxunmadı'))
      reader.readAsDataURL(file)
    })

    const payload = {
      fileName: file.name,
      mimeType: file.type,
      dataUrl,
    }

    try {
      await uploadContractDocument(uploadTarget.id, payload)

      toast({
        title: 'Sənəd yükləndi',
        description: `${uploadTarget.title} sənədi əlavə olundu`,
      })
    } catch (error) {
      toast({
        title: 'Sənəd yüklənmədi',
        description: error instanceof Error ? error.message : 'Sənəd saxlanmadı',
      })
    } finally {
      event.target.value = ''
      setUploadTarget(null)
    }
  }

  const averageCommission =
    contracts.length > 0 ? contracts.reduce((sum, contract) => sum + contract.commission, 0) / contracts.length : 0

  return (
    <div className="p-6 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(event) => void handleFileSelected(event)}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Müqavilələr</h1>
          <p className="text-muted-foreground">
            Təchizatçı müqavilələrini idarə edin
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Yeni Müqavilə
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {contracts.filter((contract) => contract.status === 'active').length}
                </p>
                <p className="text-xs text-muted-foreground">Aktiv Müqavilə</p>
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
                  {contracts.filter((contract) => contract.status === 'expiring').length}
                </p>
                <p className="text-xs text-muted-foreground">Müddəti Bitir</p>
              </div>
              <AlertTriangle className="size-8 text-warning/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">
                  {(contracts.reduce((sum, contract) => sum + contract.value, 0) / 1000).toFixed(0)}k
                </p>
                <p className="text-xs text-muted-foreground">Ümumi Dəyər (AZN)</p>
              </div>
              <FileText className="size-8 text-primary/50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{averageCommission.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground">Ort. Kommissiya</p>
              </div>
              <Calendar className="size-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Müqavilə Siyahısı</CardTitle>
              <CardDescription>Bütün aktiv və keçmiş müqavilələr</CardDescription>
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
              <Select value={statusFilter} onValueChange={(value: 'all' | ContractRow['status']) => setStatusFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Hamısı</SelectItem>
                  <SelectItem value="active">Aktiv</SelectItem>
                  <SelectItem value="pending">Gözləyir</SelectItem>
                  <SelectItem value="expiring">Bitir</SelectItem>
                  <SelectItem value="expired">Bitmiş</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredContracts.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                Seçilən filter-lərə uyğun müqavilə tapılmadı
              </div>
            ) : (
              filteredContracts.map((contract) => {
                const StatusIcon = statusIcons[contract.status]
                const daysRemaining = getDaysRemaining(contract.endDate)
                const progress = getProgressPercentage(contract.startDate, contract.endDate)

                return (
                  <div
                    key={contract.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-muted-foreground">{contract.id}</span>
                        <Badge variant="outline">{typeLabels[contract.type]}</Badge>
                        <Badge
                          variant="outline"
                          className={cn('gap-1', statusStyles[contract.status])}
                        >
                          <StatusIcon className="size-3" />
                          {statusLabels[contract.status]}
                        </Badge>
                      </div>
                      <p className="font-medium">{contract.title}</p>
                      <p className="text-sm text-muted-foreground">{contract.supplier}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                      <div className="text-center">
                        <p className="text-lg font-bold">{contract.value.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Dəyər (AZN)</p>
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-bold">{contract.commission}%</p>
                        <p className="text-xs text-muted-foreground">Kommissiya</p>
                      </div>
                      <div className="min-w-32 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Müddət</span>
                          <span
                            className={cn(
                              'font-medium',
                              daysRemaining < 30 && daysRemaining > 0 && 'text-warning',
                              daysRemaining <= 0 && 'text-destructive',
                            )}
                          >
                            {daysRemaining > 0 ? `${daysRemaining} gün qaldı` : 'Bitib'}
                          </span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{new Date(contract.startDate).toLocaleDateString('az-AZ')}</span>
                          <span>{new Date(contract.endDate).toLocaleDateString('az-AZ')}</span>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="size-8">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => showContract(contract)}>
                            <Eye className="mr-2 size-4" />
                            Bax
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditDialog(contract)}>
                            <Edit className="mr-2 size-4" />
                            Redaktə et
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => startUpload(contract)}>
                            <Upload className="mr-2 size-4" />
                            PDF Yüklə
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
            <DialogTitle>{editingContract ? 'Müqaviləni redaktə et' : 'Yeni müqavilə yarat'}</DialogTitle>
            <DialogDescription>
              Müqavilə parametrlərini daxil edin. Siyahı və aktiv müqavilə sayları dərhal yenilənəcək.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="contract-supplier">Təchizatçı</Label>
              <Input
                id="contract-supplier"
                value={formState.supplier}
                onChange={(event) => setFormState((current) => ({ ...current, supplier: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contract-title">Başlıq</Label>
              <Input
                id="contract-title"
                value={formState.title}
                onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tip</Label>
                <Select
                  value={formState.type}
                  onValueChange={(value: ContractRow['type']) =>
                    setFormState((current) => ({ ...current, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="commission">Kommissiya</SelectItem>
                    <SelectItem value="rate">Tarif</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                    <SelectItem value="seasonal">Mövsümi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(value: ContractRow['status']) =>
                    setFormState((current) => ({ ...current, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Aktiv</SelectItem>
                    <SelectItem value="pending">Gözləyir</SelectItem>
                    <SelectItem value="expiring">Bitir</SelectItem>
                    <SelectItem value="expired">Bitmiş</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contract-start">Başlama tarixi</Label>
                <Input
                  id="contract-start"
                  type="date"
                  value={formState.startDate}
                  onChange={(event) => setFormState((current) => ({ ...current, startDate: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract-end">Bitmə tarixi</Label>
                <Input
                  id="contract-end"
                  type="date"
                  value={formState.endDate}
                  onChange={(event) => setFormState((current) => ({ ...current, endDate: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contract-value">Dəyər</Label>
                <Input
                  id="contract-value"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formState.value}
                  onChange={(event) => setFormState((current) => ({ ...current, value: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contract-commission">Kommissiya %</Label>
                <Input
                  id="contract-commission"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formState.commission}
                  onChange={(event) => setFormState((current) => ({ ...current, commission: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contract-document">Müqavilə faylı</Label>
              <Input
                id="contract-document"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={async (event) => {
                  const file = event.target.files?.[0]
                  if (!file) return

                  const dataUrl = await new Promise<string>((resolve, reject) => {
                    const reader = new FileReader()
                    reader.onload = () => resolve(String(reader.result))
                    reader.onerror = () => reject(new Error('Fayl oxunmadı'))
                    reader.readAsDataURL(file)
                  })

                  setPendingDocument({
                    fileName: file.name,
                    mimeType: file.type,
                    dataUrl,
                  })
                }}
              />
              {pendingDocument && (
                <p className="text-sm text-muted-foreground">
                  Seçilmiş fayl: {pendingDocument.fileName}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yadda saxlanır...' : editingContract ? 'Yenilə' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={previewDocument !== null} onOpenChange={(open) => !open && setPreviewDocument(null)}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{previewDocument?.fileName}</DialogTitle>
            <DialogDescription>Müqavilə sənədi önizləməsi</DialogDescription>
          </DialogHeader>
          {previewDocument && (
            previewDocument.fileName.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={previewDocument.dataUrl}
                title={previewDocument.fileName}
                className="h-[70vh] w-full rounded-lg border"
              />
            ) : (
              <div className="space-y-3 rounded-lg border p-4">
                <p className="text-sm text-muted-foreground">Bu fayl brauzerdə önizlənmir. Endirib açmaq üçün linkdən istifadə edin.</p>
                <a href={previewDocument.dataUrl} download={previewDocument.fileName} className="text-sm font-medium text-primary underline underline-offset-4">
                  Faylı yüklə
                </a>
              </div>
            )
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
