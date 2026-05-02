import fs from 'fs'
import path from 'path'

export type ContractDocument = {
  contractId: string
  fileName: string
  mimeType: string
  dataUrl: string
  uploadedAt: string
}

type ContractsStore = {
  documents: ContractDocument[]
}

const seededStore: ContractsStore = {
  documents: [],
}

function getStorePath() {
  const dataDir = path.join(process.cwd(), 'data')
  fs.mkdirSync(dataDir, { recursive: true })
  return path.join(dataDir, 'contracts-store.json')
}

function readStore(): ContractsStore {
  const storePath = getStorePath()
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
    return seededStore
  }

  try {
    const raw = JSON.parse(fs.readFileSync(storePath, 'utf8')) as Partial<ContractsStore>
    return {
      documents: Array.isArray(raw.documents) ? raw.documents : [],
    }
  } catch {
    fs.writeFileSync(storePath, JSON.stringify(seededStore, null, 2))
    return seededStore
  }
}

function writeStore(store: ContractsStore) {
  fs.writeFileSync(getStorePath(), JSON.stringify(store, null, 2))
}

export function getContractDocument(contractId: string) {
  return readStore().documents.find((item) => item.contractId === contractId) ?? null
}

export function saveContractDocument(document: ContractDocument) {
  const store = readStore()
  const index = store.documents.findIndex((item) => item.contractId === document.contractId)
  if (index >= 0) {
    store.documents[index] = document
  } else {
    store.documents.push(document)
  }
  writeStore(store)
  return document
}
