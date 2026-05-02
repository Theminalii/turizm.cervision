import { NextResponse } from 'next/server'
import { getMutablePageDataItem } from '@/lib/backend/mutable-page-data'
import { getTaskWorkflow } from '@/lib/backend/team-store'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const task = getMutablePageDataItem('tasks', id)
  if (!task) {
    return NextResponse.json({ message: 'Tapşırıq tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(getTaskWorkflow(Number(id), (task as { assignee: string }).assignee))
}
