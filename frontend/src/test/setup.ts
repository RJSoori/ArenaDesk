import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { useAuth } from '@/lib/auth'

afterEach(() => {
  cleanup()
  useAuth.getState().clear()
  vi.restoreAllMocks()
})
