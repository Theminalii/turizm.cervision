'use client'

import { useEffect, useState } from 'react'
import { Upload, Search, FileText, File, Image, Download, Eye, Trash2, FolderOpen, MoreHorizontal } from 'lucide-react'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { createPageData, deletePageData, downloadJsonFile, listPageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type DocumentRow = {
  id: number
  name: string
  type: 'ticket' | 'voucher' | 'passport' | 'visa' | 'insurance' | 'other'
  booking: string
  customer: string
  size: string
  uploadedAt: string
  uploadedBy: string
  fileName?: string
  fileDataUrl?: string
}

type DocumentFormState = {
  name: string
  type: DocumentRow['type']
  booking: string
  customer: string
  size: string
  uploadedBy: string
  fileName?: string
  fileDataUrl?: string
}

const typeIcons = {
  ticket: FileText,
  voucher: File,
  passport: Image,
  visa: FileText,
  insurance: FileText,
  other: File,
}

const typeLabels: Record<DocumentRow['type'], string> = {
  ticket: 'Bilet',
  voucher: 'Voucher',
  passport: 'Pasport',
  visa: 'Viza',
  insurance: 'Sığorta',
  other: 'Digər',
}

const typeStyles: Record<DocumentRow['type'], string> = {
  ticket: 'bg-primary/10 text-primary border-primary/20',
  voucher: 'bg-success/10 text-success border-success/20',
  passport: 'bg-warning/10 text-warning border-warning/20',
  visa: 'bg-chart-5/10 text-chart-5 border-chart-5/20',
  insurance: 'bg-muted text-muted-foreground border-muted',
  other: 'bg-muted text-muted-foreground border-muted',
}

const defaultForm: DocumentFormState = {
  name: '',
  type: 'other',
  booking: '',
  customer: '',
  size: '',
  uploadedBy: '',
  fileName: '',
  fileDataUrl: '',
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | DocumentRow['type']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [formState, setFormState] = useState<DocumentFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)

  const loadDocuments = async () => {
    try {
      const data = await listPageData<DocumentRow[]>('documents')
      setDocuments(data)
    } catch (error) {
      toast({
        title: 'Sənədlər yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadDocuments()
  }, [])

  const filteredDocuments = documents.filter((document) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      document.name.toLowerCase().includes(query) ||
      document.booking.toLowerCase().includes(query) ||
      document.customer.toLowerCase().includes(query)

    const matchesType = typeFilter === 'all' || document.type === typeFilter
    return matchesQuery && matchesType
  })

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      await createPageData('documents', formState)
      await loadDocuments()
      setDialogOpen(false)
      setFormState(defaultForm)
      toast({
        title: 'Sənəd əlavə olundu',
        description: formState.name,
      })
    } catch (error) {
      toast({
        title: 'Sənəd yüklənmədi',
        description: error instanceof Error ? error.message : 'Sənəd yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      toast({
        title: 'Yalnız PDF fayllar qəbul edilir',
        description: 'Zəhmət olmasa .pdf formatında fayl seçin.',
      })
      event.target.value = ''
      return
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('Fayl oxunmadı'))
      reader.readAsDataURL(file)
    })

    const fileSizeKb = Math.round(file.size / 1024)
    setFormState((current) => ({
      ...current,
      name: current.name || file.name,
      size: `${fileSizeKb} KB`,
      fileName: file.name,
      fileDataUrl: dataUrl,
    }))
  }

  const showDocument = (document: DocumentRow) => {
    toast({
      title: document.name,
      description: `${document.customer} • ${document.size} • ${typeLabels[document.type]}`,
    })
  }

  const downloadDocument = (doc: DocumentRow) => {
    if (doc.fileDataUrl && doc.fileName) {
      const match = doc.fileDataUrl.match(/^data:(.*?);base64,(.*)$/)
      if (match) {
        const [, mimeType, base64Data] = match
        const binary = atob(base64Data)
        const array = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i += 1) {
          array[i] = binary.charCodeAt(i)
        }
        const blob = new Blob([array], { type: mimeType })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = doc.fileName
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(url)
        toast({
          title: 'PDF yükləndi',
          description: doc.fileName,
        })
        return
      }
    }

    downloadJsonFile(`${doc.name}.json`, doc)
    toast({
      title: 'Sənəd export edildi',
      description: doc.name,
    })
  }

  const handleDelete = async (document: DocumentRow) => {
    if (!window.confirm(`${document.name} silinsin?`)) {
      return
    }

    try {
      await deletePageData('documents', document.id)
      await loadDocuments()
      toast({
        title: 'Sənəd silindi',
        description: document.name,
      })
    } catch (error) {
      toast({
        title: 'Silmək olmadı',
        description: error instanceof Error ? error.message : 'Sənəd silinmədi',
      })
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sənədlər</h1>
          <p className="text-muted-foreground">
            Biletlər, voucherlar və digər sənədləri idarə edin
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Upload className="mr-2 size-4" />
          Sənəd Yüklə
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {documents.filter((document) => document.type === 'ticket').length}
                </p>
                <p className="text-xs text-muted-foreground">Biletlər</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <File className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {documents.filter((document) => document.type === 'voucher').length}
                </p>
                <p className="text-xs text-muted-foreground">Voucherlər</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-warning/10">
                <Image className="size-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {documents.filter((document) => document.type === 'passport' || document.type === 'visa').length}
                </p>
                <p className="text-xs text-muted-foreground">Sənədlər</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <FolderOpen className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{documents.length}</p>
                <p className="text-xs text-muted-foreground">Ümumi</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Sənəd Arxivi</CardTitle>
              <CardDescription>Bütün yüklənmiş sənədlər</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Sənəd axtar..."
                  className="pl-8 w-48"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={(value: 'all' | DocumentRow['type']) => setTypeFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Tip" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Hamısı</SelectItem>
                  <SelectItem value="ticket">Bilet</SelectItem>
                  <SelectItem value="voucher">Voucher</SelectItem>
                  <SelectItem value="passport">Pasport</SelectItem>
                  <SelectItem value="visa">Viza</SelectItem>
                  <SelectItem value="insurance">Sığorta</SelectItem>
                  <SelectItem value="other">Digər</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sənəd</TableHead>
                  <TableHead>Tip</TableHead>
                  <TableHead>Rezervasiya</TableHead>
                  <TableHead>Müştəri</TableHead>
                  <TableHead>Ölçü</TableHead>
                  <TableHead>Yüklənmə Tarixi</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                      Seçilən filter-lərə uyğun sənəd tapılmadı
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDocuments.map((document) => {
                    const TypeIcon = typeIcons[document.type]
                    return (
                      <TableRow key={document.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                'flex size-10 items-center justify-center rounded-lg',
                                typeStyles[document.type],
                              )}
                            >
                              <TypeIcon className="size-5" />
                            </div>
                            <span className="font-medium truncate max-w-48">{document.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn(typeStyles[document.type])}>
                            {typeLabels[document.type]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-xs">{document.booking}</span>
                        </TableCell>
                        <TableCell>{document.customer}</TableCell>
                        <TableCell>
                          <span className="text-muted-foreground">{document.size}</span>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="text-sm">
                              {new Date(document.uploadedAt).toLocaleDateString('az-AZ')}
                            </p>
                            <p className="text-xs text-muted-foreground">{document.uploadedBy}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="size-8">
                                <MoreHorizontal className="size-4" />
                                <span className="sr-only">Əməliyyatlar</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => showDocument(document)}>
                                <Eye className="mr-2 size-4" />
                                Bax
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => downloadDocument(document)}>
                                <Download className="mr-2 size-4" />
                                Yüklə
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => void handleDelete(document)}>
                                <Trash2 className="mr-2 size-4" />
                                Sil
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sənəd yüklə</DialogTitle>
            <DialogDescription>
              Fayl metadata-sını daxil edin. Sənəd yaradıldıqdan sonra dərhal arxivdə görünəcək.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="document-name">Sənəd adı</Label>
              <Input
                id="document-name"
                value={formState.name}
                onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Tip</Label>
              <Select
                value={formState.type}
                onValueChange={(value: DocumentRow['type']) =>
                  setFormState((current) => ({ ...current, type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ticket">Bilet</SelectItem>
                  <SelectItem value="voucher">Voucher</SelectItem>
                  <SelectItem value="passport">Pasport</SelectItem>
                  <SelectItem value="visa">Viza</SelectItem>
                  <SelectItem value="insurance">Sığorta</SelectItem>
                  <SelectItem value="other">Digər</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="document-booking">Rezervasiya</Label>
                <Input
                  id="document-booking"
                  value={formState.booking}
                  onChange={(event) => setFormState((current) => ({ ...current, booking: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="document-customer">Müştəri</Label>
                <Input
                  id="document-customer"
                  value={formState.customer}
                  onChange={(event) => setFormState((current) => ({ ...current, customer: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="document-size">Ölçü</Label>
                <Input
                  id="document-size"
                  value={formState.size}
                  onChange={(event) => setFormState((current) => ({ ...current, size: event.target.value }))}
                  placeholder="məs: 245 KB"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="document-uploaded-by">Yükləyən</Label>
                <Input
                  id="document-uploaded-by"
                  value={formState.uploadedBy}
                  onChange={(event) => setFormState((current) => ({ ...current, uploadedBy: event.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="document-file">PDF fayl</Label>
              <Input
                id="document-file"
                type="file"
                accept="application/pdf"
                onChange={handleFileUpload}
                required
              />
              {formState.fileName ? (
                <p className="text-sm text-muted-foreground">Seçilmiş fayl: {formState.fileName}</p>
              ) : null}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yüklənir...' : 'Yadda saxla'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
