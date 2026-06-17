import { useState, useEffect, useCallback } from 'react'

export function useModelData() {
  const [modelData, setModelData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)

  const fetchModel = useCallback(() => {
    setLoading(true)
    setError(null)
    fetch('/model_assets.json?v=' + Date.now())
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then(data => { setModelData(data); setLoading(false) })
      .catch(err => { setError(err.message); setLoading(false) })
  }, [])

  useEffect(() => {
    fetchModel()
  }, [fetchModel, version])

  const reload = useCallback(() => {
    setVersion(v => v + 1)
  }, [])

  return { modelData, loading, error, reload }
}
