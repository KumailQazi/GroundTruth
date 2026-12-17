export interface ParsedSensor {
  id: string
  metric: string
  unit: string
  lastHeight: string
  witnesses: number
}

export interface ParsedWitness {
  address: string
  status: 'ACTIVE' | 'SLASHED' | string
  stakeUgnot: number
  accepted: number
  conflicts: number
}

export interface ParsedShipment {
  id: string
  sensor: string
  window: string
  bounds: string
  escrowUgnot: number
  status: string
  excursions: number
}

export function parseGroundtruthMarkdown(md: string): {
  sensors: ParsedSensor[]
  witnesses: ParsedWitness[]
} {
  const sensors: ParsedSensor[] = []
  const witnesses: ParsedWitness[] = []

  for (const rawLine of md.split('\n')) {
    const line = rawLine.trim()
    if (line.startsWith('|') && !line.startsWith('| Sensor') && !line.startsWith('|---')) {
      const cols = line
        .split('|')
        .map((c) => c.trim().replace(/`/g, ''))
        .filter(Boolean)
      if (cols.length >= 5) {
        sensors.push({
          id: cols[0],
          metric: cols[1],
          unit: cols[2],
          lastHeight: cols[3],
          witnesses: Number.parseInt(cols[4], 10) || 0,
        })
      }
    }

    if (line.startsWith('- `g1')) {
      const addrMatch = line.match(/`(g1[a-z0-9]+)`/)
      const statusMatch = line.match(/\*\*([A-Z_]+)\*\*/)
      const stakeMatch = line.match(/Stake:\s*`(\d+)\s*ugnot`/)
      const accMatch = line.match(/Accepted:\s*`(\d+)`/)
      const confMatch = line.match(/Conflicts:\s*`(\d+)`/)
      if (addrMatch) {
        witnesses.push({
          address: addrMatch[1],
          status: statusMatch?.[1] ?? 'UNKNOWN',
          stakeUgnot: stakeMatch ? Number.parseInt(stakeMatch[1], 10) : 0,
          accepted: accMatch ? Number.parseInt(accMatch[1], 10) : 0,
          conflicts: confMatch ? Number.parseInt(confMatch[1], 10) : 0,
        })
      }
    }
  }

  return { sensors, witnesses }
}

export function parseColdchainMarkdown(md: string): ParsedShipment[] {
  const shipments: ParsedShipment[] = []
  for (const rawLine of md.split('\n')) {
    const line = rawLine.trim()
    if (line.startsWith('| #')) {
      const cols = line
        .split('|')
        .map((c) => c.trim().replace(/`/g, ''))
        .filter(Boolean)
      if (cols.length >= 7) {
        shipments.push({
          id: cols[0].replace('#', ''),
          sensor: cols[1],
          window: cols[2],
          bounds: cols[3],
          escrowUgnot: Number.parseInt(cols[4], 10) || 0,
          status: cols[5],
          excursions: Number.parseInt(cols[6], 10) || 0,
        })
      }
    }
  }
  return shipments
}

export function formatBoundsC(bounds: string): string {
  const m = bounds.match(/\[(-?\d+),\s*(-?\d+)\]/)
  if (!m) return bounds
  const minC = (Number.parseInt(m[1], 10) / 1000).toFixed(1)
  const maxC = (Number.parseInt(m[2], 10) / 1000).toFixed(1)
  return `${minC} °C – ${maxC} °C`
}

export function formatGnot(ugnot: number): string {
  return `${(ugnot / 1_000_000).toFixed(ugnot % 1_000_000 === 0 ? 1 : 2)} GNOT`
}
