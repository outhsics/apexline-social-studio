import { useEffect, useState, type ReactNode } from 'react'
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, BarChart3, Boxes, CircleHelp, Clipboard,
  Code2, Download, FileCode2, GitBranch, Globe2, Link2, Radio, Send, Server, ShieldCheck,
} from 'lucide-react'
import { ChannelIcon } from '../../components/UI'
import { getAsset, imagePath } from '../../lib/assets'
import { channels, channelInfo, type Channel, type Language } from '../../lib/domain'
import { copyText, downloadFile } from '../../lib/export'
import { buildUtm, landingPages, wpOrigin } from '../../lib/links'
import { hasRestrictedText } from '../../lib/privacy'
import type { Campaign } from '../composer/campaigns'
import { utmSource } from '../composer/model'
import type { Draft } from '../composer/model'
import compose from './docker-compose.yml?raw'
import workflow from './n8n-1-to-6-repurpose.json?raw'
import './stack.css'

interface StackProps {
  lang: Language
  notify: (message: string) => void
}

interface UtmProps extends StackProps {
  campaign: Campaign
  draft: Draft
  onDraft: (changes: Partial<Draft>) => void
}

type Locale = Pick<StackProps, 'lang'>
type Translate = (zh: string, en: string) => string

// 固定演示样本，用于展示归因口径和渠道差异。
const metrics: Record<Channel, { views: number; clicks: number; seconds: number; rfq: number }> = {
  youtube: { views: 19240, clicks: 572, seconds: 118, rfq: 21 },
  linkedin: { views: 11760, clicks: 491, seconds: 146, rfq: 27 },
  pinterest: { views: 9260, clicks: 386, seconds: 109, rfq: 19 },
  instagram: { views: 24880, clicks: 333, seconds: 51, rfq: 8 },
  tiktok: { views: 30870, clicks: 295, seconds: 43, rfq: 5 },
  community: { views: 4630, clicks: 214, seconds: 132, rfq: 12 },
}

const totals = channels.reduce((sum, channel) => {
  const row = metrics[channel]
  return { views: sum.views + row.views, clicks: sum.clicks + row.clicks, rfq: sum.rfq + row.rfq }
}, { views: 0, clicks: 0, rfq: 0 })

const formatInteger = new Intl.NumberFormat('en-US')
const formatPercent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return minutes + ':' + String(seconds % 60).padStart(2, '0')
}

function translator(lang: Language): Translate {
  return (zh, en) => lang === 'zh' ? zh : en
}

/** 渠道、落地页与活动参数生成可复制的站内链接。 */
function UtmBuilder({ lang, notify, campaign, draft, onDraft }: UtmProps) {
  const t = translator(lang)
  const [channel, setChannel] = useState<Channel>('youtube')
  const { path, utmCampaign, utmContent } = draft
  const asset = getAsset(draft.assetId)
  const [check, setCheck] = useState<{ key: string; status: 'ok' | 'blocked' | 'error' }>()
  const source = utmSource(channel, draft)
  const inputsKey = JSON.stringify([utmCampaign, utmContent])
  const complete = utmCampaign.trim() !== '' && utmContent.trim() !== ''
  const state = check?.key === inputsKey ? check.status : 'checking'
  const url = complete && state === 'ok' ? buildUtm({
    path,
    source,
    campaign: utmCampaign,
    content: utmContent,
  }) : ''

  // 异步校验结果和对应的输入绑定，避免旧校验覆盖新输入。
  useEffect(() => {
    let current = true
    void hasRestrictedText(utmCampaign, utmContent).then(
      (blocked) => { if (current) setCheck({ key: inputsKey, status: blocked ? 'blocked' : 'ok' }) },
      () => { if (current) setCheck({ key: inputsKey, status: 'error' }) },
    )
    return () => { current = false }
  }, [utmCampaign, utmContent, inputsKey])

  const invalid = state === 'blocked' || state === 'error'
  const feedback = state === 'blocked'
    ? t('输入含有受限信息，请调整参数。', 'Remove restricted information from the parameters.')
    : state === 'error'
      ? t('此环境无法验证输入。', 'Input verification is unavailable in this environment.')
      : !complete
        ? t('填写活动和内容标记后生成链接。', 'Enter a campaign and content label to generate a link.')
        : t('正在检查输入…', 'Checking input…')

  return (
    <section className="panel stack-panel stack-link-builder" aria-labelledby="stack-utm-title">
      <header className="stack-section-heading">
        <div className="stack-icon-tile"><Link2 size={18} /></div>
        <div>
          <h2 id="stack-utm-title">{t('UTM 链接生成器', 'UTM link builder')}</h2>
          <p>{new URL(wpOrigin).host}</p>
        </div>
      </header>
      <div className="stack-campaign-context">
        <img src={imagePath(asset)} alt="" width={asset.width} height={asset.height} />
        <div><strong>{draft.name ?? campaign.short[lang]}</strong><span>{t('与分发台同步', 'Synced with Composer')}</span></div>
      </div>
      <div className="stack-link-fields">
        <label className="field-label">
          <span>{t('落地页', 'Landing page')}</span>
          <select className="input" value={path} onChange={(event) => onDraft({ path: event.target.value })}>
            {landingPages.map((page) => <option key={page.path} value={page.path}>{page.label[lang]}</option>)}
          </select>
        </label>
        <label className="field-label">
          <span>{t('渠道来源', 'Channel source')} <small>utm_source</small></span>
          <select className="input" value={channel} onChange={(event) => setChannel(event.target.value as Channel)}>
            {channels.map((item) => <option key={item} value={item}>{channelInfo[item].name}</option>)}
          </select>
        </label>
        <label className="field-label">
          <span>{t('活动标记', 'Campaign')} <small>utm_campaign</small></span>
          <input className="input" spellCheck={false} maxLength={80} value={utmCampaign} onChange={(event) => onDraft({ utmCampaign: event.target.value })} />
        </label>
        <label className="field-label">
          <span>{t('内容标记', 'Content label')} <small>utm_content</small></span>
          <input className="input" spellCheck={false} maxLength={80} value={utmContent} onChange={(event) => onDraft({ utmContent: event.target.value })} />
        </label>
      </div>
      <div className="stack-medium"><span>utm_medium</span><code>social_organic</code></div>
      <output className={invalid ? 'stack-url stack-url-invalid' : 'stack-url'} aria-live="polite" aria-label={t('带参链接', 'Tagged URL')}>{url || feedback}</output>
      <div className="stack-link-actions">
        <button className="button button-primary" type="button" disabled={!url} onClick={async () => {
          const copied = await copyText(url)
          notify(copied ? t('已复制 UTM 链接', 'UTM link copied') : t('复制失败，可选中上方链接复制', 'Copy failed. You can select the link above to copy it.'))
        }}><Clipboard size={15} />{t('复制链接', 'Copy link')}</button>
        {url
          ? <a className="button button-secondary" href={url} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={15} />{t('打开实测', 'Open link')}</a>
          : <button className="button button-secondary" type="button" disabled><ArrowUpRight size={15} />{t('打开实测', 'Open link')}</button>}
      </div>
    </section>
  )
}

/** 六端演示归因与站内询盘分布。 */
function AttributionFunnel({ lang }: Locale) {
  const t = translator(lang)
  const columns = [
    t('频道', 'Channel'),
    t('展示', 'Impressions'),
    t('点击', 'Clicks'),
    t('平均访问', 'Avg. visit'),
    t('询盘草稿', 'RFQ drafts'),
    t('询盘占比', 'RFQ share'),
  ]
  const stages = [
    { label: t('社媒展示', 'Social impressions'), value: totals.views, icon: Radio },
    { label: t('落地页点击', 'Landing page clicks'), value: totals.clicks, icon: Globe2 },
    { label: t('询盘草稿', 'RFQ drafts'), value: totals.rfq, icon: FileCode2 },
  ]
  const maxRfq = Math.max(...channels.map((channel) => metrics[channel].rfq))

  return (
    <section className="panel stack-panel stack-funnel" aria-labelledby="stack-funnel-title">
      <header className="stack-section-heading">
        <div className="stack-icon-tile"><BarChart3 size={18} /></div>
        <div>
          <h2 id="stack-funnel-title">{t('社媒到询盘漏斗', 'Social-to-RFQ funnel')}</h2>
          <p>{t('社媒触达、独立站访问与询盘草稿', 'Social reach, landing page traffic and RFQ drafts')}</p>
        </div>
      </header>
      <p className="stack-demo"><CircleHelp size={15} />{t('演示模拟数据 · 接真实 GA4 / Umami 后自动替换', 'Simulated demo data · Replaced after connecting GA4 or Umami')}</p>

      <ol className="stack-funnel-stages" aria-label={t('漏斗阶段', 'Funnel stages')}>
        {stages.map(({ label, value, icon: Icon }, index) =>
          <li key={label} className={index === stages.length - 1 ? 'stack-funnel-rfq' : undefined}>
            <span><Icon size={14} />{label}</span>
            <strong>{formatInteger.format(value)}</strong>
            {index < stages.length - 1 && <ArrowRight size={14} className="stack-funnel-arrow" aria-hidden="true" />}
          </li>)}
      </ol>

      <table className="stack-metrics" aria-label={t('六个频道归因模拟数据', 'Attribution sample for six channels')}>
        <thead role="rowgroup"><tr role="row">{columns.map((heading) => <th role="columnheader" key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody role="rowgroup">
          {channels.map((channel) => {
            const row = metrics[channel]
            const share = formatPercent.format(row.rfq / totals.rfq)
            return (
              <tr key={channel} role="row">
                <th role="rowheader" scope="row"><span className="stack-row-channel"><ChannelIcon channel={channel} size={16} />{channelInfo[channel].name}</span></th>
                <td role="cell" data-label={columns[1]}>{formatInteger.format(row.views)}</td>
                <td role="cell" data-label={columns[2]}>{formatInteger.format(row.clicks)}</td>
                <td role="cell" data-label={columns[3]}>{duration(row.seconds)}</td>
                <td role="cell" data-label={columns[4]}>{row.rfq}</td>
                <td role="cell" data-label={columns[5]}><span className="stack-share">
                  <span className="stack-share-track" aria-hidden="true"><span style={{ width: (row.rfq / maxRfq * 100) + '%' }} /></span>
                  <span>{share}</span>
                </span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="stack-metrics-note">{t('询盘占比 = 渠道询盘草稿 ÷ 全渠道询盘草稿', 'RFQ share = channel drafts ÷ total drafts')}</p>
    </section>
  )
}

interface FlowNodeProps {
  icon: ReactNode
  name: string
  caption: string
  stars?: string
  href?: string
}

/** 流程图节点可附 GitHub 项目入口。 */
function FlowNode({ icon, name, caption, stars, href }: FlowNodeProps) {
  return (
    <div className="stack-flow-node">
      <span className="stack-flow-icon">{icon}</span>
      <div className="stack-flow-text">
        <strong>{href ? <a href={href} target="_blank" rel="noopener noreferrer">{name}<ArrowUpRight size={12} /></a> : name}</strong>
        <small>{caption}</small>
      </div>
      {stars && <span className="stack-stars" title="GitHub">{stars} ★</span>}
    </div>
  )
}

const assets = [
  { name: 'docker-compose.yml', text: compose, mime: 'text/yaml;charset=utf-8', zh: '四个应用与数据库、队列、任务调度', en: 'Four apps with databases, queues and job scheduling' },
  { name: 'n8n-1-to-6-repurpose.json', text: workflow, mime: 'application/json;charset=utf-8', zh: '导入后可预演六端草稿，默认停用', en: 'Import to preview six drafts. Inactive by default.' },
]

/** 单机参考拓扑及可下载的部署和预演配置。 */
function DeploymentBlueprint({ lang, notify }: StackProps) {
  const t = translator(lang)
  const arrow = <ArrowRight size={15} className="stack-flow-arrow" aria-hidden="true" />
  return (
    <section className="panel stack-panel stack-blueprint" aria-labelledby="stack-blueprint-title">
      <header className="stack-section-heading stack-blueprint-heading">
        <div className="stack-icon-tile"><Server size={18} /></div>
        <div>
          <h2 id="stack-blueprint-title">{t('自托管部署蓝图', 'Self-hosting blueprint')}</h2>
          <p>{t('从素材分发到询盘入库的参考架构', 'Reference architecture from content to inquiry management')}</p>
        </div>
        <span className="stack-vps"><Server size={14} />{t('单台 VPS 估算 $20–$40/月', 'Single VPS estimate $20–$40/mo')}</span>
      </header>
      <div className="stack-blueprint-grid">
        <div className="stack-blueprint-map">
          <h3>{t('内容分发', 'Content distribution')}</h3>
          <div className="stack-flow-track" role="group" aria-label={t('内容分发顺序', 'Content distribution order')}>
            <FlowNode icon={<GitBranch size={16} />} name="n8n" caption={t('一次素材 → 六端草稿', 'One source → six drafts')} href="https://github.com/n8n-io/n8n" stars="216k" />
            {arrow}
            <FlowNode icon={<Send size={16} />} name="Postiz" caption={t('审批与排期', 'Approval and scheduling')} href="https://github.com/gitroomhq/postiz-app" stars="45k" />
            {arrow}
            <FlowNode icon={<Radio size={16} />} name={t('六个社媒入口', 'Six social entry points')} caption={t('自然触达', 'Organic reach')} />
          </div>

          <div className="stack-flow-bridge"><ArrowDown size={15} aria-hidden="true" /><span>{t('带 UTM 的落地页链接', 'UTM-tagged landing links')}</span></div>

          <h3>{t('归因与询盘', 'Attribution and inquiries')}</h3>
          <div className="stack-flow-track stack-flow-track-return" role="group" aria-label={t('站内归因与询盘流向', 'Site attribution and inquiry routing')}>
            <FlowNode icon={<Globe2 size={16} />} name="WordPress" caption={t('落地页与 RFQ 表单', 'Landing pages and RFQ forms')} />
            {arrow}
            <FlowNode icon={<Activity size={16} />} name="Umami" caption={t('访问和事件归因', 'Visits and event attribution')} href="https://github.com/umami-software/umami" stars="41k" />
            <span className="stack-flow-arrow stack-flow-parallel" aria-hidden="true">+</span>
            <FlowNode icon={<Boxes size={16} />} name="Twenty CRM" caption={t('接收经 n8n 转发的 RFQ', 'RFQs routed by n8n')} href="https://github.com/twentyhq/twenty" stars="63k" />
          </div>
          <p className="stack-blueprint-note">{t(
            'GitHub 星标为参考快照。VPS 估算适用于低流量试点，需按地区与资源用量核价。',
            'GitHub stars are reference snapshots. The low-traffic VPS estimate depends on region and resource use.',
          )}</p>
        </div>

        <div className="stack-template-box">
          <h3><Code2 size={16} />{t('部署模板', 'Deployment templates')}</h3>
          {assets.map((asset) => (
            <div className="stack-template" key={asset.name}>
              <div className="stack-template-heading">
                <FileCode2 size={18} />
                <div><code>{asset.name}</code><p>{asset[lang]}</p></div>
              </div>
              <div className="stack-template-actions">
                <button className="button button-quiet" type="button" aria-label={t('复制 ', 'Copy ') + asset.name} onClick={async () => {
                  const copied = await copyText(asset.text)
                  notify(copied ? t('已复制 ', 'Copied ') + asset.name : t('复制失败，可以下载该文件', 'Copy failed. You can download the file.'))
                }}><Clipboard size={14} />{t('复制', 'Copy')}</button>
                <button className="button button-secondary" type="button" aria-label={t('下载 ', 'Download ') + asset.name} onClick={() => {
                  downloadFile(asset.name, asset.text, asset.mime)
                  notify(t('下载已开始', 'Download started'))
                }}><Download size={14} />{t('下载', 'Download')}</button>
              </div>
            </div>
          ))}
          <p className="stack-template-note"><ShieldCheck size={15} />{t('沙盒工作流只返回草稿预览。', 'The sandbox workflow returns draft previews only.')}</p>
        </div>
      </div>
    </section>
  )
}

/** 归因工具、模拟渠道分析与自托管模板入口。 */
export default function Stack({ lang, notify, campaign, draft, onDraft }: UtmProps) {
  return (
    <div className="stack-view">
      <header className="stack-page-heading">
        <h1>{lang === 'zh' ? '归因与架构' : 'Attribution & stack'}</h1>
        <p>{lang === 'zh' ? '生成当前战役的追踪链接，查看六端询盘漏斗和自托管流程。' : 'Build tracking links for the active campaign, view the RFQ funnel and inspect the self-hosted workflow.'}</p>
      </header>
      <div className="stack-top-grid">
        <AttributionFunnel lang={lang} />
        <UtmBuilder {...{ lang, notify, campaign, draft, onDraft }} />
      </div>
      <DeploymentBlueprint lang={lang} notify={notify} />
    </div>
  )
}
