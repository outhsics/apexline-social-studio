import { getAsset, imagePath } from '../../lib/assets'
import { daysFrom, toDateKey } from '../../lib/dates'
import { brandName, channelInfo, channels, demoEmail, studioOrigin } from '../../lib/domain'
import type { Channel, Language, ScheduleEntry } from '../../lib/domain'
import { buildUtm, wpOrigin } from '../../lib/links'
import { boards } from './campaigns'
import type { Campaign } from './campaigns'

export interface Chapter { time: string; name: string }
export interface Post { title: string; body: string; url: string }
export type Posts = Record<Channel, Post>
export type Community = NonNullable<ScheduleEntry['community']>

/** 每个战役拥有独立的编辑稿，未自定义的内容始终使用实时生成值。 */
export interface Draft {
  name?: string
  buyer?: string
  sku: string
  moq: string
  standard: string
  path: string
  assetId: string
  utmCampaign: string
  utmContent: string
  board: string
  alt?: string
  pinned?: string
  hook?: string
  community: Community
  edits: Partial<Record<Channel, Partial<Pick<Post, 'title' | 'body'>>>>
  chapters: Chapter[]
  safeZone: boolean
  hookOverlay: boolean
  videoUrl: string
  uploadDate: string
}

const chapterTimes = ['00:00', '00:35', '01:28', '02:34', '03:36']
export const clipDuration = '04:20'
export const bodyLimits = { youtube: 5000, linkedin: 3000, pinterest: 500, instagram: 2200, tiktok: 2200, community: 9000 }
const titleLimits = { youtube: 100, linkedin: 200, pinterest: 100, instagram: 150, tiktok: 150, community: 300 }

export const charCount = (value: string) => Array.from(value).length

export function baseDraft(campaign: Campaign): Draft {
  return {
    sku: campaign.sku, moq: campaign.moq, standard: campaign.standard, path: campaign.land,
    assetId: campaign.asset, utmCampaign: campaign.id.replaceAll('-', '_'), utmContent: 'factory_walkthrough',
    board: boards[campaign.board], community: 'streetwearstartup', edits: {},
    chapters: campaign.chapters.map((name, index) => ({ time: chapterTimes[index], name })),
    safeZone: true, hookOverlay: true, videoUrl: '', uploadDate: toDateKey(new Date()),
  }
}

export function utmSource(channel: Channel, draft: Draft) {
  return channel === 'community' && draft.community === 'x' ? 'x' : channelInfo[channel].source
}

export function postUrl(channel: Channel, draft: Draft) {
  return buildUtm({ path: draft.path, source: utmSource(channel, draft), campaign: draft.utmCampaign, content: draft.utmContent })
}

export function altText(draft: Draft) {
  return draft.alt ?? getAsset(draft.assetId).name.en + ' — ' + brandName
}

export function pinnedComment(draft: Draft) {
  return (draft.pinned ?? 'Get the spec sheet and sampling checklist for ' + (draft.sku || 'this style') + '.') +
    '\n' + postUrl('youtube', draft)
}

function specs(draft: Draft) {
  return [draft.sku.trim(), draft.moq.trim() && 'MOQ ' + draft.moq.trim(), draft.standard.trim()].filter(Boolean).join(' · ')
}

export function buildPosts(campaign: Campaign, draft: Draft): Posts {
  const details = specs(draft)
  const defaultContent: Record<Channel, Omit<Post, 'url'>> = {
    youtube: { title: campaign.video, body: [campaign.intro, brandName + ' | ' + details].join('\n\n') },
    linkedin: { title: campaign.video, body: [
      campaign.insight,
      brandName + ' is sharing the sourcing notes for ' + campaign.category.en.toLowerCase() + '. ' + details + '.',
      campaign.lead + ' Open the product brief for the next conversation.',
    ].join('\n\n') },
    pinterest: { title: campaign.pin, body: campaign.pinBody + ' ' + details + '.' },
    instagram: { title: campaign.short.en, body: [campaign.reels, details, campaign.hashtags].join('\n\n') },
    tiktok: { title: draft.hook ?? campaign.hook, body: [
      draft.hook ?? campaign.hook, 'Workshop notes from ' + brandName + '. ' + details + '.', 'Find the specification and sample request in our bio.',
    ].join('\n\n') },
    community: { title: campaign.short.en + ' sourcing notes', body: draft.community === 'x'
      ? campaign.thread
      : campaign.reddit + '\n\nDisclosure: I work with ' + brandName + '. For ' + campaign.category.en.toLowerCase() + ', our reference brief is ' + details + '.' },
  }
  const result = {} as Posts
  for (const channel of channels) {
    result[channel] = { ...defaultContent[channel], ...draft.edits[channel], url: postUrl(channel, draft) }
  }
  return result
}

export function checkLengths(posts: Posts, community: Community) {
  return channels.every((channel) => {
    const { title, body } = posts[channel]
    const limit = channel === 'community' && community === 'x' ? 280 : bodyLimits[channel]
    return title.trim() && body.trim() && charCount(title) <= titleLimits[channel] && charCount(body) <= limit
  })
}

/** 审核 WordPress 目标页的预设规格，使用当前草稿的实体值而非展示文案。 */
export function geoChecks(campaign: Campaign, draft: Draft) {
  const page = campaignsForPath(draft.path, campaign)
  const matchedCategory = page.category.en === campaign.category.en
  return [
    { zh: '品牌', en: 'Brand', value: brandName, pass: true },
    { zh: '品类与落地页', en: 'Category and landing page', value: campaign.category.en, pass: matchedCategory },
    { zh: '起订量', en: 'MOQ', value: draft.moq ? draft.moq + ' pcs' : '—', pass: draft.moq.trim() === page.moq },
    { zh: '材料与标准', en: 'Material and standard', value: draft.standard || '—', pass: draft.standard.trim().toLowerCase() === page.standard.toLowerCase() },
  ]
}

function campaignsForPath(path: string, campaign: Campaign) {
  return path === campaign.land ? campaign : { category: { en: '' }, moq: '', standard: '' }
}

export function validChapters(chapters: Chapter[]) {
  const seconds = chapters.map(({ time }) => {
    if (!/^\d{2}:[0-5]\d$/.test(time)) return -1
    const [mm, ss] = time.split(':').map(Number)
    return mm * 60 + ss
  })
  return chapters.length >= 3 && seconds[0] === 0 && chapters.every(({ name }, i) =>
    name.trim() && seconds[i] <= 250 && (i === 0 || seconds[i] - seconds[i - 1] >= 10),
  )
}

function approvedVideoUrl(input: string) {
  try {
    const url = new URL(input)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined
  } catch {
    return undefined
  }
}

export function videoSchema(draft: Draft, post: Post) {
  const asset = getAsset(draft.assetId)
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: post.title,
    description: post.body,
    thumbnailUrl: [new URL(imagePath(asset), studioOrigin).href],
    uploadDate: draft.uploadDate ? draft.uploadDate + 'T12:00:00Z' : undefined,
    duration: 'PT4M20S',
    embedUrl: approvedVideoUrl(draft.videoUrl),
    publisher: { '@type': 'Organization', name: brandName, url: wpOrigin, email: demoEmail },
  }
}

export function entriesFromDraft(draft: Draft, posts: Posts, now = new Date()): ScheduleEntry[] {
  const times = ['09:00', '11:30', '14:00', '17:30', '18:30', '10:00']
  return channels.map((channel, index) => {
    const post = posts[channel]
    const section = channel === 'youtube'
      ? draft.chapters.map(({ time, name }) => time + ' ' + name).join('\n') : ''
    return {
      id: crypto.randomUUID(), channel, date: toDateKey(daysFrom(now, 1 + Math.floor(index / 2))),
      time: times[index], title: post.title, body: section ? post.body + '\n\n' + section : post.body,
      status: 'review', image: imagePath(getAsset(draft.assetId)), url: post.url,
      community: channel === 'community' ? draft.community : undefined,
      alt: channel === 'pinterest' ? altText(draft) : undefined,
      board: channel === 'pinterest' ? draft.board : undefined,
      pinned: channel === 'youtube' ? pinnedComment(draft) : undefined,
    }
  })
}

export function buildWebhookPayload(campaign: Campaign, draft: Draft, entries: ScheduleEntry[], lang: Language) {
  return {
    mode: 'sandbox',
    campaign: {
      name: draft.name ?? campaign.name.en, sku: draft.sku, moq: draft.moq, standard: draft.standard,
      category: campaign.category.en, buyer: draft.buyer ?? campaign.buyer[lang], landingPath: draft.path,
    },
    media: { url: new URL(imagePath(getAsset(draft.assetId)), studioOrigin).href, alt: altText(draft) },
    posts: entries.map(({ channel, title, body, url, date, time, board, pinned, community }) =>
      ({ channel, title, body, url, date, time, board, pinned, community })),
  }
}
