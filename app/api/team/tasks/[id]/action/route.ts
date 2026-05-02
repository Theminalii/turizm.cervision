import { NextResponse } from 'next/server'
import { registerTaskReceipt, reassignTaskWorkflow } from '@/lib/backend/team-store'
import { updateMutablePageDataItem } from '@/lib/backend/mutable-page-data'

export const runtime = 'nodejs'

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const payload = await request.json()

  if (payload?.action === 'reassign') {
    const assignee = String(payload.assignee ?? '').trim()
    if (!assignee) {
      return NextResponse.json({ message: 'İcraçı tələb olunur' }, { status: 400 })
    }

    const task = updateMutablePageDataItem('tasks', id, { assignee })
    if (!task) {
      return NextResponse.json({ message: 'Tapşırıq tapılmadı' }, { status: 404 })
    }

    reassignTaskWorkflow(Number(id), assignee)
    return NextResponse.json(task)
  }

  if (payload?.action === 'seen' || payload?.action === 'approved' || payload?.action === 'ready') {
    const userId = String(payload.userId ?? 'USR-001')
    return NextResponse.json(registerTaskReceipt(Number(id), userId, payload.action))
  }

  return NextResponse.json({ message: 'Əməliyyat dəstəklənmir' }, { status: 400 })
}
