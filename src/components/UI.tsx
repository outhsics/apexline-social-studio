import { Check, ChevronRight, Code2, Copy, Download, ExternalLink, X } from 'lucide-react'
import { useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { t } from '../lib/domain'
import type { Channel, Language } from '../lib/domain'

/** 小尺寸品牌标识，侧栏字标与频道模拟头像共用。 */
export function BrandMark({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none">
    <path d="M2.5 18.5 10.8 5l4.2 6.7h-3.1L10.8 10l-5.2 8.5z" fill="currentColor" />
    <path d="m13.5 18.5 3.8-6.1 4 6.1h-3l-1.1-1.7-1 1.7z" fill="#FF8E63" />
    <path d="M7.9 18.5l2.5-4h3.1l-2.5 4z" fill="currentColor" />
  </svg>
}

/** 频道标记只参与识别，文字标签由父元素提供。 */
export function ChannelIcon({ channel, size = 17, className }: { channel: Channel; size?: number; className?: string }) {
  const glyphs: Record<Channel, ReactNode> = {
    youtube: <path fillRule="evenodd" d="M21.6 6.8c.4 1.4.4 5.2.4 5.2s0 3.8-.4 5.2a2.6 2.6 0 0 1-1.8 1.8c-1.6.4-7.8.4-7.8.4s-6.2 0-7.8-.4a2.6 2.6 0 0 1-1.8-1.8C2 15.8 2 12 2 12s0-3.8.4-5.2A2.6 2.6 0 0 1 4.2 5c1.6-.4 7.8-.4 7.8-.4s6.2 0 7.8.4a2.6 2.6 0 0 1 1.8 1.8ZM10 15.3l5.6-3.3L10 8.7z" />,
    linkedin: <path fillRule="evenodd" d="M20 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1ZM8.1 10h-2.5v8h2.5zm.3-2.6a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0ZM18.4 13.1c0-2.3-1.2-3.3-2.8-3.3-1.2 0-2 .7-2.3 1.2v-1h-2.5v8h2.5v-4.1c0-1.1.4-1.8 1.4-1.8.9 0 1.2.7 1.2 1.7V18h2.5z" />,
    pinterest: <path d="M12 2.3a9.7 9.7 0 0 0-3.5 18.8c-.1-.8-.2-2 .1-2.9l1.2-5s-.3-.7-.3-1.6c0-1.5.9-2.7 2-2.7.9 0 1.3.6 1.3 1.4 0 .9-.6 2.3-.9 3.5-.3 1 .5 1.8 1.5 1.8 1.8 0 3-2.3 3-4.9 0-2-1.4-3.6-3.9-3.6-2.8 0-4.6 2.1-4.6 4.5 0 .8.2 1.4.6 1.9.1.2.2.3.1.5l-.2.8c0 .2-.2.3-.4.2-1.2-.5-1.7-1.9-1.7-3.4 0-2.5 2.1-5.6 6.3-5.6 3.4 0 5.6 2.5 5.6 5.1 0 3.4-1.9 5.9-4.7 5.9-.9 0-1.8-.5-2.1-1.1l-.6 2.4c-.2.8-.7 1.9-1.1 2.6.8.2 1.6.3 2.3.3a9.7 9.7 0 0 0 0-19.4Z" />,
    instagram: <g fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.7" /><circle cx="12" cy="12" r="3.9" /><circle cx="17.2" cy="6.9" r="0.9" fill="currentColor" stroke="none" /></g>,
    tiktok: <path d="M13 3h3.1c.2 2 1.5 3.8 4 4.2v3.1a8.2 8.2 0 0 1-4-1.4v6.8a5.5 5.5 0 1 1-5.5-5.5c.3 0 .6 0 .9.1v3.2a2.5 2.5 0 1 0 1.5 2.3Z" />,
    community: <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 11.4a2 2 0 0 0-2.9-1.8A9.1 9.1 0 0 0 12 8.2L13 4l3 .7" /><circle cx="17.4" cy="5" r="1.5" />
      <path d="M6.9 9.6a2 2 0 0 0-2.7 2.8 3 3 0 0 0-.1.8c0 2.7 3.5 4.8 7.9 4.8s7.9-2.1 7.9-4.8a3 3 0 0 0-.2-.9 2 2 0 0 0 .3-.9M7 9.6a9 9 0 0 1 5-1.4M9.1 15a5.4 5.4 0 0 0 5.8 0" />
      <circle cx="8.8" cy="12.5" r=".9" fill="currentColor" stroke="none" /><circle cx="15.2" cy="12.5" r=".9" fill="currentColor" stroke="none" />
    </g>,
  }
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor" className={className}>{glyphs[channel]}</svg>
}

/** 原生 dialog 照顾焦点与 Escape。右侧详情和中央对话框共享同一入口。 */
export function Dialog({ title, description, onClose, children, side, className = '', lang = 'zh' }: {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  side?: 'right'
  className?: string
  lang?: Language
}) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = ref.current
    element?.showModal()
    return () => element?.close()
  }, [])
  return <dialog
    ref={ref}
    className={'dialog ' + (side ? 'dialog-side ' : '') + className}
    aria-labelledby={id}
    aria-describedby={description ? id + '-description' : undefined}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose()
    }}
  >
    <header className="dialog-header">
      <div><h2 id={id}>{title}</h2>{description && <p id={id + '-description'}>{description}</p>}</div>
      <button type="button" aria-label={t(lang, '关闭', 'Close')} className="button button-icon button-quiet" onClick={onClose}><X size={19} /></button>
    </header>
    {children}
  </dialog>
}

export function Field({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={'field ' + className}>
    <span className="field-label">{label}</span>
    {children}
    {hint && <span className="field-hint">{hint}</span>}
  </label>
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button type="button" className="toggle" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
    <span className="toggle-track" aria-hidden="true"><span /></span>{label}
  </button>
}

export function CodePanel({ title, value, lang, onCopy, onDownload }: {
  title: string; value: string; lang: Language; onCopy: () => void; onDownload?: () => void
}) {
  return <section className="code-panel">
    <header>
      <strong><Code2 size={16} />{title}</strong>
      <div className="inline-actions">
        <button type="button" className="button button-quiet" onClick={onCopy}><Copy size={14} />{t(lang, '复制', 'Copy')}</button>
        {onDownload && <button type="button" className="button button-quiet" onClick={onDownload}><Download size={14} />{t(lang, '下载', 'Download')}</button>}
      </div>
    </header>
    <pre tabIndex={0} aria-label={title}><code>{value}</code></pre>
  </section>
}

export function External({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={14} aria-hidden="true" /></a>
}

export function Crumb({ first, last }: { first?: string; last: string }) {
  return <div className="breadcrumb">{first && <><span>{first}</span><ChevronRight size={14} /></>}<strong>{last}</strong></div>
}

export function CheckMark({ pass }: { pass: boolean }) {
  return pass ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />
}
