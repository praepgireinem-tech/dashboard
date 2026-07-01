'use client'

import { useMemo } from 'react'

import Typography from '@mui/material/Typography'

import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

import type { EnvironmentalMonthlyRecord } from '@/types/environmental'
import { aggregateTreesByCoordinates } from '@/utils/geo'

type Props = {
  records: EnvironmentalMonthlyRecord[]
}

// Centro de respaldo (Colombia) cuando aún no hay coordenadas registradas
const FALLBACK_CENTER: [number, number] = [4.5709, -74.2973]

const radiusForTrees = (trees: number) => Math.min(10 + Math.sqrt(Math.max(trees, 0)) * 4, 45)

const TreesMap = ({ records }: Props) => {
  const points = useMemo(
    () =>
      aggregateTreesByCoordinates(
        records.map(r => ({
          coordinates: r.coordinates ?? null,
          treesCount: r.greenAreas.plantedTreesCount
        }))
      ),
    [records]
  )

  if (points.length === 0) {
    return (
      <div className='flex items-center justify-center' style={{ minHeight: 320 }}>
        <Typography variant='body2' color='text.secondary'>
          No hay coordenadas registradas todavía.
        </Typography>
      </div>
    )
  }

  const center: [number, number] =
    points.length > 0
      ? [
          points.reduce((sum, p) => sum + p.lat, 0) / points.length,
          points.reduce((sum, p) => sum + p.lng, 0) / points.length
        ]
      : FALLBACK_CENTER

  return (
    <MapContainer
      center={center}
      zoom={points.length > 1 ? 13 : 15}
      scrollWheelZoom={false}
      style={{ height: 360, width: '100%', borderRadius: 8 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      />
      {points.map(p => (
        <CircleMarker
          key={p.key}
          center={[p.lat, p.lng]}
          radius={radiusForTrees(p.treesCount)}
          pathOptions={{ color: '#2F6F57', fillColor: '#6FAE8A', fillOpacity: 0.6, weight: 2 }}
        >
          <Tooltip direction='top' offset={[0, -8]} opacity={1}>
            <strong>{p.treesCount} árboles</strong>
            <br />
            {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
            <br />
            {p.recordsCount} registro{p.recordsCount > 1 ? 's' : ''}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}

export default TreesMap
