// Metres in world space. The rear compound steps west around Orin's camp.
export const gates = [
  [-192, 34, 'gate', '01   SÜDTOR'],
  [-222, -68, 'guns', '02   INDUSTRIE'],
  [-222, -150, 'codes', '03   ZITADELLE'],
] as const
export const halls = {
  supply: [-244, -12, '01 · Versorgung', 25, 20, 9],
  guns: [-88, -32, '02 · Batterie', 27, 23, 11],
  copy: [-300, -120, '03 · Reaktor', 34, 26, 15],
  codes: [-190, -123, '04 · Archiv', 20, 21, 10],
  archive: [-222, -206, '05 · Kommando', 39, 25, 17],
} as const
export function citadelDistance(x: number, z: number) {
  return Math.min(
    Math.max(-272 - x, x + 60, z - 40, -74 - z),
    Math.max(-347 - x, x + 168, z + 62, -232 - z),
    Math.max(Math.abs(x + 183) - 37, Math.abs(z - 48) - 19),
  )
}
