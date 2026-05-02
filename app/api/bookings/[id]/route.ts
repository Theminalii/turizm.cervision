import { NextResponse } from 'next/server'
import { deleteBooking, getBooking, updateBooking } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const booking = getBooking(Number(id))

  if (!booking) {
    return NextResponse.json({ message: 'Rezervasiya tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(booking)
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params

  try {
    const payload = await request.json()
    const booking = updateBooking(Number(id), payload)

    if (!booking) {
      return NextResponse.json({ message: 'Rezervasiya tapılmadı' }, { status: 404 })
    }

    return NextResponse.json(booking)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Rezervasiya yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const deleted = deleteBooking(Number(id))

  if (!deleted) {
    return NextResponse.json({ message: 'Rezervasiya tapılmadı' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
