const ERROR_MAP: Array<[RegExp, string]> = [
  [/only user-call accepted/i, 'Direct user transaction required (cannot be called via contract).'],
  [/invalid shipment window/i, 'Shipment window must be 1 to 64 blocks with startHeight > 0.'],
  [/invalid shipment parameters/i, 'Check sensor ID, seller address, temperature bounds, and max excursions.'],
  [/sensor not registered|sensor not found/i, 'Sensor ID is not registered on this network yet.'],
  [/witness not active|not an active witness/i, 'This address is not an active (unslashed) witness for the sensor.'],
  [/only sensor owner/i, 'Only the sensor owner address can register witnesses.'],
  [/insufficient stake/i, 'Witness registration requires at least 1,000,000 ugnot (1.0 GNOT) stake.'],
  [/already registered/i, 'This sensor or witness is already registered.'],
  [/stale or future height|height out of window/i, 'Block height is outside the allowed 64-block drift window.'],
  [/min interval/i, 'Wait for the sensor MinInterval blocks before submitting another reading.'],
  [/no conflict/i, 'No equivocation conflict exists at that (sensor, witness, height) coordinate.'],
  [/already resolved/i, 'That equivocation conflict has already been disputed and slashed.'],
  [/shipment not ended/i, 'Cannot settle before the shipment endHeight block is reached.'],
  [/already settled/i, 'This shipment has already been settled.'],
  [/user rejected|rejected/i, 'Transaction signature was cancelled in Adena.'],
]

export function formatGnoError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Transaction failed')
  for (const [pattern, friendly] of ERROR_MAP) {
    if (pattern.test(raw)) {
      return `${friendly} (${raw})`
    }
  }
  return raw
}
