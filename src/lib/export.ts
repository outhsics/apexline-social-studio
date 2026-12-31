import { localScheduleToIso } from './dates'
import { studioOrigin } from './domain'
import type { ScheduleEntry } from './domain'

/** 复制文本。非安全上下文保留手动复制回退，由界面反馈失败。 */
export async function copyText(value: string): Promise<boolean> {
  if (!navigator.clipboard) return false
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}

/** 生成原生浏览器下载，延迟释放对象 URL 让下载完成取流。 */
export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

function providerSettings(entry: ScheduleEntry) {
  switch (entry.channel) {
    case 'youtube': return { __type: 'youtube', title: entry.title, type: 'public' }
    case 'linkedin': return { __type: 'linkedin-page' }
    case 'pinterest': return { __type: 'pinterest', board: '<PINTEREST_BOARD_ID>', title: entry.title, link: entry.url ?? '' }
    case 'instagram': return { __type: 'instagram', post_type: 'post' }
    case 'tiktok': return {
      __type: 'tiktok', privacy_level: 'SELF_ONLY', duet: false, stitch: false, comment: true,
      autoAddMusic: 'no', brand_content_toggle: false, brand_organic_toggle: false, content_posting_method: 'UPLOAD',
    }
    case 'community': return entry.community === 'x'
      ? { __type: 'x', who_can_reply_post: 'everyone' }
      : { __type: 'reddit', subreddit: [{ value: {
        subreddit: entry.community ?? 'streetwearstartup', title: entry.title, type: 'self',
      } }] }
  }
}

/** 导出逐时段的 Postiz 草稿请求及补齐账号、媒体所需的映射数据。 */
export function buildPostizPayload(entries: ScheduleEntry[]) {
  return {
    mode: 'sandbox',
    endpoint: '/public/v1/posts',
    method: 'POST',
    mapping: 'Resolve integration, uploaded media and board IDs from the connected Postiz workspace. Attach video or document media where the provider requires it.',
    requests: entries.map((entry) => {
      const settings = providerSettings(entry)
      const communityLink = entry.channel === 'community' ? '' : entry.url
      const content = [entry.body || entry.title, communityLink && !entry.body.includes(communityLink) ? communityLink : '']
        .filter(Boolean).join('\n\n')
      return {
        channel: entry.channel,
        localStatus: entry.status,
        sourceMedia: entry.image ? { url: new URL(entry.image, studioOrigin).href, alt: entry.alt } : undefined,
        selectedBoard: entry.board,
        pinnedComment: entry.pinned,
        payload: {
          type: 'draft',
          date: localScheduleToIso(entry.date, entry.time) ?? null,
          shortLink: false,
          tags: [],
          posts: [{
            integration: { id: `<${settings.__type.toUpperCase().replaceAll('-', '_')}_INTEGRATION_ID>` },
            value: [{ content, image: [] }],
            settings,
          }],
        },
      }
    }),
  }
}
