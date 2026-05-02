'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, MoreHorizontal, CheckCircle2, Circle, Clock, AlertCircle, Calendar, User } from 'lucide-react'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { createPageData, deletePageData, listPageData, updatePageData } from '@/lib/page-data-client'
import { cn } from '@/lib/utils'

type TeamUser = {
  id: string
  name: string
  email: string
  role: string
  department: string
  status: string
}

type TaskWorkflow = {
  users: TeamUser[]
  receipts: Array<{
    userId: string
    seenAt: string | null
    approvedAt: string | null
    readyAt: string | null
  }>
  activities: Array<{
    id: string
    actorName: string
    note: string
    createdAt: string
  }>
}

type TaskRow = {
  id: number
  title: string
  description: string
  booking: string
  assignee: string
  dueDate: string
  priority: 'high' | 'medium' | 'low'
  status: 'todo' | 'in_progress' | 'done'
}

type TaskFormState = {
  title: string
  description: string
  booking: string
  assignee: string
  dueDate: string
  priority: TaskRow['priority']
  status: TaskRow['status']
}

const priorityLabels: Record<TaskRow['priority'], string> = {
  high: 'Yüksək',
  medium: 'Orta',
  low: 'Aşağı',
}

const priorityStyles: Record<TaskRow['priority'], string> = {
  high: 'bg-destructive/10 text-destructive border-destructive/20',
  medium: 'bg-warning/10 text-warning border-warning/20',
  low: 'bg-muted text-muted-foreground border-muted',
}

const statusLabels: Record<TaskRow['status'], string> = {
  todo: 'Ediləcək',
  in_progress: 'Davam edir',
  done: 'Tamamlandı',
}

const statusIcons = {
  todo: Circle,
  in_progress: Clock,
  done: CheckCircle2,
}

const defaultForm: TaskFormState = {
  title: '',
  description: '',
  booking: '',
  assignee: '',
  dueDate: '',
  priority: 'medium',
  status: 'todo',
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | TaskRow['status']>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskRow['priority']>('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<TaskRow | null>(null)
  const [formState, setFormState] = useState<TaskFormState>(defaultForm)
  const [isSaving, setIsSaving] = useState(false)
  const [teamUsers, setTeamUsers] = useState<TeamUser[]>([])
  const [workflowTask, setWorkflowTask] = useState<TaskRow | null>(null)
  const [workflow, setWorkflow] = useState<TaskWorkflow | null>(null)
  const currentUserId = 'USR-001'

  const loadTasks = async () => {
    try {
      const data = await listPageData<TaskRow[]>('tasks')
      setTasks(data)
    } catch (error) {
      toast({
        title: 'Tapşırıqlar yüklənmədi',
        description: error instanceof Error ? error.message : 'Məlumat alınarkən xəta baş verdi',
      })
    }
  }

  useEffect(() => {
    void loadTasks()
    void (async () => {
      try {
        const response = await fetch('/api/team/users', { headers: { Accept: 'application/json' }, cache: 'no-store' })
        if (!response.ok) return
        setTeamUsers(await response.json())
      } catch (error) {
        console.error('İşçi siyahısı yüklənmədi:', error)
      }
    })()
  }, [])

  const filteredTasks = tasks.filter((task) => {
    const query = searchTerm.trim().toLowerCase()
    const matchesQuery =
      query.length === 0 ||
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query) ||
      task.booking.toLowerCase().includes(query) ||
      task.assignee.toLowerCase().includes(query)

    const matchesStatus = statusFilter === 'all' || task.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter
    return matchesQuery && matchesStatus && matchesPriority
  })

  const todoCount = tasks.filter((task) => task.status === 'todo').length
  const inProgressCount = tasks.filter((task) => task.status === 'in_progress').length
  const doneCount = tasks.filter((task) => task.status === 'done').length
  const overdueCount = tasks.filter((task) => new Date(task.dueDate) < new Date() && task.status !== 'done').length

  const openCreateDialog = () => {
    setEditingTask(null)
    setFormState(defaultForm)
    setDialogOpen(true)
  }

  const openEditDialog = (task: TaskRow) => {
    setEditingTask(task)
    setFormState({
      title: task.title,
      description: task.description,
      booking: task.booking,
      assignee: task.assignee,
      dueDate: task.dueDate,
      priority: task.priority,
      status: task.status,
    })
    setDialogOpen(true)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      const payload = { ...formState }

      if (editingTask) {
        await updatePageData('tasks', editingTask.id, payload)
      } else {
        const createdTask = await createPageData<TaskRow>('tasks', payload)
        await fetch(`/api/team/tasks/${createdTask.id}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reassign', assignee: payload.assignee }),
        })
      }

      await loadTasks()
      setDialogOpen(false)
      setEditingTask(null)
      setFormState(defaultForm)
      toast({
        title: editingTask ? 'Tapşırıq yeniləndi' : 'Tapşırıq yaradıldı',
        description: payload.title,
      })
    } catch (error) {
      toast({
        title: 'Yadda saxlamaq olmadı',
        description: error instanceof Error ? error.message : 'Tapşırıq yadda saxlanmadı',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const updateTaskStatus = async (task: TaskRow, status: TaskRow['status']) => {
    try {
      await updatePageData('tasks', task.id, { status })
      await fetch(`/api/team/tasks/${task.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: status === 'done' ? 'ready' : 'seen', userId: currentUserId }),
      })
      await loadTasks()
    } catch (error) {
      toast({
        title: 'Status yenilənmədi',
        description: error instanceof Error ? error.message : 'Tapşırıq statusu dəyişdirilmədi',
      })
    }
  }

  const handleAssign = async (task: TaskRow, assignee: string) => {
    try {
      await updatePageData('tasks', task.id, { assignee })
      await fetch(`/api/team/tasks/${task.id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reassign', assignee }),
      })
      await loadTasks()
      toast({
        title: 'Tapşırıq təyin olundu',
        description: `${task.title} → ${assignee}`,
      })
    } catch (error) {
      toast({
        title: 'Təyin etmə alınmadı',
        description: error instanceof Error ? error.message : 'Tapşırıq təyin olunmadı',
      })
    }
  }

  const openWorkflow = async (task: TaskRow) => {
    setWorkflowTask(task)
    try {
      const response = await fetch(`/api/team/tasks/${task.id}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      })

      if (!response.ok) return
      setWorkflow(await response.json())
    } catch (error) {
      toast({
        title: 'Workflow açılmadı',
        description: error instanceof Error ? error.message : 'Tapşırıq workflow-u alınmadı',
      })
    }
  }

  const runWorkflowAction = async (action: 'seen' | 'approved' | 'ready') => {
    if (!workflowTask) return
    const response = await fetch(`/api/team/tasks/${workflowTask.id}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, userId: currentUserId }),
    })
    if (!response.ok) return
    setWorkflow(await response.json())
    await loadTasks()
  }

  const handleDelete = async (task: TaskRow) => {
    if (!window.confirm(`${task.title} silinsin?`)) {
      return
    }

    try {
      await deletePageData('tasks', task.id)
      await loadTasks()
      toast({
        title: 'Tapşırıq silindi',
        description: task.title,
      })
    } catch (error) {
      toast({
        title: 'Silmək olmadı',
        description: error instanceof Error ? error.message : 'Tapşırıq silinmədi',
      })
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tapşırıqlar</h1>
          <p className="text-muted-foreground">
            Əməliyyat tapşırıqlarını idarə edin
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="mr-2 size-4" />
          Yeni Tapşırıq
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <Circle className="size-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todoCount}</p>
                <p className="text-xs text-muted-foreground">Ediləcək</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{inProgressCount}</p>
                <p className="text-xs text-muted-foreground">Davam Edir</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="size-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{doneCount}</p>
                <p className="text-xs text-muted-foreground">Tamamlandı</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertCircle className="size-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{overdueCount}</p>
                <p className="text-xs text-muted-foreground">Gecikmiş</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Tapşırıq Siyahısı</CardTitle>
              <CardDescription>Bütün aktiv tapşırıqlar</CardDescription>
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
              <Select value={statusFilter} onValueChange={(value: 'all' | TaskRow['status']) => setStatusFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Hamısı</SelectItem>
                  <SelectItem value="todo">Ediləcək</SelectItem>
                  <SelectItem value="in_progress">Davam edir</SelectItem>
                  <SelectItem value="done">Tamamlandı</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={(value: 'all' | TaskRow['priority']) => setPriorityFilter(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Prioritet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Hamısı</SelectItem>
                  <SelectItem value="high">Yüksək</SelectItem>
                  <SelectItem value="medium">Orta</SelectItem>
                  <SelectItem value="low">Aşağı</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredTasks.length === 0 ? (
              <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                Seçilən filter-lərə uyğun tapşırıq tapılmadı
              </div>
            ) : (
              filteredTasks.map((task) => {
                const StatusIcon = statusIcons[task.status]
                const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'done'

                return (
                  <div
                    key={task.id}
                    className={cn(
                      'flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50',
                      task.status === 'done' && 'opacity-60',
                    )}
                  >
                    <Checkbox
                      checked={task.status === 'done'}
                      className="mt-1"
                      onCheckedChange={() =>
                        void updateTaskStatus(task, task.status === 'done' ? 'todo' : 'done')
                      }
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p
                          className={cn(
                            'font-medium',
                            task.status === 'done' && 'line-through',
                          )}
                        >
                          {task.title}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {task.booking}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn('text-xs', priorityStyles[task.priority])}
                        >
                          {priorityLabels[task.priority]}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{task.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <User className="size-3" />
                          {task.assignee}
                        </div>
                        <div
                          className={cn(
                            'flex items-center gap-1',
                            isOverdue && 'text-destructive',
                          )}
                        >
                          <Calendar className="size-3" />
                          {new Date(task.dueDate).toLocaleDateString('az-AZ')}
                          {isOverdue && ' (Gecikmiş)'}
                        </div>
                        <div className="flex items-center gap-1">
                          <StatusIcon
                            className={cn(
                              'size-3',
                              task.status === 'done' && 'text-success',
                              task.status === 'in_progress' && 'text-primary',
                            )}
                          />
                          {statusLabels[task.status]}
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8 shrink-0">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => void updateTaskStatus(task, 'done')}>
                          Tamamla
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEditDialog(task)}>
                          Redaktə et
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => void openWorkflow(task)}>
                          Workflow
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => void handleAssign(task, teamUsers[0]?.name || task.assignee)}>
                          Yenidən təyin et
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => void handleDelete(task)}>
                          Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
            <DialogTitle>{editingTask ? 'Tapşırığı redaktə et' : 'Yeni tapşırıq yarat'}</DialogTitle>
            <DialogDescription>
              Tapşırıq yaradıldıqdan sonra statusunu və icraçısını bu səhifədən dəyişə bilərsiniz.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="task-title">Başlıq</Label>
              <Input
                id="task-title"
                value={formState.title}
                onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-description">Təsvir</Label>
              <Textarea
                id="task-description"
                value={formState.description}
                onChange={(event) => setFormState((current) => ({ ...current, description: event.target.value }))}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="task-booking">Rezervasiya</Label>
                <Input
                  id="task-booking"
                  value={formState.booking}
                  onChange={(event) => setFormState((current) => ({ ...current, booking: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task-assignee">İcraçı</Label>
                <Select
                  value={formState.assignee}
                  onValueChange={(value) => setFormState((current) => ({ ...current, assignee: value }))}
                >
                  <SelectTrigger id="task-assignee">
                    <SelectValue placeholder="İcraçı seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamUsers.map((user) => (
                      <SelectItem key={user.id} value={user.name}>
                        {user.name} • {user.department} • {user.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="task-due-date">Son tarix</Label>
                <Input
                  id="task-due-date"
                  type="date"
                  value={formState.dueDate}
                  onChange={(event) => setFormState((current) => ({ ...current, dueDate: event.target.value }))}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Prioritet</Label>
                <Select
                  value={formState.priority}
                  onValueChange={(value: TaskRow['priority']) =>
                    setFormState((current) => ({ ...current, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">Yüksək</SelectItem>
                    <SelectItem value="medium">Orta</SelectItem>
                    <SelectItem value="low">Aşağı</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formState.status}
                  onValueChange={(value: TaskRow['status']) =>
                    setFormState((current) => ({ ...current, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">Ediləcək</SelectItem>
                    <SelectItem value="in_progress">Davam edir</SelectItem>
                    <SelectItem value="done">Tamamlandı</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Ləğv et
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Yadda saxlanır...' : editingTask ? 'Yenilə' : 'Yarat'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={workflowTask !== null} onOpenChange={(open) => !open && setWorkflowTask(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{workflowTask?.title}</DialogTitle>
            <DialogDescription>Tapşırıq üzrə oxunma, razılıq, ötürmə və hazır statusları</DialogDescription>
          </DialogHeader>
          {workflowTask && workflow && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => void runWorkflowAction('seen')}>Oxudum</Button>
                <Button variant="outline" onClick={() => void runWorkflowAction('approved')}>Razıyam</Button>
                <Button onClick={() => void runWorkflowAction('ready')}>Hazırdır</Button>
              </div>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-3">
                  <p className="font-medium">Komanda reaksiyaları</p>
                  {workflow.receipts.map((receipt) => {
                    const user = workflow.users.find((item) => item.id === receipt.userId)
                    if (!user) return null
                    return (
                      <div key={receipt.userId} className="rounded-lg border p-3 text-sm">
                        <p className="font-medium">{user.name}</p>
                        <p className="text-muted-foreground">{user.department} • {user.role}</p>
                        <p>Oxudu: {receipt.seenAt ? new Date(receipt.seenAt).toLocaleString('az-AZ') : 'yox'}</p>
                        <p>Təsdiq: {receipt.approvedAt ? new Date(receipt.approvedAt).toLocaleString('az-AZ') : 'yox'}</p>
                        <p>Hazır: {receipt.readyAt ? new Date(receipt.readyAt).toLocaleString('az-AZ') : 'yox'}</p>
                      </div>
                    )
                  })}
                </div>
                <div className="space-y-3">
                  <p className="font-medium">Tapşırıq fəaliyyəti</p>
                  {workflow.activities.map((activity) => (
                    <div key={activity.id} className="rounded-lg border p-3 text-sm">
                      <p className="font-medium">{activity.actorName}</p>
                      <p>{activity.note}</p>
                      <p className="text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString('az-AZ')}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Tapşırığı ötür</Label>
                <Select onValueChange={(value) => void handleAssign(workflowTask, value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Aktiv işçi və ya direktor seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {teamUsers.map((user) => (
                      <SelectItem key={user.id} value={user.name}>
                        {user.name} • {user.department} • {user.role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
