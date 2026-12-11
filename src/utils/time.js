export function formatTime(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '')
  if (!match) return value || ''

  const hour = Number(match[1])
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? 'PM' : 'AM'}`
}

export function getTimeParts(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value || '')
  if (!match) return { hour: '', minute: '', period: '' }

  const hour = Number(match[1])
  return {
    hour: String(hour % 12 || 12),
    minute: match[2],
    period: hour >= 12 ? 'PM' : 'AM',
  }
}

export function to24HourTime(hour, minute, period) {
  if (!/^(?:[1-9]|1[0-2])$/.test(hour || '')) return ''
  if (!/^[0-5]\d$/.test(minute || '') || !['AM', 'PM'].includes(period)) return ''

  const hour24 = (Number(hour) % 12) + (period === 'PM' ? 12 : 0)
  return `${String(hour24).padStart(2, '0')}:${minute}`
}
