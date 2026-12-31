import { useState } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import {
  AlertCircle, Braces, CalendarDays, CalendarRange, Check, CheckCheck, ChevronLeft,
  ChevronRight, Clock3, FileDown, List, Plus, Trash2, Undo2,
} from 'lucide-react'
import { ChannelIcon, Dialog } from '../../components/UI'
import { getAsset, imagePath } from '../../lib/assets'
import { localScheduleToIso, toDateKey } from '../../lib/dates'
import { channels, channelInfo, scheduleStatuses } from '../../lib/domain'
import type { Channel, Language, ScheduleEntry, ScheduleStatus } from '../../lib/domain'
import { buildPostizPayload, downloadFile } from '../../lib/export'
import { refreshTrackingLink, wpPaths } from '../../lib/links'
import { hasRestrictedText } from '../../lib/privacy'
import type { Campaign } from '../composer/campaigns'
import { buildPosts } from '../composer/model'
import type { Draft } from '../composer/model'
import { addDays, entryText, newEntry, scheduleCsv, statusNames, visibleDays } from './model'
import type { CalendarView } from './model'
import './calendar.css'

interface CalendarProps {
  lang: Language
  campaign: Campaign
  campaignDraft: Draft
  initialDate?: string
  entries: ScheduleEntry[]
  setEntries: Dispatch<SetStateAction<ScheduleEntry[]>>
  notify: (message: string) => void
}

const views = [
  { id: 'week', zh: '周视图', en: 'Week', icon: CalendarDays },
  { id: 'fortnight', zh: '双周矩阵', en: 'Two weeks', icon: CalendarRange },
  { id: 'month', zh: '月历', en: 'Month', icon: CalendarDays },
  { id: 'queue', zh: '队列列表', en: 'Queue', icon: List },
] as const

function localDate(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day, 12)
}

function StatusPill({ status, lang }: { status: ScheduleStatus; lang: Language }) {
  return <span className="calendar-status" data-status={status}>{statusNames[lang][status]}</span>
}

/** 排期入口统一读写上层状态，筛选与视图切换不改变已有排期。 */
export default function Calendar({ lang, campaign, campaignDraft, initialDate, entries, setEntries, notify }: CalendarProps) {
  const zh = lang === 'zh'
  const locale = zh ? 'zh-CN' : 'en-US'
  const [view, setView] = useState<CalendarView>(() => window.matchMedia('(max-width: 760px)').matches ? 'queue' : initialDate ? 'fortnight' : 'week')
  const [anchor, setAnchor] = useState(() => initialDate ? localDate(initialDate) : new Date())
  const [channel, setChannel] = useState<Channel | 'all'>('all')
  const [status, setStatus] = useState<ScheduleStatus | 'all'>('all')
  const [campaignOnly, setCampaignOnly] = useState(false)
  const [editing, setEditing] = useState<ScheduleEntry | null>(null)
  const [exporting, setExporting] = useState(false)

  const filtered = entries
    .filter((entry) => (channel === 'all' || entry.channel === channel) &&
      (status === 'all' || entry.status === status) && (!campaignOnly || entry.campaignId === campaign.id))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const days = visibleDays(anchor, view)
  const grouped = new Map<string, ScheduleEntry[]>()
  for (const entry of filtered) {
    const group = grouped.get(entry.date) ?? []
    group.push(entry)
    grouped.set(entry.date, group)
  }
  const today = toDateKey(new Date())
  const dateDisplay = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' })
  const longDate = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' })
  const weekDay = new Intl.DateTimeFormat(locale, { weekday: 'short' })

  const range = view === 'month'
    ? new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(anchor)
    : dateDisplay.formatRange(days[0], days[days.length - 1])
  const visibleCount = view === 'queue'
    ? filtered.length
    : days.reduce((sum, date) => sum + (grouped.get(toDateKey(date))?.length ?? 0), 0)
  const pendingCount = entries.filter(({ status: state }) => state === 'review').length
  const scheduledCount = entries.filter(({ status: state }) => state === 'scheduled').length

  function beginEntry(day?: string) {
    const entry = newEntry()
    const destination = channel === 'all' ? entry.channel : channel
    const post = buildPosts(campaign, campaignDraft)[destination]
    setEditing({
      ...entry, ...post, date: day ?? entry.date, channel: destination, campaignId: campaign.id,
      image: imagePath(getAsset(campaignDraft.assetId)),
      community: destination === 'community' ? campaignDraft.community : undefined,
    })
  }

  function moveDate(direction: number) {
    setAnchor((current) => view === 'month'
      ? new Date(current.getFullYear(), current.getMonth() + direction, 1, 12)
      : addDays(current, direction * (view === 'week' ? 7 : 14)))
  }

  async function exportEntries(format: 'csv' | 'json') {
    setExporting(true)
    try {
      if (await hasRestrictedText(...filtered.flatMap(entryText))) {
        notify(zh ? '导出已暂停。请检查排期文案是否包含受限信息。' : 'Export paused. Check the queue for restricted information.')
        return
      }
      if (format === 'csv') {
        downloadFile('apexline-schedule.csv', scheduleCsv(filtered), 'text/csv;charset=utf-8')
      } else {
        downloadFile('apexline-postiz.json', JSON.stringify(buildPostizPayload(filtered), null, 2), 'application/json')
      }
      notify(zh ? `已导出 ${filtered.length} 条排期` : `Exported ${filtered.length} posts`)
    } catch {
      notify(zh ? '导出失败，请重试。' : 'Export failed. Try again.')
    } finally {
      setExporting(false)
    }
  }

  function saveEntry(entry: ScheduleEntry, message: string) {
    setEntries((previous) => previous.some(({ id }) => id === entry.id)
      ? previous.map((item) => item.id === entry.id ? entry : item)
      : [...previous, entry])
    if (view !== 'queue') setAnchor(localDate(entry.date))
    setEditing(null)
    notify(message)
  }

  function deleteEntry(id: string) {
    setEntries((previous) => previous.filter((entry) => entry.id !== id))
    setEditing(null)
    notify(zh ? '排期已删除' : 'Post deleted')
  }

  return (
    <section className="calendar-page" aria-label={zh ? '全渠道排期' : 'Publishing calendar'}>
      <header className="calendar-heading">
        <div>
          <h1>{zh ? '全渠道排期' : 'Publishing calendar'}</h1>
          <p>{zh ? '在同一日历安排六端内容、审核文案并记录分发。' : 'Plan content across six channels, review copy and track distribution.'}</p>
        </div>
        <button className="button button-primary" type="button" onClick={() => beginEntry()}>
          <Plus size={16} />{zh ? '新建排期' : 'New post'}
        </button>
      </header>

      <dl className="calendar-metrics panel">
        <div><dt>{zh ? '全部排期' : 'Total posts'}</dt><dd>{entries.length}</dd></div>
        <div><dt>{zh ? '待审核' : 'In review'}</dt><dd className="calendar-metric-review">{pendingCount}</dd></div>
        <div><dt>{zh ? '已排期' : 'Scheduled'}</dt><dd>{scheduledCount}</dd></div>
      </dl>

      <div className="calendar-workspace panel">
        <div className="calendar-toolbar">
          <div className="calendar-views" role="group" aria-label={zh ? '排期视图' : 'Calendar view'}>
            {views.map(({ id, icon: Icon, ...label }) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
                <Icon size={14} />{label[lang]}
              </button>
            ))}
          </div>
          <div className="calendar-exports" role="group" aria-label={zh ? '导出筛选结果' : 'Export filtered posts'}>
            <button disabled={exporting || !filtered.length} className="button button-secondary" type="button" onClick={() => void exportEntries('csv')}>
              <FileDown size={15} />{zh ? '导出 CSV' : 'Export CSV'}
            </button>
            <button disabled={exporting || !filtered.length} className="button button-secondary" type="button" onClick={() => void exportEntries('json')}>
              <Braces size={15} />{zh ? '导出 Postiz JSON' : 'Export Postiz JSON'}
            </button>
          </div>
        </div>

        <div className="calendar-filterbar">
          <div className="calendar-range">
            {view !== 'queue' ? (
              <>
                <button type="button" className="button button-quiet button-icon" aria-label={zh ? '上一个周期' : 'Previous period'} onClick={() => moveDate(-1)}><ChevronLeft size={16} /></button>
                <button type="button" className="button button-quiet button-icon" aria-label={zh ? '下一个周期' : 'Next period'} onClick={() => moveDate(1)}><ChevronRight size={16} /></button>
                <h2>{range}</h2>
                <button type="button" className="button button-quiet calendar-today-button" onClick={() => setAnchor(new Date())}>{zh ? '今天' : 'Today'}</button>
              </>
            ) : <h2>{zh ? '全部时间' : 'All dates'}</h2>}
          </div>
          <div className="calendar-filters">
            <select className="input" aria-label={zh ? '筛选战役' : 'Filter campaign'} value={campaignOnly ? 'active' : 'all'}
              onChange={(event) => setCampaignOnly(event.target.value === 'active')}>
              <option value="all">{zh ? '全部战役' : 'All campaigns'}</option>
              <option value="active">{zh ? '当前战役' : 'Active campaign'}</option>
            </select>
            <select className="input" aria-label={zh ? '筛选频道' : 'Filter channel'} value={channel} onChange={(event) => setChannel(event.target.value as Channel | 'all')}>
              <option value="all">{zh ? '全部频道' : 'All channels'}</option>
              {channels.map((id) => <option key={id} value={id}>{channelInfo[id].name}</option>)}
            </select>
            <select className="input" aria-label={zh ? '筛选状态' : 'Filter status'} value={status} onChange={(event) => setStatus(event.target.value as ScheduleStatus | 'all')}>
              <option value="all">{zh ? '全部状态' : 'All statuses'}</option>
              {scheduleStatuses.map((id) => <option key={id} value={id}>{statusNames[lang][id]}</option>)}
            </select>
          </div>
        </div>

        {view === 'queue' ? (
          grouped.size ? (
            <div className="calendar-queue">
              {[...grouped].map(([date, items]) => (
                <section className="calendar-queue-group" key={date}>
                  <h3><time dateTime={date}>{longDate.format(localDate(date))}</time><span>{items.length}</span></h3>
                  <ul>
                    {items.map((entry) => <li key={entry.id}>
                      <button type="button" className="calendar-queue-post" onClick={() => setEditing(entry)}>
                        <span className="calendar-queue-channel" style={{ color: channelInfo[entry.channel].color }} title={channelInfo[entry.channel].name}>
                          <ChannelIcon channel={entry.channel} size={17} />
                        </span>
                        <span className="calendar-queue-content">
                          <strong>{entry.title}</strong>
                          <small>{channelInfo[entry.channel].name}</small>
                        </span>
                        <time dateTime={entry.date + 'T' + entry.time}>{entry.time}</time>
                        <StatusPill lang={lang} status={entry.status} />
                        <ChevronRight className="calendar-queue-chevron" size={16} />
                      </button>
                    </li>)}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="calendar-empty">
              <CalendarDays size={24} strokeWidth={1.5} />
              <strong>{zh ? '没有符合条件的排期' : 'No matching posts'}</strong>
              <button className="button button-secondary" type="button" onClick={() => { setChannel('all'); setStatus('all') }}>
                {zh ? '清除筛选' : 'Clear filters'}
              </button>
            </div>
          )
        ) : (
          <>
            <div className="calendar-weekdays" aria-hidden="true">{days.slice(0, 7).map((day) => <span key={toDateKey(day)}>{weekDay.format(day)}</span>)}</div>
            <div className="calendar-grid" data-view={view}>
              {days.map((day) => {
                const date = toDateKey(day)
                const items = grouped.get(date) ?? []
                return (
                  <section key={date} className="calendar-day" data-today={date === today} data-outside={view === 'month' && day.getMonth() !== anchor.getMonth()} aria-label={longDate.format(day)}>
                    <div className="calendar-day-heading">
                      <time dateTime={date} aria-current={date === today ? 'date' : undefined}>
                        <span className="calendar-day-weekday">{weekDay.format(day)} </span>{day.getDate()}
                      </time>
                      <button className="calendar-add-day" type="button" aria-label={(zh ? '新建排期 ' : 'Add post for ') + longDate.format(day)} onClick={() => beginEntry(date)}>
                        <Plus size={14} />
                      </button>
                    </div>
                    {items.map((entry) => (
                      <button key={entry.id} type="button" className="calendar-grid-post" onClick={() => setEditing(entry)}>
                        <span className="calendar-grid-post-meta">
                          <span style={{ color: channelInfo[entry.channel].color }} title={channelInfo[entry.channel].name}>
                            <ChannelIcon channel={entry.channel} size={13} />
                          </span>
                          <time dateTime={date + 'T' + entry.time}>{entry.time}</time>
                        </span>
                        <strong>{entry.title}</strong>
                        <StatusPill lang={lang} status={entry.status} />
                      </button>
                    ))}
                  </section>
                )
              })}
            </div>
          </>
        )}
        <footer className="calendar-footer">
          <span>{zh ? `${visibleCount} 条排期` : `${visibleCount} posts`}</span>
          <span><Clock3 size={13} />{zh ? '本地时间' : 'Local time'}</span>
        </footer>
      </div>

      {editing && <EntryEditor
        key={editing.id}
        entry={editing}
        existing={entries.some(({ id }) => id === editing.id)}
        lang={lang}
        onClose={() => setEditing(null)}
        onSave={saveEntry}
        onDelete={deleteEntry}
      />}
    </section>
  )
}

interface EntryEditorProps {
  entry: ScheduleEntry
  existing: boolean
  lang: Language
  onClose: () => void
  onSave: (entry: ScheduleEntry, message: string) => void
  onDelete: (id: string) => void
}

/** 抽屉仅在提交有效表单后更新排期，关闭可放弃正在进行的修改。 */
function EntryEditor({ entry, existing, lang, onClose, onSave, onDelete }: EntryEditorProps) {
  const zh = lang === 'zh'
  const [draft, setDraft] = useState(entry)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const statusMessages: Record<ScheduleStatus, string> = {
    draft: zh ? '已退回修改' : 'Returned for changes',
    review: zh ? '已送审' : 'Sent for review',
    scheduled: zh ? '已通过审批并加入排期' : 'Approved and scheduled',
    published: zh ? '已标记为分发完成' : 'Marked as distributed',
  }

  function update<K extends keyof ScheduleEntry>(key: K, value: ScheduleEntry[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }))
    setError('')
  }

  function updateChannel(channel: Channel) {
    setDraft((previous) => ({
      ...previous,
      channel,
      community: channel === 'community' ? previous.community ?? 'streetwearstartup' : undefined,
      url: refreshTrackingLink(previous.url, channel === 'community' && previous.community === 'x' ? 'x' : channelInfo[channel].source, wpPaths.home),
    }))
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
    const action = submitter?.value as ScheduleStatus | undefined
    const next = { ...draft, title: draft.title.trim(), body: draft.body.trim(), status: action || draft.status }
    if (!next.title || !next.body) {
      setError(zh ? '请填写标题与发布文案。' : 'Enter a title and post copy.')
      return
    }
    if (!localScheduleToIso(next.date, next.time)) {
      setError(zh ? '此本地时间无效，请重新选择。' : 'This local time is invalid. Select a different time.')
      return
    }
    setBusy(true)
    try {
      if (await hasRestrictedText(...entryText(next))) {
        setError(zh ? '文案含受限信息，移除后再保存。' : 'Remove restricted information before saving.')
        return
      }
      onSave(next, action ? statusMessages[action] : zh ? '排期已保存' : 'Post saved')
    } catch {
      setError(zh ? '内容检查无法完成，请重试。' : 'Content check unavailable. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog className="calendar-drawer" title={existing ? (zh ? '排期详情' : 'Post details') : (zh ? '新建排期' : 'New post')} side="right"
      description={zh ? '日期和时间按当前设备时区保存。' : 'Date and time use your device time zone.'} onClose={onClose} lang={lang}>
      <form className="calendar-entry-form" onSubmit={(event) => void submit(event)}>
        <div className="calendar-entry-fields">
          <label className="field-label">{zh ? '频道' : 'Channel'}
            <select className="input" value={draft.channel} onChange={(event) => updateChannel(event.target.value as Channel)}>
              {channels.map((id) => <option key={id} value={id}>{channelInfo[id].name}</option>)}
            </select>
          </label>
          <label className="field-label">{zh ? '状态' : 'Status'}
            <select className="input" value={draft.status} onChange={(event) => update('status', event.target.value as ScheduleStatus)}>
              {scheduleStatuses.map((id) => <option key={id} value={id}>{statusNames[lang][id]}</option>)}
            </select>
          </label>
          <label className="field-label">{zh ? '日期' : 'Date'}
            <input className="input" type="date" required min="2000-01-01" max="2099-12-31" value={draft.date} onChange={(event) => update('date', event.target.value)} />
          </label>
          <label className="field-label">{zh ? '时间' : 'Time'}
            <input className="input" type="time" required value={draft.time} onChange={(event) => update('time', event.target.value)} />
          </label>
        </div>
        <label className="field-label">{zh ? '英文标题' : 'English title'}
          <input className="input" required maxLength={300} value={draft.title} onChange={(event) => update('title', event.target.value)} />
        </label>
        <label className="field-label">{zh ? '英文发布文案' : 'English post copy'}
          <textarea className="input" required maxLength={7000} rows={8} value={draft.body} onChange={(event) => update('body', event.target.value)} />
        </label>
        {draft.image && <div className="calendar-attachment"><img src={draft.image} alt={zh ? '排期素材' : 'Post attachment'} /><span>{draft.image.split('/').at(-1)}</span></div>}
        {error && <p className="calendar-form-error" role="alert"><AlertCircle size={16} />{error}</p>}
        <div className="calendar-form-actions">
          <button className="button button-secondary" type="button" onClick={onClose}>{zh ? '取消' : 'Cancel'}</button>
          <button className="button button-primary" type="submit" disabled={busy}>{zh ? '保存排期' : 'Save post'}</button>
        </div>
        {existing && (
          <div className="calendar-approval-actions" aria-label={zh ? '审批动作' : 'Approval actions'}>
            <button className="button button-secondary" type="submit" value="scheduled" disabled={busy}><Check size={15} />{zh ? '通过审批' : 'Approve'}</button>
            <button className="button button-secondary" type="submit" value="draft" disabled={busy}><Undo2 size={15} />{zh ? '退回修改' : 'Return for changes'}</button>
            <button className="button button-secondary" type="submit" value="published" disabled={busy}><CheckCheck size={15} />{zh ? '标记已分发' : 'Mark distributed'}</button>
          </div>
        )}
        {existing && (
          <div className="calendar-delete">
            {confirmDelete ? (
              <>
                <p role="alert">{zh ? '删除这条排期及其文案？' : 'Delete this post and its copy?'}</p>
                <button className="button button-secondary" type="button" onClick={() => setConfirmDelete(false)}>{zh ? '保留排期' : 'Keep post'}</button>
                <button className="button button-danger" type="button" onClick={() => onDelete(entry.id)}>{zh ? '确认删除' : 'Confirm deletion'}</button>
              </>
            ) : <button className="button button-danger" type="button" disabled={busy} onClick={() => setConfirmDelete(true)}><Trash2 size={15} />{zh ? '删除排期' : 'Delete post'}</button>}
          </div>
        )}
      </form>
    </Dialog>
  )
}
