import { NextResponse } from 'next/server'
import { getContractDocument, saveContractDocument } from '@/lib/backend/contracts-store'

export const runtime = 'nodejs'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const document = getContractDocument(id)

  if (!document) {
    return NextResponse.json({ message: 'Sənəd tapılmadı' }, { status: 404 })
  }

  return NextResponse.json(document)
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const payload = await request.json()

  const fileName = String(payload?.fileName ?? '').trim()
  const mimeType = String(payload?.mimeType ?? '').trim()
  const dataUrl = String(payload?.dataUrl ?? '').trim()

  if (!fileName || !mimeType || !dataUrl) {
    return NextResponse.json({ message: 'Sənəd məlumatı tam deyil' }, { status: 400 })
  }

  return NextResponse.json(
    saveContractDocument({
      contractId: id,
      fileName,
      mimeType,
      dataUrl,
      uploadedAt: new Date().toISOString(),
    }),
  )
}
