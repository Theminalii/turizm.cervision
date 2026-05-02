import { NextResponse } from 'next/server'
import { createBooking, listBookings } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json(listBookings())
}

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const booking = createBooking(payload)
    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Rezervasiya yaradılmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
