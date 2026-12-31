import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronDown, Globe2, Images, Menu, RotateCcw, Share2, SquarePen, X,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { SetStateAction } from 'react'
import { BrandMark, Crumb, Dialog, External } from './components/UI'
import { makeScheduleSeed } from './features/calendar/seed'
import Composer from './features/composer/Composer'
import { campaigns } from './features/composer/campaigns'
import { baseDraft } from './features/composer/model'
import type { Draft } from './features/composer/model'
import type { Asset } from './lib/assets'
import { channelInfo, channels, scheduleStatuses, t } from './lib/domain'
import type { Language, ScheduleEntry } from './lib/domain'
import { isLandingPath, refreshTrackingLink, wpOrigin, wpPaths } from './lib/links'

const Calendar = lazy(() => import('./features/calendar/Calendar'))
const Vault = lazy(() => import('./features/Vault'))
const Stack = lazy(() => import('./features/stack/Stack'))

const navigation = [
  { id: 'composer', zh: '创作分发台', en: 'Composer', icon: SquarePen },
  { id: 'calendar', zh: '全渠道排期', en: 'Calendar', icon: CalendarDays },
  { id: 'vault', zh: '工厂素材库', en: 'Photo vault', icon: Images },
  { id: 'stack', zh: '归因与架构', en: 'Attribution & stack', icon: Share2 },
] as const
type Page = (typeof navigation)[number]['id']

interface StudioData {
  version: 1
  lang: Language
  campaign: string
  drafts: Record<string, Partial<Draft>>
  entries: ScheduleEntry[]
}

const storeKey = 'apexline-studio.v1'

function emptyData(lang: Language = 'zh'): StudioData {
  return { version: 1, lang, campaign: campaigns[0].id, drafts: {}, entries: makeScheduleSeed() }
}

/** 验证本地排期的基本形状，异常记录不会阻止应用启动。 */
function isEntry(value: unknown): value is ScheduleEntry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<ScheduleEntry>
  return typeof entry.id === 'string' && typeof entry.title === 'string' && typeof entry.body === 'string' &&
    typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
    typeof entry.time === 'string' && /^\d{2}:\d{2}$/.test(entry.time) &&
    !!entry.channel && channels.includes(entry.channel) && !!entry.status && scheduleStatuses.includes(entry.status)
}

function readData(): StudioData {
  try {
    const saved = localStorage.getItem(storeKey)
    if (saved) {
      const value = JSON.parse(saved) as Partial<StudioData>
      if (value.version === 1 && Array.isArray(value.entries) && value.drafts && typeof value.drafts === 'object') {
        const drafts: StudioData['drafts'] = {}
        for (const campaign of campaigns) {
          const current = value.drafts[campaign.id]
          if (current && typeof current === 'object') {
            drafts[campaign.id] = { ...current, path: isLandingPath(current.path) ? current.path : campaign.land }
          }
        }
        const seedById = new Map(makeScheduleSeed().map((entry) => [entry.id, entry]))
        const entries = value.entries.filter(isEntry).map((entry) => {
          const seed = seedById.get(entry.id)
          const tracked = entry.url ?? seed?.url
          const preset = campaigns.find(({ id }) => id === (entry.campaignId ?? seed?.campaignId)) ??
            campaigns.find(({ id }) => typeof tracked === 'string' && tracked.includes('utm_campaign=' + id.replaceAll('-', '_') + '&'))
          const source = entry.channel === 'community' && entry.community === 'x' ? 'x' : channelInfo[entry.channel].source
          return {
            ...entry,
            campaignId: preset?.id,
            url: refreshTrackingLink(tracked, source, preset?.land ?? wpPaths.home),
          }
        })
        return {
          version: 1, lang: value.lang === 'en' ? 'en' : 'zh',
          campaign: campaigns.find(({ id }) => id === value.campaign)?.id ?? campaigns[0].id,
          drafts, entries,
        }
      }
    }
  } catch {
    // 浏览器可能禁用存储，或草稿来自旧的试验版本。
  }
  return emptyData()
}

function pageFromHash(): Page {
  return navigation.find(({ id }) => window.location.hash === '#' + id)?.id ?? 'composer'
}

type Toast = { message: string; label?: string; action?: () => void }

function Sidebar({ lang, page, pending, onPage, onReset }: {
  lang: Language; page: Page; pending: number; onPage: (page: Page) => void; onReset: () => void
}) {
  return <div className="sidebar-inner">
    <button type="button" className="studio-brand" onClick={() => onPage('composer')} aria-label="APEXLINE STUDIO">
      <span className="brand-symbol"><BrandMark size={26} /></span>
      <span><strong>APEXLINE STUDIO</strong><small>Global Distribution</small></span>
    </button>
    <nav aria-label={t(lang, '主导航', 'Main navigation')} className="sidebar-nav">
      <div className="nav-label">{t(lang, '工作区', 'Workspace')}</div>
      {navigation.map(({ id, zh, en, icon: Icon }) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined}
        className="nav-item" onClick={() => onPage(id)}><Icon size={18} /><span>{t(lang, zh, en)}</span>
        {id === 'calendar' && pending > 0 && <b className="nav-count" aria-label={t(lang, pending + ' 条待审核', pending + ' pending review')}>{pending}</b>}
      </button>)}
    </nav>
    <div className="sidebar-bottom">
      <External className="wp-card" href={wpOrigin + '/'}>
        <span className="wp-icon">W</span>
        <span><strong>WordPress</strong><small>outdoor-wp.ourship.win</small></span>
      </External>
      <div className="wp-state"><span />{t(lang, '落地站已配置', 'Landing site configured')}</div>
      <div className="sidebar-profile">
        <span className="profile-avatar">T</span><div><strong>Terre</strong><small>{t(lang, '作品演示', 'Portfolio demo')}</small></div>
        <button type="button" className="reset-button" title={t(lang, '重置演示数据', 'Reset demo data')} aria-label={t(lang, '重置演示数据', 'Reset demo data')} onClick={onReset}><RotateCcw size={16} /></button>
      </div>
    </div>
  </div>
}

/** 单页工作区是活动草稿、排期、语言与反馈的唯一状态所有者。 */
export default function App() {
  const [data, setData] = useState(readData)
  const [page, setPage] = useState(pageFromHash)
  const [menu, setMenu] = useState(false)
  const [reset, setReset] = useState(false)
  const [toast, setToast] = useState<Toast>()
  const [calendarDate, setCalendarDate] = useState<string>()
  const [storageError, setStorageError] = useState(false)
  const first = useRef(true)
  const main = useRef<HTMLElement>(null)
  const { lang } = data
  const activeModule = navigation.find(({ id }) => id === page) ?? navigation[0]
  const activeCampaign = campaigns.find(({ id }) => id === data.campaign) ?? campaigns[0]
  const savedDraft = data.drafts[activeCampaign.id]
  const draft = useMemo(() => ({ ...baseDraft(activeCampaign), ...savedDraft }), [activeCampaign, savedDraft])
  const pending = data.entries.filter(({ status }) => status === 'review').length

  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(data))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [data])
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])
  useEffect(() => {
    function followHash() { setPage(pageFromHash()) }
    window.addEventListener('hashchange', followHash)
    return () => window.removeEventListener('hashchange', followHash)
  }, [])
  useEffect(() => {
    if (first.current) { first.current = false; return }
    window.scrollTo({ top: 0, behavior: 'auto' })
    main.current?.focus({ preventScroll: true })
  }, [page])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(undefined), toast.action ? 8500 : 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  function notify(message: string) { setToast({ message }) }

  function goTo(next: Page) {
    setMenu(false)
    if (next !== page) {
      setPage(next)
      window.location.hash = next
    }
  }

  function selectCampaign(id: string) {
    setData((current) => ({ ...current, campaign: id }))
  }

  function updateDraft(changes: Partial<Draft>) {
    setData((current) => ({
      ...current, drafts: { ...current.drafts, [activeCampaign.id]: { ...current.drafts[activeCampaign.id], ...changes } },
    }))
  }

  function setEntries(update: SetStateAction<ScheduleEntry[]>) {
    setData((current) => ({ ...current, entries: typeof update === 'function' ? update(current.entries) : update }))
  }

  function schedule(entries: ScheduleEntry[]) {
    setEntries((current) => [...current, ...entries])
    setToast({
      message: t(lang, '已将 6 个频道加入待审核队列', 'Six channels added to the review queue'),
      label: t(lang, '查看排期', 'Open calendar'),
      action: () => { setCalendarDate(entries[0].date); goTo('calendar') },
    })
  }

  function usePhoto(asset: Asset) {
    updateDraft({ assetId: asset.id, alt: undefined })
    goTo('composer')
    notify(t(lang, '已设为当前战役主图', 'Set as the current campaign artwork'))
  }

  const sideProps = { lang, page, pending, onPage: goTo, onReset: () => { setMenu(false); setReset(true) } }
  return <div className="studio-shell">
    <a className="skip-link" href="#workspace-main" onClick={(event) => {
      event.preventDefault()
      main.current?.focus()
    }}>{t(lang, '跳至工作区', 'Skip to workspace')}</a>
    <aside className="sidebar"><Sidebar {...sideProps} /></aside>
    <div className="studio-main">
      <header className="toolbar">
        <div className="toolbar-start">
          <button type="button" className="button button-icon button-quiet menu-toggle" aria-expanded={menu}
            aria-label={t(lang, '打开工作区导航', 'Open workspace navigation')} onClick={() => setMenu(true)}><Menu size={21} /></button>
          <Crumb first={t(lang, '工作区', 'Workspace')} last={t(lang, activeModule.zh, activeModule.en)} />
        </div>
        <div className="toolbar-actions">
          <label className="toolbar-campaign">
            <span>{t(lang, '当前战役', 'Campaign')}</span>
            <select className="input" value={data.campaign} aria-label={t(lang, '切换当前活动', 'Switch active campaign')} onChange={(event) => selectCampaign(event.target.value)}>
              {campaigns.map((item) => <option key={item.id} value={item.id}>{item.short[lang]}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <External className="button button-secondary toolbar-wp" href={wpOrigin + '/'}>{t(lang, '打开 WordPress 官网', 'Open WordPress')}</External>
          <div className="segmented language-switch" role="group" aria-label={t(lang, '界面语言', 'Interface language')}>
            <Globe2 size={15} aria-hidden="true" />
            <button type="button" lang="zh-CN" aria-pressed={lang === 'zh'} onClick={() => setData((current) => ({ ...current, lang: 'zh' }))}>中文</button>
            <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setData((current) => ({ ...current, lang: 'en' }))}>EN</button>
          </div>
        </div>
      </header>
      <main className="workspace-main" id="workspace-main" tabIndex={-1} ref={main}>
        {storageError && <div className="storage-error" role="alert">{t(lang, '浏览器存储不可用。刷新会清除本次草稿。', 'Browser storage is unavailable. Reloading will discard this session’s changes.')}</div>}
        <Suspense fallback={<p className="empty-view panel" role="status">{t(lang, '正在加载工作区', 'Loading workspace')}</p>}>
          {page === 'composer' && <Composer lang={lang} campaign={activeCampaign} draft={draft} onCampaign={selectCampaign} onDraft={updateDraft} onSchedule={schedule} notify={notify} />}
          {page === 'calendar' && <Calendar key={calendarDate ?? 'calendar'} lang={lang} campaign={activeCampaign} campaignDraft={draft}
            initialDate={calendarDate} entries={data.entries} setEntries={setEntries} notify={notify} />}
          {page === 'vault' && <Vault lang={lang} activeAsset={draft.assetId} onUse={usePhoto} />}
          {page === 'stack' && <Stack lang={lang} campaign={activeCampaign} draft={draft} onDraft={updateDraft} notify={notify} />}
        </Suspense>
      </main>
    </div>
    {menu && <Dialog title={t(lang, '工作区导航', 'Workspace navigation')} side="right" className="menu-dialog" lang={lang} onClose={() => setMenu(false)}>
      <Sidebar {...sideProps} />
    </Dialog>}
    {reset && <Dialog title={t(lang, '重置演示数据', 'Reset demo data')} description={t(lang, '会恢复四套预置战役和默认排期，清除本浏览器的自定义内容。', 'Restore the four campaign presets and default schedule. The edits saved in this browser will be cleared.')}
      lang={lang} onClose={() => setReset(false)} className="reset-dialog">
      <div className="dialog-actions">
        <button type="button" className="button button-secondary" onClick={() => setReset(false)}>{t(lang, '取消', 'Cancel')}</button>
        <button type="button" className="button button-danger" onClick={() => { setData(emptyData(lang)); setReset(false); notify(t(lang, '演示数据已恢复', 'Demo data restored')) }}>{t(lang, '确认重置', 'Reset data')}</button>
      </div>
    </Dialog>}
    <div className="toast-region" aria-live="polite">
      {toast && <div className="toast">
        <CheckCircle2 size={18} className="toast-mark" />
        <span>{toast.message}</span>
        {toast.action && <button type="button" className="toast-action" onClick={() => { toast.action?.(); setToast(undefined) }}>{toast.label}<ArrowRight size={14} /></button>}
        <button type="button" className="button button-icon button-quiet" aria-label={t(lang, '关闭提示', 'Dismiss notice')} onClick={() => setToast(undefined)}><X size={16} /></button>
      </div>}
    </div>
  </div>
}
