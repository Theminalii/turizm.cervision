import { fetchJson } from '@/lib/api-client'

export async function listPageData<T>(key: string) {
  return fetchJson<T>(`/api/page-data/${key}`)
}

export async function createPageData<T>(key: string, payload: unknown) {
  return fetchJson<T>(`/api/page-data/${key}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export async function updatePageData<T>(key: string, id: string | number, payload: unknown) {
  return fetchJson<T>(`/api/page-data/${key}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

export async function deletePageData(key: string, id: string | number) {
  return fetchJson<{ success: boolean }>(`/api/page-data/${key}/${id}`, {
    method: 'DELETE',
  })
}

export async function postPageDataAction<T>(
  key: string,
  id: string | number,
  action: string,
  payload?: unknown,
) {
  return fetchJson<T>(`/api/page-data/${key}/${id}/${action}`, {
    method: 'POST',
    headers: payload === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: payload === undefined ? undefined : JSON.stringify(payload),
  })
}

export function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
