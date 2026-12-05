import { getHostToken } from '../auth/token'

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  detail: unknown

  constructor(status: number, message: string, detail?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function extractMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') return fallback

  const detail = (body as { detail?: unknown }).detail
  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => {
        if (item && typeof item === 'object' && 'msg' in item) {
          return String((item as { msg: unknown }).msg)
        }
        return null
      })
      .filter((message): message is string => Boolean(message))

    if (messages.length > 0) return messages.join('; ')
  }

  return fallback
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown }

async function send(
  path: string,
  { body, headers, ...init }: RequestOptions,
): Promise<Response> {
  const finalHeaders = new Headers(headers)
  finalHeaders.set('Accept', 'application/json')

  // FormData lleva su propio Content-Type con el boundary.
  const isFormData = body instanceof FormData
  if (body !== undefined && !isFormData) {
    finalHeaders.set('Content-Type', 'application/json')
  }

  // Las llamadas del estudiante envían su propio token de invitado.
  const token = getHostToken()
  if (token && !finalHeaders.has('Authorization')) {
    finalHeaders.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: finalHeaders,
    body:
      body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  })

  if (!response.ok) {
    let parsed: unknown = null
    try {
      parsed = await response.json()
    } catch {
      // Algunos errores no traen body JSON.
    }
    throw new ApiError(
      response.status,
      extractMessage(parsed, `Error ${response.status}`),
      parsed,
    )
  }

  return response
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const response = await send(path, options)
  if (response.status === 204) return undefined as T

  const text = await response.text()
  if (!text) return undefined as T

  return JSON.parse(text) as T
}
