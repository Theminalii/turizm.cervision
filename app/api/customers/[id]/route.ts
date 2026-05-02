import { NextResponse } from 'next/server'
import { deleteCustomer, getCustomer, updateCustomer } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const customer = getCustomer(Number(id))

  if (!customer) {
    return NextResponse.json({ message: 'Müştəri tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(customer)
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  try {
    const payload = await request.json()
    const customer = updateCustomer(Number(id), payload)

    if (!customer) {
      return NextResponse.json({ message: 'Müştəri tapılmadı' }, { status: 404 })
    }

    return NextResponse.json(customer)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Müştəri yenilənmədi'
    return NextResponse.json({ message }, { status: 400 })
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  const deleted = deleteCustomer(Number(id))

  if (!deleted) {
    return NextResponse.json({ message: 'Müştəri tapılmadı' }, { status: 404 })
  }

  return NextResponse.json({ success: true })
}
