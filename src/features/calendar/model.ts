import type { Language, ScheduleEntry, ScheduleStatus } from '../../lib/domain'
import { daysFrom, toDateKey } from '../../lib/dates'

/** 以本地时区处理日历日期，避免跨时区或夏令时时偏移到邻日。 */
export function addDays(date: Date, count: number): Date {
  const noon = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
  return daysFrom(noon, count)
}

export function startOfWeek(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % 7))
}

export const statusNames: Record<Language, Record<ScheduleStatus, string>> = {
  zh: { draft: '草稿', review: '待审核', scheduled: '已排期', published: '已分发' },
  en: { draft: 'Draft', review: 'In review', scheduled: 'Scheduled', published: 'Distributed' },
}

export type CalendarView = 'week' | 'fortnight' | 'month' | 'queue'

/** 月历补齐首尾周，同时保留整周的稳定布局。 */
export function visibleDays(anchor: Date, view: CalendarView): Date[] {
  const first = view === 'month' ? new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12) : anchor
  const start = startOfWeek(first)
  const lastOfMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12)
  const monthLeadingDays = (first.getDay() + 6) % 7
  const count = view === 'month' ? Math.ceil((monthLeadingDays + lastOfMonth.getDate()) / 7) * 7
    : view === 'week' ? 7 : 14
  return Array.from({ length: count }, (_, index) => addDays(start, index))
}

/** CSV 兼容表格应用，并保留多行与双引号；前缀单引号防止解释为公式。 */
export function scheduleCsv(entries: ScheduleEntry[]): string {
  const escape = (value: string) => {
    const protectedValue = /^(?:\s*[=+\-@＝＋－＠]|[\t\r\n])/.test(value) ? "'" + value : value
    return '"' + protectedValue.replaceAll('"', '""') + '"'
  }
  const columns = ['Date', 'Time', 'Channel', 'Status', 'Title', 'Copy', 'Link', 'Image']
  const rows = entries.map((entry) => [
    entry.date, entry.time, entry.channel, entry.status, entry.title, entry.body, entry.url ?? '', entry.image ?? '',
  ])
  return '\uFEFF' + [columns, ...rows].map((row) => row.map(escape).join(',')).join('\r\n') + '\r\n'
}

export function newEntry(): ScheduleEntry {
  return {
    id: globalThis.crypto.randomUUID?.() ?? 'entry-' + Date.now().toString(36) + Math.random().toString(36).slice(2),
    channel: 'linkedin',
    date: toDateKey(new Date()),
    time: '10:00',
    title: '',
    body: '',
    status: 'draft',
  }
}

export function entryText(entry: ScheduleEntry): string[] {
  return [entry.title, entry.body, entry.image, entry.url, entry.alt, entry.board, entry.pinned]
    .filter((value): value is string => Boolean(value))
}
