import { NextResponse } from 'next/server'
import { createPackage, listPackages } from '@/lib/backend/core'

export const runtime = 'nodejs'

export async function GET() {
  return NextResponse.json(listPackages())
}

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const pkg = createPackage(payload)
    return NextResponse.json(pkg, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Paket yaradılmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
