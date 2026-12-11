export const money = (n) => `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })} EGP`

const dayMs = 86400000
const parse = (d) => (d ? new Date(d + 'T00:00:00') : null)

export function daysLeft(end) {
  if (!end) return null
  return Math.ceil((parse(end).getTime() + dayMs - Date.now()) / dayMs)
}

/** 0..1 of the membership period that has passed, or null. */
export function membershipProgress(start, end) {
  if (!start || !end) return null
  const s = parse(start).getTime(), e = parse(end).getTime() + dayMs
  if (e <= s) return null
  return Math.min(1, Math.max(0, (Date.now() - s) / (e - s)))
}

export function bmiLabel(bmi) {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Healthy'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

export const minutes = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60) ? `${Math.round(m % 60)} min` : ''}`.trim() : `${m} min`)

export const weekday = () => new Date().toLocaleDateString('en-US', { weekday: 'long' })
export const longDate = () => new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })
