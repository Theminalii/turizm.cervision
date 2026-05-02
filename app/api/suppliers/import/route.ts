import { NextResponse } from 'next/server'
import { parseSupplierImport } from '@/lib/backend/supplier-import'

export const runtime = 'nodejs'

function decodeDataUrl(dataUrl: string) {
  const match = dataUrl.match(/^data:(.*?);base64,(.*)$/)
  if (!match) {
    throw new Error('Fayl oxunmadı')
  }

  return {
    mimeType: match[1] || 'application/octet-stream',
    buffer: Buffer.from(match[2] || '', 'base64'),
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json()
    const fileName = String(payload?.fileName ?? '').trim()
    const dataUrl = String(payload?.dataUrl ?? '').trim()

    if (!fileName || !dataUrl) {
      return NextResponse.json({ message: 'Fayl məlumatı tam deyil' }, { status: 400 })
    }

    const { mimeType, buffer } = decodeDataUrl(dataUrl)
    const result = await parseSupplierImport(fileName, mimeType, buffer)
    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Import analiz olunmadı'
    return NextResponse.json({ message }, { status: 400 })
  }
}
