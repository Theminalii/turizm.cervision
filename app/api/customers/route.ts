import { NextResponse } from 'next/server'
import { createCustomer, listCustomers } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json(listCustomers())
}

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const customer = createCustomer(payload)
    return NextResponse.json(customer, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Müştəri yaradılmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
