export type Coordinates = { lat: number; lng: number }

const COORD_PATTERN = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/

export function parseCoordinates(raw?: string | null): Coordinates | null {
  if (!raw) return null

  const match = COORD_PATTERN.exec(raw)
  if (!match) return null

  const lat = Number(match[1])
  const lng = Number(match[2])

  if (Number.isNaN(lat) || Number.isNaN(lng)) return null
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null

  return { lat, lng }
}

export type LocationTreeSummary = {
  key: string
  lat: number
  lng: number
  treesCount: number
  recordsCount: number
}

// Redondeo a 4 decimales (~11 m) para agrupar el "ruido" de GPS de un mismo punto físico
// sin fusionar sedes/zonas distintas.
const CLUSTER_DECIMALS = 4

export function aggregateTreesByCoordinates(
  entries: { coordinates: Coordinates | null; treesCount: number | null }[]
): LocationTreeSummary[] {
  const groups = new Map<string, LocationTreeSummary>()

  for (const entry of entries) {
    if (!entry.coordinates) continue

    const { lat, lng } = entry.coordinates
    const key = `${lat.toFixed(CLUSTER_DECIMALS)},${lng.toFixed(CLUSTER_DECIMALS)}`
    const trees = entry.treesCount ?? 0
    const existing = groups.get(key)

    if (existing) {
      existing.treesCount += trees
      existing.recordsCount += 1
    } else {
      groups.set(key, { key, lat, lng, treesCount: trees, recordsCount: 1 })
    }
  }

  return Array.from(groups.values())
}
