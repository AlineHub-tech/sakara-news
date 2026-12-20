import { useEffect, useState } from 'react'
import { api, getApiError, previewMode } from './client.js'

export default function useRemoteData(url, params = {}, previewData = [], enabled = true) {
  const paramsKey = JSON.stringify(params)
  const [state, setState] = useState({ data: previewMode ? previewData : [], pagination: null, loading: false, error: '' })

  useEffect(() => {
    if (previewMode || !enabled) {
      setState({ data: previewMode ? previewData : [], pagination: null, loading: false, error: '' })
      return undefined
    }
    const controller = new AbortController()
    setState({ data: [], pagination: null, loading: true, error: '' })
    api.get(url, { params: JSON.parse(paramsKey), signal: controller.signal })
      .then((response) => setState({ data: response.data?.data ?? response.data, pagination: response.data?.pagination || null, loading: false, error: '' }))
      .catch((error) => {
        const message = getApiError(error)
        if (message) setState({ data: [], pagination: null, loading: false, error: message })
      })
    return () => controller.abort()
  }, [enabled, paramsKey, url])

  return { ...state, isPreview: previewMode }
}
