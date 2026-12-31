const twoDigits = (value: number) => String(value).padStart(2, '0')

/** 返回本地日期键，避免 UTC 午夜把排期移到相邻日期。 */
export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`
}

export function daysFrom(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function localScheduleToIso(date: string, time: string) {
  const local = new Date(`${date}T${time}:00`)
  if (!Number.isFinite(local.getTime()) || toDateKey(local) !== date ||
      `${twoDigits(local.getHours())}:${twoDigits(local.getMinutes())}` !== time) return undefined
  return local.toISOString()
}
