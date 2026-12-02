import { RenderResult, act, render } from '@testing-library/react'
import isMatching from 'css-mediaquery'
import { vi } from 'vitest'
import { useMatchMediaQuery } from '../useMatchMediaQuery'

let width = 500
const listeners = new Map<string, Set<() => void>>()

const listenersOf = (query: string): Set<() => void> => {
  let queryListeners = listeners.get(query)
  if (!queryListeners) {
    queryListeners = new Set()
    listeners.set(query, queryListeners)
  }
  return queryListeners
}

const resize = (newWidth: number) => {
  width = newWidth
  act(() => {
    listeners.forEach((queryListeners) => {
      queryListeners.forEach((listener) => {
        listener()
      })
    })
  })
}

beforeEach(() => {
  width = 500
  listeners.clear()

  // mock window.matchMedia (use 'css-mediaquery')
  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    return {
      media: query,
      get matches() {
        return isMatching.match(query, { width })
      },
      addEventListener: (_type: 'change', listener: () => void) => {
        listenersOf(query).add(listener)
      },
      removeEventListener: (_type: 'change', listener: () => void) => {
        listenersOf(query).delete(listener)
      },
    }
  })
})

const TestComponent = ({ query }: { query: string }) => {
  const isMatched = useMatchMediaQuery(query)
  if (isMatched) {
    return <div>visible</div>
  }
  return <div>hidden</div>
}

function renderTestComponent(query: string): RenderResult {
  return render(<TestComponent query={query} />)
}

describe('useReactSimpleMatchMedia', () => {
  it('should be visible when min width matches', () => {
    const { getByText } = renderTestComponent('(min-width : 500px)')
    expect(getByText(/visible/i)).toBeInTheDocument()
  })

  it('should not be visible min does not match', () => {
    const { getByText } = renderTestComponent('(min-width : 600px)')
    expect(getByText(/hidden/i)).toBeInTheDocument()
  })

  it('should be visible if between matches', () => {
    const { getByText } = renderTestComponent(
      '(min-width : 500px) and (max-width: 600px)',
    )
    expect(getByText(/visible/i)).toBeInTheDocument()
  })

  it('should update when the media query result changes', () => {
    const { getByText } = renderTestComponent('(min-width : 600px)')
    expect(getByText(/hidden/i)).toBeInTheDocument()

    resize(700)
    expect(getByText(/visible/i)).toBeInTheDocument()

    resize(500)
    expect(getByText(/hidden/i)).toBeInTheDocument()
  })

  it('should remove the listener on unmount', () => {
    const { unmount } = renderTestComponent('(min-width : 600px)')
    expect(listenersOf('(min-width : 600px)').size).toBe(1)

    unmount()
    expect(listenersOf('(min-width : 600px)').size).toBe(0)
  })

  it('should subscribe to the new query when the query changes', () => {
    const { getByText, rerender } = renderTestComponent('(min-width : 600px)')

    rerender(<TestComponent query="(min-width : 400px)" />)
    expect(getByText(/visible/i)).toBeInTheDocument()
    expect(listenersOf('(min-width : 600px)').size).toBe(0)
    expect(listenersOf('(min-width : 400px)').size).toBe(1)
  })
})
