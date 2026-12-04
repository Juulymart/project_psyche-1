import { randomUUID } from 'node:crypto'
import { link, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export type ConsultationRequest = {
  id: string
  name: string
  email: string
  createdAt: string
  notifiedAt?: string
}

export const requestId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/

function directory() {
  const root = process.env.SITE_CONTENT_DIR
  if (!root) throw new Error('Request storage is disabled')
  return join(root, 'consultation-requests')
}

function requestPath(id: string) {
  if (!requestId.test(id)) throw new Error('Invalid request ID')
  return join(directory(), id + '.json')
}

export async function saveRequest(request: ConsultationRequest) {
  const destination = requestPath(request.id)
  await mkdir(directory(), { recursive: true, mode: 0o700 })
  const temporary = join(directory(), randomUUID() + '.tmp')
  try {
    await writeFile(temporary, JSON.stringify(request), { flag: 'wx', mode: 0o600 })
    await link(temporary, destination)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false
    throw error
  } finally {
    await rm(temporary, { force: true })
  }
}

export async function readRequest(id: string): Promise<ConsultationRequest> {
  return JSON.parse(await readFile(requestPath(id), 'utf8'))
}

export async function listRequests() {
  let filenames
  try {
    filenames = await readdir(directory())
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw error
  }
  const ids = filenames.filter(name => name.endsWith('.json')).map(name => name.slice(0, -5))
  const requests = await Promise.all(ids.filter(id => requestId.test(id)).map(readRequest))
  return requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function markNotified(request: ConsultationRequest) {
  const temporary = join(directory(), randomUUID() + '.tmp')
  try {
    await writeFile(temporary, JSON.stringify({ ...request, notifiedAt: new Date().toISOString() }), {
      flag: 'wx', mode: 0o600,
    })
    await rename(temporary, requestPath(request.id))
  } finally {
    await rm(temporary, { force: true })
  }
}
