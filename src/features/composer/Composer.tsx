import {
  ArrowRight, CalendarPlus, Check, ChevronDown, ClipboardList, FlaskConical, Image, Link2, LoaderCircle,
  ScanLine, ShieldCheck, SlidersHorizontal,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ChannelIcon, CheckMark, CodePanel, Dialog, Field } from '../../components/UI'
import { assets, getAsset, imagePath } from '../../lib/assets'
import { channelInfo, channels, t } from '../../lib/domain'
import type { Channel, Language, ScheduleEntry } from '../../lib/domain'
import { buildPostizPayload, copyText, downloadFile } from '../../lib/export'
import { landingPages, utmMedium } from '../../lib/links'
import { hasRestrictedText } from '../../lib/privacy'
import { campaigns } from './campaigns'
import type { Campaign } from './campaigns'
import {
  altText, buildPosts, buildWebhookPayload, checkLengths, entriesFromDraft, geoChecks, pinnedComment,
  postUrl, utmSource, validChapters,
} from './model'
import type { Draft } from './model'
import Preview from './Preview'
import './composer.css'

interface ComposerProps {
  lang: Language
  campaign: Campaign
  draft: Draft
  onCampaign: (id: string) => void
  onDraft: (changes: Partial<Draft>) => void
  onSchedule: (entries: ScheduleEntry[]) => void
  notify: (message: string) => void
}

function AssetPicker({ draft, lang, onDraft, onClose }: Pick<ComposerProps, 'draft' | 'lang' | 'onDraft'> & { onClose: () => void }) {
  return <Dialog title={t(lang, '选择战役主图', 'Choose campaign artwork')} description={t(lang, '更换后会同步到六端预览。', 'The selection updates all six previews.')}
    onClose={onClose} className="asset-dialog" lang={lang}>
    <div className="picker-grid">
      {assets.map((asset) => <button key={asset.id} type="button" aria-pressed={asset.id === draft.assetId}
        onClick={() => { onDraft({ assetId: asset.id, alt: undefined }); onClose() }}>
        <img src={imagePath(asset)} alt={asset.name[lang]} width={asset.width} height={asset.height} loading="lazy" />
        <span>{asset.name[lang]}{asset.id === draft.assetId && <Check size={15} />}</span>
      </button>)}
    </div>
  </Dialog>
}

function Brief({ lang, draft, campaign, channel, onDraft, onCopy }: Pick<ComposerProps, 'lang' | 'draft' | 'campaign' | 'onDraft'> & {
  channel: Channel; onCopy: (value: string) => void
}) {
  const [picker, setPicker] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const asset = getAsset(draft.assetId)
  const label = t(lang, '活动 Brief', 'Campaign brief')
  return <aside className="brief-column" aria-label={label}>
    <section className="panel brief-panel">
      <header className="brief-heading">
        <h2><ClipboardList size={18} />{label}</h2>
        <div className="brief-heading-end"><span className="quiet-tag">{t(lang, '本机草稿', 'Local draft')}</span>
          <button type="button" className="button button-icon button-quiet brief-toggle" aria-expanded={expanded} aria-controls="brief-fields"
            aria-label={expanded ? t(lang, '收起活动 Brief', 'Collapse campaign brief') : t(lang, '展开活动 Brief', 'Expand campaign brief')} onClick={() => setExpanded(!expanded)}><ChevronDown size={19} /></button>
        </div>
      </header>
      <div className={'brief-fields ' + (expanded ? 'brief-expanded' : '')} id="brief-fields">
        <div className="brief-form">
          <Field label={t(lang, '活动名称', 'Campaign name')}><textarea className="input campaign-name" rows={2} maxLength={160} value={draft.name ?? campaign.name[lang]} onChange={(event) => onDraft({ name: event.target.value })} /></Field>
          <div className="brief-grid">
            <Field label={t(lang, '核心 SKU', 'Core SKU')}><input className="input mono" maxLength={48} value={draft.sku} onChange={(event) => onDraft({ sku: event.target.value })} /></Field>
            <Field label={t(lang, '起订量 MOQ', 'Minimum order')}><div className="input-with-count brief-moq"><input className="input mono" value={draft.moq} inputMode="numeric" maxLength={9} onChange={(event) => onDraft({ moq: event.target.value.replace(/\D/g, '') })} /><span>pcs</span></div></Field>
          </div>
          <Field label={t(lang, '克重 / 核心卖点', 'Weight / specification')}><input className="input" value={draft.standard} maxLength={140} onChange={(event) => onDraft({ standard: event.target.value })} /></Field>
          <Field label={t(lang, '目标买家', 'Target buyer')}><input className="input" value={draft.buyer ?? campaign.buyer[lang]} maxLength={120} onChange={(event) => onDraft({ buyer: event.target.value })} /></Field>
          <Field label={t(lang, 'WordPress 落地页', 'WordPress landing page')}><select className="input" value={draft.path} onChange={(event) => onDraft({ path: event.target.value })}>
            {landingPages.map((page) => <option key={page.path} value={page.path}>{page.label[lang]}</option>)}
          </select></Field>
          <div className="main-photo">
            <span className="field-label">{t(lang, '战役主图', 'Campaign artwork')}</span>
            <button type="button" className="main-photo-button" onClick={() => setPicker(true)}>
              <span className="main-photo-thumb"><img src={imagePath(asset)} alt="" width={asset.width} height={asset.height} /></span>
              <span><strong>{asset.name[lang]}</strong><small>{asset.width} × {asset.height} · JPG</small></span>
              <span className="photo-action"><Image size={14} />{t(lang, '更换', 'Change')}</span>
            </button>
          </div>
        </div>
        <section className="brief-utm">
          <div className="brief-utm-heading"><h3><Link2 size={16} />{t(lang, 'UTM 归因参数', 'UTM attribution')}</h3><span className="quiet-tag"><ChannelIcon channel={channel} size={13} />{utmSource(channel, draft)}</span></div>
          <div className="utm-fixed"><span>utm_source <b>{utmSource(channel, draft)}</b></span><span>utm_medium <b>{utmMedium}</b></span></div>
          <Field label="utm_campaign"><input className="input mono" value={draft.utmCampaign} maxLength={80} onChange={(event) => onDraft({ utmCampaign: event.target.value })} /></Field>
          <Field label="utm_content"><input className="input mono" value={draft.utmContent} maxLength={80} onChange={(event) => onDraft({ utmContent: event.target.value })} /></Field>
          <button type="button" className="button button-secondary" onClick={() => onCopy(postUrl(channel, draft))}><Link2 size={15} />{t(lang, '复制追踪链接', 'Copy tracking link')}</button>
        </section>
      </div>
    </section>
    {picker && <AssetPicker {...{ draft, lang, onDraft }} onClose={() => setPicker(false)} />}
  </aside>
}

function Sandbox({ lang, entries, campaign, draft, onClose, onCopy, onDownload }: Pick<ComposerProps, 'lang' | 'campaign' | 'draft'> & {
  entries: ScheduleEntry[]; onClose: () => void; onCopy: (value: string) => void; onDownload: (name: string, value: string) => void
}) {
  const [step, setStep] = useState(0)
  const [format, setFormat] = useState<'postiz' | 'n8n'>('postiz')
  useEffect(() => {
    let tick = 0
    const interval = window.setInterval(() => {
      tick++
      setStep(tick)
      if (tick === channels.length) window.clearInterval(interval)
    }, 280)
    return () => window.clearInterval(interval)
  }, [])
  const json = JSON.stringify(format === 'postiz' ? buildPostizPayload(entries) : buildWebhookPayload(campaign, draft, entries, lang), null, 2)
  const filename = format === 'postiz' ? 'postiz-draft-payload.json' : 'n8n-webhook-payload.json'
  return <Dialog title={t(lang, '模拟分发与导出', 'Simulate distribution and export')} lang={lang} onClose={onClose} className="sandbox-dialog">
    <div className="sandbox-body">
      <div className="sandbox-label"><FlaskConical size={17} />{t(lang, 'Sandbox Demo · 不实际向外部账号发帖', 'Sandbox Demo · No external posts are sent')}</div>
      <div className="sandbox-steps">
        {channels.map((channel, index) =>
          <div key={channel} className={step > index ? 'sandbox-done' : ''}>
            <ChannelIcon channel={channel} /><strong>{channelInfo[channel].short}</strong>
            {step > index ? <Check size={15} /> : step === index ? <LoaderCircle size={15} className="spinner" /> : <span>···</span>}
          </div>)}
      </div>
      <div className="sandbox-progress">
        <progress value={step} max={6} aria-label={t(lang, '分发预演完成数', 'Sandbox completion')} />
        <span aria-live="polite">{step === 6 ? t(lang, '6 / 6 草稿就绪', '6 / 6 drafts ready') : step + ' / 6'}</span>
      </div>
      <div className="segmented sandbox-formats" role="group" aria-label={t(lang, '载荷格式', 'Payload format')}>
        <button type="button" aria-pressed={format === 'postiz'} onClick={() => setFormat('postiz')}>Postiz API</button>
        <button type="button" aria-pressed={format === 'n8n'} onClick={() => setFormat('n8n')}>n8n Webhook</button>
      </div>
      <CodePanel title={filename} value={json} lang={lang} onCopy={() => onCopy(json)} onDownload={() => onDownload(filename, json)} />
      <p className="helper">{format === 'postiz'
        ? t(lang, '按需映射 Postiz 账号、画板与上传后的媒体 ID。请求类型为草稿。', 'Map Postiz accounts, boards and uploaded media IDs before using the draft requests.')
        : t(lang, '与归因模块的 n8n 模板配套。输入保留当前战役、主图和六端草稿。', 'Use with the n8n template in Attribution. Includes the current campaign, photo and six drafts.')}</p>
    </div>
  </Dialog>
}

/** 创作入口负责战役、生成、预检、入队与沙盒导出的衔接。 */
export default function Composer({ lang, campaign, draft, onDraft, onCampaign, onSchedule, notify }: ComposerProps) {
  const [channel, setChannel] = useState<Channel>('youtube')
  const [sandbox, setSandbox] = useState<ScheduleEntry[] | undefined>()
  const [privacy, setPrivacy] = useState<{ input: string; hit: boolean }>()
  const posts = useMemo(() => buildPosts(campaign, draft), [campaign, draft])
  const scanInput = useMemo(() => JSON.stringify([draft, posts, altText(draft), pinnedComment(draft)]), [draft, posts])
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void hasRestrictedText(scanInput).then((hit) => { if (active) setPrivacy({ input: scanInput, hit }) })
    }, 180)
    return () => { active = false; window.clearTimeout(timer) }
  }, [scanInput])

  const privacyPending = privacy?.input !== scanInput
  const checks = [
    { label: t(lang, '字数与章节', 'Copy and chapters'), pass: checkLengths(posts, draft.community) && validChapters(draft.chapters) },
    { label: t(lang, 'UTM 完整', 'UTM complete'), pass: Boolean(draft.utmCampaign.trim() && draft.utmContent.trim()) },
    { label: t(lang, 'GEO 实体一致', 'GEO consistent'), pass: geoChecks(campaign, draft).every((check) => check.pass) },
    { label: privacyPending ? t(lang, '扫描中', 'Scanning') : t(lang, '敏感信息扫描', 'Privacy scan'), pass: !privacyPending && !privacy?.hit, pending: privacyPending },
  ]
  const passed = checks.filter((check) => check.pass).length

  async function allow(value: string) {
    if (await hasRestrictedText(value)) {
      notify(t(lang, '隐私检查拦截了此操作，请检查活动与频道文案。', 'Privacy check blocked this action. Review the campaign and channel copy.'))
      return false
    }
    return true
  }

  async function copy(value: string) {
    if (!(await allow(value))) return
    notify(await copyText(value) ? t(lang, '已复制到剪贴板', 'Copied to clipboard') : t(lang, '无法读取剪贴板权限，可选中文本手动复制。', 'Clipboard unavailable. Select the text to copy it manually.'))
  }

  async function distribute(simulate: boolean) {
    if (!(await allow(scanInput))) return
    if (channels.some((item) => !posts[item].title.trim() || !posts[item].body.trim())) {
      notify(t(lang, '请先补齐六个频道的标题与正文。', 'Complete the title and copy for all six channels.'))
      return
    }
    const entries = entriesFromDraft(campaign, draft, posts)
    if (simulate) setSandbox(entries)
    else onSchedule(entries)
  }

  return <div className="composer-page">
    <div className="composer-intro">
      <div><h1>{t(lang, '一次工厂实拍，六端原生分发', 'One factory shoot. Six native channels.')}</h1>
        <p>{t(lang, '从产品规格到频道预览，把同一组工厂内容编排进全渠道日历。', 'Turn one workshop shoot into channel-ready content and a shared publishing schedule.')}</p></div>
      <div className="composer-actions">
        <button type="button" className="button button-secondary" onClick={() => void distribute(true)}><FlaskConical size={16} />{t(lang, '模拟分发与导出', 'Simulate and export')}</button>
        <button type="button" className="button button-primary" onClick={() => void distribute(false)}><CalendarPlus size={17} />{t(lang, '加入全渠道排期', 'Add all to calendar')}</button>
      </div>
    </div>
    <section className="campaign-section" aria-label={t(lang, '预置活动战役', 'Campaign presets')}>
      <div className="campaign-label"><SlidersHorizontal size={15} /><h2>{t(lang, '活动战役', 'Campaigns')}</h2><span>{t(lang, '4 套预置', '4 presets')}</span></div>
      <div className="campaign-grid">
        {campaigns.map((item) => {
          const asset = getAsset(item.asset)
          return <button key={item.id} type="button" aria-pressed={campaign.id === item.id} className="campaign-card" onClick={() => onCampaign(item.id)}>
            <span className="campaign-thumb"><img src={imagePath(asset)} alt="" width={asset.width} height={asset.height} /></span>
            <span className="campaign-copy"><strong>{item.short[lang]}</strong><small>{item.angle[lang]}</small></span>
            <span className="campaign-card-end">{campaign.id === item.id ? <Check size={15} /> : <ArrowRight size={14} />}</span>
          </button>
        })}
      </div>
    </section>
    <section className="preflight" aria-label={t(lang, '发布前体检', 'Preflight checks')}>
      <div className="preflight-name"><ScanLine size={17} /><strong>{t(lang, '发布前体检', 'Preflight check')}</strong></div>
      <div className="preflight-items">
        {checks.map(({ label, pass, pending }, index) => <span className={'preflight-item ' + (pending ? 'muted' : pass ? 'pass' : 'warn')} key={index}>
          {pending ? <LoaderCircle size={14} className="spinner" /> : <CheckMark pass={pass} />}{label}
        </span>)}
      </div>
      <span className={'preflight-count ' + (passed === 4 ? 'preflight-ready' : '')}><ShieldCheck size={14} />{passed} / 4 {t(lang, '通过', 'pass')}</span>
    </section>
    <div className="composer-workspace">
      <Brief {...{ lang, draft, campaign, channel, onDraft }} onCopy={copy} />
      <Preview {...{ lang, draft, campaign, channel, posts, onDraft }} onChannel={setChannel} onCopy={copy} />
    </div>
    {sandbox && <Sandbox {...{ lang, draft, campaign }} entries={sandbox} onClose={() => setSandbox(undefined)} onCopy={copy}
      onDownload={(name, value) => void allow(value).then((okay) => { if (okay) downloadFile(name, value, 'application/json') })} />}
  </div>
}
