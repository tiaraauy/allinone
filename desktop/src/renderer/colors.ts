import type { PastelKey } from '../core/types'

export const PASTEL: Record<PastelKey, string> = { pink: '#ffd9e6', lilac: '#e9e2fd', mint: '#d6f3e4', peach: '#ffe6cf', sky: '#dcecff', lemon: '#f7f5c4' }
// Stronger tone of each pastel, used for donut arcs, dots and meters.
export const STRONG: Record<PastelKey, string> = { pink: '#e8709b', lilac: '#8b7cf6', mint: '#3fae7d', peach: '#e88a4a', sky: '#6c8fe0', lemon: '#c9a91e' }
export const PASTEL_KEYS = Object.keys(PASTEL) as PastelKey[]
export const NEUTRAL = '#9b98a8'
