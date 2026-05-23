import { useEffect, useState } from 'react'

export function useLiveQuery<T>(
  queryFn: () => Promise<T> | T | undefined,
  deps: unknown[],
): T | undefined {
  const [data, setData] = useState<T | undefined>(undefined)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      try {
        const result = await queryFn()
        if (!cancelled) setData(result)
      } catch {
        if (!cancelled) setData(undefined)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return data
}
