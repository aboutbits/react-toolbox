import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useInterval } from '../index'
import { getCurrentLocation } from './getCurrentLocation'

export type LocationContextValue = {
  location: GeolocationPosition | null
}

export const LocationContext = createContext<LocationContextValue>({
  location: null,
})

export const LocationProvider: React.FC<{
  highAccuracy: boolean
  delay: number
  children?: React.ReactNode
}> = ({ highAccuracy, delay, children }) => {
  const [location, setLocation] = useState<LocationContextValue>({
    location: null,
  })

  const lastRequestId = useRef(0)
  const lastAppliedRequestId = useRef(0)

  const updateLocation = useCallback(() => {
    const requestId = ++lastRequestId.current

    // a request that settles after a newer one must not overwrite its result
    const apply = (value: LocationContextValue) => {
      if (requestId > lastAppliedRequestId.current) {
        lastAppliedRequestId.current = requestId
        setLocation(value)
      }
    }

    getCurrentLocation(highAccuracy)
      .then((position) => {
        apply({ location: position })
      })
      .catch(() => {
        apply({ location: null })
      })
  }, [highAccuracy])

  useEffect(() => {
    updateLocation()
  }, [updateLocation])

  useInterval(() => {
    updateLocation()
  }, delay)

  return (
    <LocationContext.Provider value={location}>
      {children}
    </LocationContext.Provider>
  )
}
