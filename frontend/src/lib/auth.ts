import { create } from 'zustand'

export type Role = 'OWNER' | 'FRONT_DESK' | 'LIFEGUARD' | 'DISPLAY'

export type User = {
  id: string
  username: string
  fullName: string
  role: Role
  arena: { id: string; name: string; timezone: string }
}

type AuthState = {
  /** Kept in memory only. A page reload gets a new one from the httpOnly refresh cookie. */
  accessToken: string | null
  user: User | null
  setToken: (token: string) => void
  setUser: (user: User) => void
  clear: () => void
}

export const useAuth = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setToken: (accessToken) => set({ accessToken }),
  setUser: (user) => set({ user }),
  clear: () => set({ accessToken: null, user: null }),
}))
