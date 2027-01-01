export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const fmtNum = n => Number(n || 0).toLocaleString('en-US')
export const fmtDollars = n => {
  const v = Number(n)
  if (!Number.isFinite(v) || v <= 0) return ''
  return '$' + Math.round(v).toLocaleString('en-US')
}
export const fmtPhone = p => {
  if (!p) return ''
  const d = String(p).replace(/\D/g, '')
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : p
}
export const fmtDate = d => {
  if (!d) return ''
  const iso = String(d).slice(0, 10)
  const dt = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(dt.getTime()) ? iso : dt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}
export const parseJson = (s, fallback = []) => {
  try { return JSON.parse(s || '[]') } catch { return fallback }
}
export const fmtTrade = t => String(t || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
