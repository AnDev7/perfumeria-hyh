import { useCallback, useEffect, useState } from 'react'
import { listProducts } from './products'

export function useProducts({ includeHidden = false } = {}) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(async () => {
    try {
      setProducts(await listProducts({ includeHidden }))
      setError(null)
    } catch (e) {
      setError(e.message || 'Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }, [includeHidden])

  useEffect(() => {
    reload()
  }, [reload])

  return { products, loading, error, reload }
}
