export function formatMinutes(seconds: number): number {
  return Math.round(seconds / 60)
}

export function formatMinutesLabel(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  if (mins >= 60) {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return `${h}h ${m}m`
  }
  return `${mins}m`
}
