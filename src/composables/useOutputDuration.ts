export function useOutputDuration() {
  function durationToMinutes(duration?: string | number | null): number {
    let hours = 0
    let minutes = 0

    // empty values (no value set yet) count as no duration instead of throwing
    if (duration === undefined || duration === null)
      return 0

    const lowerDuration = String(duration).toLowerCase().trim()

    if (lowerDuration.includes(':')) {
      const [h, m] = lowerDuration.split(':').map(part => +(part?.trim() || '0'))
      hours = h ?? 0
      minutes = m ?? 0
    }
    else {
      if (lowerDuration.includes('h')) {
        hours = +(lowerDuration.split('h')[0]?.trim() || '0')
        const remainder = lowerDuration.split('h')[1] || ''

        if (remainder.includes('m'))
          minutes = +(remainder.split('m')[0]?.trim() || '0')
        else if (/^\d+$/.test(remainder))
          minutes = +remainder
      }
      else if (lowerDuration.includes('m')) {
        minutes = +(lowerDuration.split('m')[0]?.trim() || '0')
      }
      else if (/^\d+$/.test(lowerDuration)) {
        minutes = +lowerDuration
      }
    }

    const total = hours * 60 + minutes
    return Number.isFinite(total)
      ? total
      : 0
  }

  function formattedDuration(duration?: string | number | null): string {
    const minutes = durationToMinutes(duration)
    const hours = Math.trunc(minutes / 60)
    const remainingMinutes = minutes % 60

    if (minutes === 0)
      return '0'
    return `${hours > 0
      ? `${hours}h`
      : ''}${hours > 0 && remainingMinutes > 0
      ? ' '
      : ''}${remainingMinutes > 0
      ? `${remainingMinutes}m`
      : ''}`
  }

  return { durationToMinutes, formattedDuration }
}
