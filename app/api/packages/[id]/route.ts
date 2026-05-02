import { NextResponse } from 'next/server'
import { deletePackage, getPackage, updatePackage } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const pkg = getPackage(Number(id))

  if (!pkg) {
    return NextResponse.json({ message: 'Paket tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(pkg)
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  try {
    const payload = await request.json()
    const pkg = updatePackage(Number(id), payload)

    if (!pkg) {
      return NextResponse.json({ message: 'Paket tapılmadı' }, { status: 404 })
    }

    return NextResponse.json(pkg)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Paket yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const deleted = deletePackage(Number(id))

  if (!deleted) {
    return NextResponse.json({ message: 'Paket tapılmadı' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
