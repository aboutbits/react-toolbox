import { cleanup, renderHook } from '@testing-library/react'
import { vi } from 'vitest'
import { useInterval } from '../useInterval'

afterEach(cleanup)
vi.useFakeTimers()

test('it should execute the callback after every interval', function () {
  const handler = vi.fn()

  renderHook(() => {
    useInterval(handler, 100)
  })

  expect(handler).toHaveBeenCalledTimes(0)
  vi.advanceTimersByTime(500)
  expect(handler).toHaveBeenCalledTimes(5)
})

test('if you pass a `delay` of `null`, the timer is "paused"', () => {
  const handler = vi.fn()

  renderHook(() => {
    useInterval(handler, null)
  })

  vi.advanceTimersByTime(5000)
  expect(handler).toHaveBeenCalledTimes(0)
})

test('if you pass a new `handler`, the timer will not restart', () => {
  const handler1 = vi.fn()
  const handler2 = vi.fn()
  let handler = handler1

  const { rerender } = renderHook(() => {
    useInterval(handler, 1000)
  })

  vi.advanceTimersByTime(500)

  handler = handler2
  rerender()

  vi.advanceTimersByTime(500)
  expect(handler1).toHaveBeenCalledTimes(0)
  expect(handler2).toHaveBeenCalledTimes(1)
})

test('if you pass a new `delay`, it will cancel the current timer and start a new one', () => {
  const handler = vi.fn()
  let delay = 500

  const { rerender } = renderHook(() => {
    useInterval(handler, delay)
  })

  vi.advanceTimersByTime(1000)
  expect(handler).toHaveBeenCalledTimes(2)

  delay = 1000
  rerender()
  vi.advanceTimersByTime(5000)
  expect(handler).toHaveBeenCalledTimes(7)
})

test('if you pass a new `delay` of `null`, it will cancel the current timer and "pause"', () => {
  const handler = vi.fn()
  let delay: number | null = 500

  const { rerender } = renderHook(() => {
    useInterval(handler, delay)
  })

  vi.advanceTimersByTime(1000)
  expect(handler).toHaveBeenCalledTimes(2)

  delay = null
  rerender()
  vi.advanceTimersByTime(5000)
  expect(handler).toHaveBeenCalledTimes(2)
})

test('passing the same parameters causes no change in the timer', () => {
  const handler = vi.fn()

  const { rerender } = renderHook(() => {
    useInterval(handler, 1000)
  })

  vi.advanceTimersByTime(500)

  rerender()

  vi.advanceTimersByTime(500)
  expect(handler).toHaveBeenCalledTimes(1)
})
