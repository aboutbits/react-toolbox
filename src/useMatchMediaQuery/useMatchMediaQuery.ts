import { useCallback, useSyncExternalStore } from 'react'

const isMatchMediaSupported = (): boolean =>
  typeof window === 'object' && typeof window.matchMedia === 'function'

const getServerSnapshot = (): undefined => undefined

function useMatchMediaQuery(query: string): boolean | undefined {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!isMatchMediaSupported()) {
        return () => undefined
      }

      const media = window.matchMedia(query)
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      media.addEventListener?.('change', onChange)

      return () => {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        media.removeEventListener?.('change', onChange)
      }
    },
    [query],
  )

  const getSnapshot = (): boolean | undefined =>
    isMatchMediaSupported() ? window.matchMedia(query).matches : undefined

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export { useMatchMediaQuery }
