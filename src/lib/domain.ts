/** 界面语言和可独立排期的六个渠道。 */
export type Language = 'zh' | 'en'
export type Localized = Record<Language, string>

export const channels = ['youtube', 'linkedin', 'pinterest', 'instagram', 'tiktok', 'community'] as const
export type Channel = (typeof channels)[number]

export const channelInfo: Record<Channel, { name: string; short: string; color: string; source: string }> = {
  youtube: { name: 'YouTube', short: 'YouTube', color: '#BE312C', source: 'youtube' },
  linkedin: { name: 'LinkedIn', short: 'LinkedIn', color: '#12669D', source: 'linkedin' },
  pinterest: { name: 'Pinterest', short: 'Pinterest', color: '#A91C36', source: 'pinterest' },
  instagram: { name: 'Instagram Reels', short: 'Reels', color: '#A73C65', source: 'instagram' },
  tiktok: { name: 'TikTok', short: 'TikTok', color: '#293544', source: 'tiktok' },
  community: { name: 'Reddit / X', short: 'Reddit / X', color: '#B74427', source: 'reddit' },
}

export type ScheduleStatus = 'draft' | 'review' | 'scheduled' | 'published'
export const scheduleStatuses: ScheduleStatus[] = ['draft', 'review', 'scheduled', 'published']

/** 排期保留浏览器本地时钟，导出时转换为带时区含义的 UTC 时间。 */
export interface ScheduleEntry {
  id: string
  campaignId?: string
  channel: Channel
  date: string
  time: string
  title: string
  body: string
  status: ScheduleStatus
  image?: string
  url?: string
  community?: 'streetwearstartup' | 'entrepreneur' | 'x'
  alt?: string
  board?: string
  pinned?: string
}

export const brandName = 'APEXLINE Outdoor'
export const demoEmail = 'demo@ourship.win'
export const studioOrigin = 'https://social.ourship.win'

export function t(lang: Language, zh: string, en: string) {
  return lang === 'zh' ? zh : en
}
