import type {
  ChatRequest,
  ChatResponse,
  IndexRequest,
  IndexResponse,
  PagesResponse,
  DeleteResponse,
} from '../types/api'

const API_BASE = '/api'

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(error.detail || `HTTP ${response.status}`)
  }
  return response.json()
}

export async function sendChatMessage(request: ChatRequest): Promise<ChatResponse> {
  const response = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  return handleResponse<ChatResponse>(response)
}

export async function indexPage(request: IndexRequest): Promise<IndexResponse> {
  const response = await fetch(`${API_BASE}/index`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  return handleResponse<IndexResponse>(response)
}

export async function getPages(): Promise<PagesResponse> {
  const response = await fetch(`${API_BASE}/pages`)
  return handleResponse<PagesResponse>(response)
}

export async function deletePage(pageId: string): Promise<DeleteResponse> {
  const response = await fetch(`${API_BASE}/pages/${pageId}`, {
    method: 'DELETE',
  })
  return handleResponse<DeleteResponse>(response)
}
