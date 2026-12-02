import React, { createContext, useCallback, useEffect, useState } from 'react'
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

  const updateLocation = useCallback(() => {
    getCurrentLocation(highAccuracy)
      .then((position) => {
        setLocation({ location: position })
      })
      .catch(() => {
        setLocation({ location: null })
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
