import axios from 'axios'

export const previewMode = import.meta.env.VITE_CONTENT_MODE !== 'api'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  withCredentials: true,
  headers: { Accept: 'application/json' },
})

export function getApiError(error) {
  if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') return ''
  return error?.response?.data?.error || (error?.code === 'ECONNABORTED'
    ? 'The request timed out. Please try again.'
    : 'We could not reach the news service. Please try again shortly.')
}
