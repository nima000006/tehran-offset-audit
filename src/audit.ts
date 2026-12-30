export type Mode = 'runtime' | 'legacy' | 'fixed'
export interface Probe { id: string; instant: string; expected: number; legacy: number }
export const ZONE = 'Asia/Tehran'
/** Fixed hand-written assertions from IANA tzdata 2022b+ history, not derived from Intl. */
export const PROBES: readonly Probe[] = [
  { id: 'winter22', instant: '2022-01-15T12:00:00Z', expected: 210, legacy: 210 },
  { id: 'summer22', instant: '2022-07-15T12:00:00Z', expected: 270, legacy: 270 },
  { id: 'before', instant: '2022-09-21T19:29:59Z', expected: 270, legacy: 270 },
  { id: 'after', instant: '2022-09-21T19:30:00Z', expected: 210, legacy: 210 },
  { id: 'spring23', instant: '2023-03-25T12:00:00Z', expected: 210, legacy: 270 },
  { id: 'summer23', instant: '2023-07-15T12:00:00Z', expected: 210, legacy: 270 },
  { id: 'winter26', instant: '2026-01-15T12:00:00Z', expected: 210, legacy: 210 },
  { id: 'summer26', instant: '2026-07-15T12:00:00Z', expected: 210, legacy: 270 },
]
export function parseOffset(label: string): number | null {
  if (label === 'GMT' || label === 'UTC') return 0
  const m = /^(?:GMT|UTC)([+-])(\d{1,2}):(\d{2})$/.exec(label)
  if (!m) return null
  const hr = Number(m[2]), min = Number(m[3])
  if (hr > 23 || min >= 60) return null
  return (m[1] === '-' ? -1 : 1) * (hr * 60 + min)
}
export function offsetLabel(minutes: number | null): string {
  if (minutes === null) return '—'
  const n = Math.abs(minutes)
  return 'UTC' + (minutes < 0 ? '−' : '+') + String(Math.floor(n/60)).padStart(2,'0') + ':' + String(n%60).padStart(2,'0')
}
export type ReadOffset = (instant: string) => number | null
export function browserOffset(instant: string): number | null {
  try {
    const date = new Date(instant)
    if (Number.isNaN(date.getTime())) return null
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, timeZoneName: 'longOffset' }).formatToParts(date)
    return parseOffset(parts.find(p => p.type === 'timeZoneName')?.value || '')
  } catch { return null }
}
export function localLabel(instant: string, minutes: number | null): string {
  if(minutes === null) return '—'
  return new Date(Date.parse(instant)+minutes*60_000).toISOString().slice(0,19).replace('T',' ')
}
export type Row = Probe & { observed: number | null; status: 'pass' | 'fail' | 'unknown'; delta: number | null }
export function audit(mode: Mode, read: ReadOffset = browserOffset): Row[] {
  return PROBES.map(p => {
    const result = mode === 'legacy' ? p.legacy : mode === 'fixed' ? 210 : read(p.instant)
    const observed = typeof result === 'number' && Number.isFinite(result) && Number.isInteger(result) && Math.abs(result) < 1440 ? result : null
    return { ...p, observed, status: observed === null ? 'unknown' : observed === p.expected ? 'pass' : 'fail', delta: observed === null ? null : observed-p.expected }
  })
}
export const summarize = (rows: readonly Row[]) => ({
  pass: rows.filter(r=>r.status==='pass').length,
  fail: rows.filter(r=>r.status==='fail').length,
  unknown: rows.filter(r=>r.status==='unknown').length,
})
export function makeReport(mode: Mode, rows: readonly Row[]) {
  return { schema: 1, zone: ZONE, mode, simulation: mode !== 'runtime', reference: 'Fixed IANA tzdata 2022b+ probes, bounded to 2022–2026', summary: summarize(rows), rows: rows.map(({id,instant,expected,observed,delta,status})=>({id,instant,expectedMinutes:expected,observedMinutes:observed,deltaMinutes:delta,status})) }
}
