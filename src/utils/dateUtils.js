/**
 * Date and time utilities for CampusPulse (Asia/Kolkata IST)
 */

/**
 * Converts any ISO timestamp or UTC string into a 'YYYY-MM-DDTHH:mm' string
 * representing the exact wall-clock time in Indian Standard Time (Asia/Kolkata, UTC+05:30).
 * Used for <input type="datetime-local" /> values.
 */
export function isoToIstInput(isoString) {
  if (!isoString) return ''
  try {
    const d = new Date(isoString)
    if (isNaN(d.getTime())) return ''

    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })

    const parts = formatter.formatToParts(d)
    const pMap = {}
    for (const p of parts) {
      pMap[p.type] = p.value
    }

    return `${pMap.year}-${pMap.month}-${pMap.day}T${pMap.hour}:${pMap.minute}`
  } catch {
    return ''
  }
}

/**
 * Converts a 'YYYY-MM-DDTHH:mm' string from <input type="datetime-local"> into
 * an ISO-8601 string explicitly pinned to the Asia/Kolkata (+05:30) timezone.
 */
export function istInputToIso(localInputString) {
  if (!localInputString) return null
  // localInputString is 'YYYY-MM-DDTHH:mm'
  return `${localInputString}:00+05:30`
}

/**
 * Formats a timestamp to a friendly IST string (e.g. "Friday, 20 November 2026 at 10:00 AM IST")
 */
export function formatIstDateTime(isoString) {
  if (!isoString) return ''
  try {
    const d = new Date(isoString)
    if (isNaN(d.getTime())) return String(isoString)

    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(d) + ' IST'
  } catch {
    return String(isoString)
  }
}

/**
 * Formats start and end into a concise IST range for list cards
 */
export function formatIstRange(startsAt, endsAt) {
  if (!startsAt) return ''
  try {
    const s = new Date(startsAt)
    const e = endsAt ? new Date(endsAt) : null

    const dateStr = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(s)

    const startTimeStr = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(s)

    if (!e || isNaN(e.getTime())) {
      return `${dateStr} • ${startTimeStr} IST`
    }

    const endTimeStr = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(e)

    return `${dateStr} • ${startTimeStr} – ${endTimeStr} IST`
  } catch {
    return `${startsAt} – ${endsAt}`
  }
}
