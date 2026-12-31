import {
  ArrowDownRight, Bookmark, ChevronLeft, ChevronRight, CirclePlay, Clapperboard,
  Columns3, Heart, Image, Link2, MessageCircle, MoreHorizontal, Music2, PanelTop, Repeat2, Send, ShieldCheck,
} from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { BrandMark, ChannelIcon, CheckMark, CodePanel, External, Field, Toggle } from '../../components/UI'
import { getAsset, imagePath } from '../../lib/assets'
import { brandName, channelInfo, channels, t } from '../../lib/domain'
import type { Channel, Language } from '../../lib/domain'
import { boards } from './campaigns'
import type { Campaign } from './campaigns'
import {
  altText, bodyLimits, charCount, clipDuration, geoChecks, pinnedComment, validChapters, videoSchema,
} from './model'
import type { Community, Draft, Post, Posts } from './model'

export interface PreviewProps {
  lang: Language
  channel: Channel
  campaign: Campaign
  draft: Draft
  posts: Posts
  onDraft: (changes: Partial<Draft>) => void
  onChannel: (channel: Channel) => void
  onCopy: (text: string) => void
}

const formats: Record<Channel, string> = {
  youtube: '16:9', linkedin: '4 slides', pinterest: '2:3', instagram: '9:16', tiktok: '9:16', community: 'Text',
}

const channelNotes = {
  youtube: { zh: '长视频信任锚点', en: 'Long-form proof of process' },
  linkedin: { zh: 'B2B 决策人触达', en: 'B2B decision makers' },
  pinterest: { zh: '高意向 B2B 蓝海', en: 'High-intent B2B discovery' },
  instagram: { zh: '竖屏工艺切片', en: 'Vertical workshop cut' },
  tiktok: { zh: '前三秒实拍钩子', en: 'Three-second workshop hook' },
  community: { zh: '技术回复与 GEO 共现', en: 'Technical replies and GEO' },
}

function Photo({ draft, className = '', alt, children }: {
  draft: Draft; className?: string; alt?: string; children?: ReactNode
}) {
  const asset = getAsset(draft.assetId)
  return <div className={'preview-photo ' + className}>
    <img src={imagePath(asset)} alt={alt ?? asset.name.en} width={asset.width} height={asset.height} />
    {children}
  </div>
}

function Company({ children }: { children?: ReactNode }) {
  return <div className="social-company">
    <span className="social-avatar"><BrandMark size={18} /></span>
    <div><strong>{brandName}</strong>{children && <span>{children}</span>}</div>
  </div>
}

function PostFields({ channel, draft, lang, post, onDraft, title = true }: {
  channel: Channel; draft: Draft; lang: Language; post: Post; onDraft: PreviewProps['onDraft']; title?: boolean
}) {
  const edit = (changes: Partial<Post>) => onDraft({ edits: { ...draft.edits, [channel]: { ...draft.edits[channel], ...changes } } })
  const bodyLimit = channel === 'community' && draft.community === 'x' ? 280 : bodyLimits[channel]
  return <div className="post-fields">
    {title && <Field label={t(lang, '英文标题', 'English title')}>
      <div className="input-with-count">
        <input className="input" value={post.title} maxLength={400} onChange={(event) => edit({ title: event.target.value })} />
        {(channel === 'youtube' || channel === 'pinterest') &&
          <span className={charCount(post.title) > 100 ? 'over-limit' : ''}>{charCount(post.title)} / 100</span>}
      </div>
    </Field>}
    <Field label={t(lang, '英文正文', 'English copy')}>
      <textarea className="input" rows={4} value={post.body} maxLength={bodyLimit + 100}
        onChange={(event) => edit({ body: event.target.value })} />
      <span className={'field-counter ' + (charCount(post.body) > bodyLimit ? 'over-limit' : '')}>{charCount(post.body)} / {bodyLimit}</span>
    </Field>
    {(draft.edits[channel]?.title !== undefined || draft.edits[channel]?.body !== undefined) &&
      <button type="button" className="text-button" onClick={() => onDraft({ edits: { ...draft.edits, [channel]: {} } })}>
        {t(lang, '恢复此频道默认文案', 'Restore default copy')}
      </button>}
  </div>
}

function YouTube({ draft, posts, lang, onDraft, onCopy }: PreviewProps) {
  const post = posts.youtube
  return <>
    <div className="youtube-card">
      <Photo draft={draft} className="youtube-cover">
        <span className="frame-tag"><Image size={13} />{t(lang, '封面预览', 'Cover frame')}</span>
        <span className="frame-duration">{clipDuration}</span>
      </Photo>
      <div className="youtube-caption">
        <span className="social-avatar"><BrandMark size={20} /></span>
        <div><h3>{post.title}</h3><p>{brandName}<span aria-hidden="true"> · </span>{t(lang, '工厂纪实', 'Factory walkthrough')}</p></div>
        <span className="youtube-time"><Clapperboard size={14} />16:9</span>
      </div>
    </div>
    <div className="native-edit">
      <PostFields channel="youtube" {...{ draft, lang, post, onDraft }} />
      <section className="editor-section">
        <div className="editor-heading"><h3>{t(lang, '视频章节', 'Video chapters')}</h3><span className="mono">00:00–{clipDuration}</span></div>
        <div className="chapter-list">
          {draft.chapters.map((chapter, index) =>
            <div key={index} className="chapter-row">
              <input className="input mono" aria-label={t(lang, '章节时间 ', 'Chapter time ') + (index + 1)}
                value={chapter.time} maxLength={5} onChange={(event) => onDraft({ chapters: draft.chapters.map((item, i) => i === index ? { ...item, time: event.target.value } : item) })} />
              <input className="input" aria-label={t(lang, '章节标题 ', 'Chapter title ') + (index + 1)}
                value={chapter.name} maxLength={140} onChange={(event) => onDraft({ chapters: draft.chapters.map((item, i) => i === index ? { ...item, name: event.target.value } : item) })} />
            </div>)}
          {!validChapters(draft.chapters) && <p className="inline-error">{t(lang, '首段需从 00:00 开始，章节按顺序且间隔至少 10 秒，末段至少留出 10 秒。', 'Start at 00:00 and allow at least 10 seconds for every chapter.')}</p>}
        </div>
      </section>
      <section className="editor-section">
        <Field label={t(lang, '置顶评论', 'Pinned comment')}>
          <input className="input" maxLength={400} value={draft.pinned ?? pinnedComment(draft).split('\n')[0]} onChange={(event) => onDraft({ pinned: event.target.value })} />
        </Field>
        <div className="tracked-link"><Link2 size={15} /><a href={post.url} target="_blank" rel="noopener noreferrer">{post.url}</a></div>
        <button type="button" className="text-button" onClick={() => onCopy(pinnedComment(draft))}>{t(lang, '复制置顶评论', 'Copy pinned comment')}</button>
      </section>
      <section className="editor-section">
        <div className="editor-heading"><h3>VideoObject JSON-LD</h3><span>Rank Math</span></div>
        <div className="schema-fields">
          <Field label={t(lang, '计划首发日期', 'Planned first publish date')}><input className="input" type="date" value={draft.uploadDate} onChange={(event) => onDraft({ uploadDate: event.target.value })} /></Field>
          <Field label={t(lang, '视频嵌入 URL', 'Video embed URL')}><input className="input" type="url" placeholder="https://…" value={draft.videoUrl} maxLength={400} onChange={(event) => onDraft({ videoUrl: event.target.value })} /></Field>
        </div>
        <p className="helper">{t(lang, '发布后，填入实际首发日期与 HTTPS 播放器地址，再导入 WordPress Rank Math。', 'After publishing, enter the actual date and an HTTPS player URL before importing into Rank Math.')}</p>
        <CodePanel title="video-object.json" lang={lang} value={JSON.stringify(videoSchema(draft, post), null, 2)}
          onCopy={() => onCopy(JSON.stringify(videoSchema(draft, post), null, 2))} />
      </section>
    </div>
  </>
}

function LinkedIn({ draft, campaign, posts, lang, onDraft }: PreviewProps) {
  const [slide, setSlide] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const post = posts.linkedin
  const folded = charCount(post.body) > 210
  const cards = [
    { label: 'Sourcing brief', title: campaign.short.en, copy: campaign.insight },
    { label: 'Fabric specification', title: draft.standard, copy: 'Confirm the approved fabric and construction for ' + draft.sku + '.' },
    { label: 'MOQ & development', title: draft.moq + ' pieces', copy: campaign.lead },
    { label: 'Next step', title: 'Request the spec sheet', copy: 'Open the WordPress landing page for this campaign.' },
  ]
  const current = cards[slide]
  return <>
    <div className="linkedin-card">
      <div className="linkedin-head"><Company>{t(lang, '公司主页 · 帖子预览', 'Company page · Post preview')}</Company><MoreHorizontal size={19} aria-hidden="true" /></div>
      <p className="native-copy">{!expanded && folded ? Array.from(post.body).slice(0, 210).join('') + '… ' : post.body}
        {folded && <button type="button" className="text-button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? t(lang, '收起', 'See less') : t(lang, '查看更多', 'See more')}
        </button>}
      </p>
      <div className="document-card" aria-live="polite">
        <div className="document-copy"><span>{current.label}</span><strong>{current.title}</strong><p>{current.copy}</p>
          {slide === 3 && <External className="document-link" href={post.url}>View the brief</External>}
        </div>
        <Photo draft={draft} className="document-photo" />
      </div>
      <div className="slide-controls">
        <div className="inline-actions">
          <button type="button" className="button button-icon button-secondary" aria-label={t(lang, '上一页幻灯片', 'Previous slide')} disabled={slide === 0} onClick={() => setSlide(slide - 1)}><ChevronLeft size={17} /></button>
          <button type="button" className="button button-icon button-secondary" aria-label={t(lang, '下一页幻灯片', 'Next slide')} disabled={slide === 3} onClick={() => setSlide(slide + 1)}><ChevronRight size={17} /></button>
        </div>
        <div className="slide-indicators">{cards.map(({ label }, index) => <button key={label} aria-current={slide === index ? 'step' : undefined} aria-label={label} onClick={() => setSlide(index)} />)}</div>
        <span className="mono">{slide + 1} / 4</span>
      </div>
    </div>
    <div className="native-edit">
      <p className="helper">{t(lang, '预览在 210 个字符处折叠，建议把采购要点放在开头。', 'Preview folds at 210 characters. Put the purchasing detail up front.')}</p>
      <PostFields channel="linkedin" {...{ draft, lang, post, onDraft }} />
    </div>
  </>
}

function Pinterest({ draft, posts, lang, onDraft }: PreviewProps) {
  const post = posts.pinterest
  return <div className="portrait-layout">
    <div className="pin-card">
      <Photo draft={draft} alt={altText(draft)} className="pin-image"><span className="frame-duration">2:3</span></Photo>
      <div><strong>{post.title}</strong><span>{brandName}</span><External href={post.url}>{t(lang, '打开落地页', 'Visit landing page')}</External></div>
    </div>
    <div className="portrait-edit">
      <Field label={t(lang, 'Board 画板', 'Pinterest board')}><select className="input" value={draft.board} onChange={(event) => onDraft({ board: event.target.value })}>
        {boards.map((board) => <option key={board}>{board}</option>)}
      </select></Field>
      <PostFields channel="pinterest" {...{ draft, lang, post, onDraft }} />
      <Field label="SEO Alt Text"><textarea className="input" rows={2} maxLength={500} value={altText(draft)} onChange={(event) => onDraft({ alt: event.target.value })} /></Field>
      <div className="tracked-link"><Link2 size={15} /><a href={post.url} target="_blank" rel="noopener noreferrer">{post.url}</a></div>
    </div>
  </div>
}

function Vertical({ channel, draft, campaign, posts, lang, onDraft }: PreviewProps) {
  const reel = channel === 'instagram'
  const post = posts[reel ? 'instagram' : 'tiktok']
  return <div className="portrait-layout vertical-layout">
    <div className="device">
      <Photo draft={draft} className="device-photo">
        <div className="device-top"><span>{reel ? 'Reels' : 'TikTok'}</span><CirclePlay size={17} /></div>
        <div className="device-actions" aria-hidden="true"><Heart /><MessageCircle />{reel ? <Send /> : <Bookmark />}</div>
        <div className="device-bottom"><b>@apexline.outdoor</b><span>{reel ? 'Factory footage' : 'Studio bio ↗'}</span></div>
        {reel && draft.safeZone && <div className="safe-zone"><span>{t(lang, '顶部标题区', 'Top title area')}</span><span>{t(lang, '互动区', 'Actions')}</span><span>{t(lang, '字幕建议区', 'Caption area')}</span></div>}
        {!reel && draft.hookOverlay && <div className="hook-overlay"><span>00:00–00:03</span><strong>{draft.hook ?? campaign.hook}</strong></div>}
      </Photo>
    </div>
    <div className="portrait-edit">
      <Toggle label={reel ? t(lang, '显示 Safe-Zone', 'Show safe zone') : t(lang, '显示 3 秒钩子', 'Show three-second hook')}
        checked={reel ? draft.safeZone : draft.hookOverlay}
        onChange={(value) => onDraft(reel ? { safeZone: value } : { hookOverlay: value })} />
      {!reel && <Field label={t(lang, '开场大字', 'Opening overlay')}><input className="input" value={draft.hook ?? campaign.hook} maxLength={90}
        onChange={(event) => onDraft({ hook: event.target.value })} /></Field>}
      <PostFields channel={reel ? 'instagram' : 'tiktok'} title={false} {...{ draft, lang, post, onDraft }} />
      {reel ? <p className="helper">{t(lang, '保留顶部标题与右侧互动边距。标签与正文一同导出。', 'Keep text clear of the title and action controls. Hashtags export with the caption.')}</p> :
        <div className="rhythm-note"><Music2 size={17} /><div><strong>{t(lang, '剪辑节奏与配音', 'Pacing and voice-over')}</strong><p>{campaign.audio}</p></div></div>}
      <External className="external-inline" href={post.url}>{reel ? t(lang, '查看活动链接', 'Open campaign URL') : t(lang, 'Bio 目标链接', 'Open bio target')}</External>
    </div>
  </div>
}

function CommunityPost({ draft, campaign, posts, lang, onDraft }: PreviewProps) {
  const post = posts.community
  const options: { value: Community; label: string }[] = [
    { value: 'streetwearstartup', label: 'r/streetwearstartup' }, { value: 'entrepreneur', label: 'r/entrepreneur' }, { value: 'x', label: 'X thread' },
  ]
  const checks = geoChecks(campaign, draft)
  return <div className="community-layout">
    <div className="community-picker" role="group" aria-label={t(lang, '回复渠道', 'Reply destination')}>
      {options.map(({ value, label }) => <button key={value} type="button" className="button button-secondary" aria-pressed={draft.community === value} onClick={() => onDraft({ community: value })}>{label}</button>)}
    </div>
    <div className="community-card">
      <div className="linkedin-head"><Company>{options.find((option) => option.value === draft.community)?.label}</Company><MoreHorizontal size={19} aria-hidden="true" /></div>
      <h3>{post.title}</h3>
      <p className="native-copy">{post.body}</p>
      <div className="community-icons" aria-hidden="true"><MessageCircle size={15} /><Repeat2 size={15} /><Bookmark size={15} /></div>
    </div>
    <PostFields channel="community" {...{ draft, lang, post, onDraft }} />
    <section className="geo-card">
      <div className="editor-heading"><h3><ShieldCheck size={17} />{t(lang, 'GEO 实体一致性', 'GEO entity consistency')}</h3>
        <span>{t(lang, 'WordPress 预设规格', 'WordPress reference specs')}</span></div>
      {checks.map(({ zh, en, pass, value }) => <div key={en} className="geo-item">
        <span className={pass ? 'okay' : 'attention'}><CheckMark pass={pass} />{t(lang, zh, en)}</span><strong>{value}</strong>
      </div>)}
      <p className="helper">{t(lang, '按当前战役的落地页和规格核对。社区回复应遵守版规，按需披露关联。', 'Checks use the campaign’s landing page and reference specs. Disclose affiliation when appropriate and follow community rules.')}</p>
    </section>
  </div>
}

/** 原生预览与编辑区，共享活动主图和渠道内容。 */
export default function Preview(props: PreviewProps) {
  const { lang, channel, onChannel, posts, draft } = props
  const [compare, setCompare] = useState(false)
  return <section className="panel channel-panel" aria-label={t(lang, '频道预览', 'Channel preview')}>
    <header className="preview-heading">
      <h2><PanelTop size={19} />{t(lang, '原生预览', 'Native preview')}</h2>
      <div className="segmented preview-modes" role="group" aria-label={t(lang, '预览模式', 'Preview mode')}>
        <button type="button" aria-pressed={!compare} onClick={() => setCompare(false)}><PanelTop size={14} />{t(lang, '单端精修', 'Single channel')}</button>
        <button type="button" aria-pressed={compare} onClick={() => setCompare(true)}><Columns3 size={14} />{t(lang, '六端同屏对比', 'Compare all six')}</button>
      </div>
    </header>
    {compare ? <div className="comparison-grid">
      {channels.map((item) => <button type="button" key={item} className="compare-card" onClick={() => { onChannel(item); setCompare(false) }}>
        <span className="compare-head"><ChannelIcon channel={item} /><b>{channelInfo[item].name}</b><ArrowDownRight size={14} /></span>
        <Photo draft={draft} className={'compare-photo compare-' + item} />
        <span className="compare-content"><strong>{posts[item].title}</strong><span>{channelNotes[item][lang]}</span></span>
      </button>)}
    </div> : <>
      <nav className="channel-tabs" aria-label={t(lang, '预览频道', 'Preview channels')}>
        {channels.map((item) => <button type="button" key={item} aria-pressed={channel === item} onClick={() => onChannel(item)}>
          <span style={{ color: channelInfo[item].color }}><ChannelIcon channel={item} /></span>{channelInfo[item].short}
        </button>)}
      </nav>
      <div className="preview-content">
        <div className="preview-caption"><span><span className="channel-light" style={{ backgroundColor: channelInfo[channel].color }} />{channelNotes[channel][lang]}</span>
          <span className="mono">{channel === 'community' ? t(lang, '社区帖子', formats.community) : formats[channel]}</span>
        </div>
        {channel === 'youtube' && <YouTube {...props} />}
        {channel === 'linkedin' && <LinkedIn {...props} />}
        {channel === 'pinterest' && <Pinterest {...props} />}
        {(channel === 'instagram' || channel === 'tiktok') && <Vertical key={channel} {...props} />}
        {channel === 'community' && <CommunityPost {...props} />}
      </div>
    </>}
  </section>
}
