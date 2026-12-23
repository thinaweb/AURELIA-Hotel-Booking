// Reusable validation helpers (used by every form)

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim())

// Phone: optional +, then 8-15 digits (spaces and dashes are ignored)
export const isPhone = (v) => /^\+?\d{8,15}$/.test(String(v).replace(/[\s-]/g, ''))

export const isPositiveNumber = (v) => v !== '' && v !== null && !isNaN(Number(v)) && Number(v) > 0

export const isWholeNumber = (v) => v !== '' && v !== null && Number.isInteger(Number(v)) && Number(v) >= 0

export const isFutureDate = (v) => new Date(v) > new Date()

// local date as YYYY-MM-DD
const fmt = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
export const today = () => fmt(new Date())
export const addDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return fmt(d)
}
