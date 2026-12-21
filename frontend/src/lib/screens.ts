import type { Role } from './auth'

/**
 * Every role-restricted screen, used for both the sidebar and the route guards. These mirror the backend
 * @PreAuthorize rules; the backend is what actually enforces them.
 */
export const screens = [
  { path: '/owner', label: 'Owner dashboard', dashboard: 'owner', roles: ['OWNER'] },
  { path: '/desk', label: 'Front desk', dashboard: 'desk', roles: ['OWNER', 'FRONT_DESK'] },
  { path: '/pool', label: 'Pool deck', dashboard: 'pool', roles: ['OWNER', 'LIFEGUARD'] },
  { path: '/display', label: 'Poolside display', dashboard: 'display', roles: ['OWNER', 'DISPLAY'] },
] as const satisfies readonly { path: string; label: string; dashboard: string; roles: readonly Role[] }[]

export type Screen = (typeof screens)[number]

export const roleLabels: Record<Role, string> = {
  OWNER: 'Owner',
  FRONT_DESK: 'Front desk',
  LIFEGUARD: 'Lifeguard',
  DISPLAY: 'Display',
}

const homes: Record<Role, string> = { OWNER: '/owner', FRONT_DESK: '/desk', LIFEGUARD: '/pool', DISPLAY: '/display' }

export const homeFor = (role: Role) => homes[role]

export const canOpen = (screen: Screen, role: Role) => (screen.roles as readonly Role[]).includes(role)
