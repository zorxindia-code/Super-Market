/**
 * One spelling per phone number, so "+971 50 123 4567" and "+971501234567" are the same customer:
 * digits only, keeping a leading +.
 */
export const phoneKey = (phone) => {
  const s = String(phone ?? '').trim()
  return (s.startsWith('+') ? '+' : '') + s.replace(/\D/g, '')
}
