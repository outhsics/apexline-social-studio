import type { Localized } from './domain'

export const wpOrigin = 'https://outdoor-wp.ourship.win'
export const utmMedium = 'social_organic'

/** WordPress 品类站的现行路径，活动、排期与归因工具共用这一份白名单。 */
export const wpPaths = {
  home: '/',
  fishingCategory: '/fishing-apparel-manufacturer/',
  fishingShirts: '/custom-fishing-shirts/',
  sunHoodies: '/custom-sun-hoodies/',
  boardShorts: '/custom-board-shorts/',
  rashGuards: '/custom-rash-guards/',
  factoryQC: '/factory-qc/',
  moqEstimator: '/moq-estimator/',
  quote: '/request-a-quote/',
} as const

export const landingPages: { path: string; label: Localized }[] = [
  { path: wpPaths.home, label: { zh: '独立站首页', en: 'WordPress home' } },
  { path: wpPaths.fishingCategory, label: { zh: '钓鱼防晒品类', en: 'Fishing apparel manufacturing' } },
  { path: wpPaths.fishingShirts, label: { zh: '定制钓鱼衬衫', en: 'Custom fishing shirts' } },
  { path: wpPaths.sunHoodies, label: { zh: '防晒连帽衫', en: 'Custom sun hoodies' } },
  { path: wpPaths.boardShorts, label: { zh: '冲浪与船钓短裤', en: 'Custom board shorts' } },
  { path: wpPaths.rashGuards, label: { zh: '高弹防磨衣与赛艇服', en: 'Custom rash guards and rowing kit' } },
  { path: wpPaths.factoryQC, label: { zh: '工厂质检流程', en: 'Factory quality control' } },
  { path: wpPaths.moqEstimator, label: { zh: '起订量估算器', en: 'MOQ estimator' } },
  { path: wpPaths.quote, label: { zh: '提交询盘', en: 'Request a quote' } },
]

export function isLandingPath(path: unknown): path is string {
  return landingPages.some((page) => page.path === path)
}

/** 仅使用站点白名单路径，避免可编辑字段将落地链接指向其他主机。 */
export function buildUtm({ path, source, campaign, content }: {
  path: string; source: string; campaign: string; content: string
}) {
  const url = new URL(isLandingPath(path) ? path : wpPaths.home, wpOrigin)
  const values = { utm_source: source, utm_medium: utmMedium, utm_campaign: campaign, utm_content: content }
  for (const [key, value] of Object.entries(values)) {
    if (value.trim()) url.searchParams.set(key, value.trim())
  }
  return url.href
}

/** 迁移本地已保存的 UTM，保留标记并把下线页面替换为活动现行路径。 */
export function refreshTrackingLink(value: unknown, source: string, fallbackPath: string) {
  if (typeof value !== 'string') return undefined
  try {
    const url = new URL(value)
    if (url.origin !== wpOrigin || url.username || url.password) return undefined
    return buildUtm({
      path: isLandingPath(url.pathname) ? url.pathname : fallbackPath,
      source,
      campaign: url.searchParams.get('utm_campaign') ?? '',
      content: url.searchParams.get('utm_content') ?? '',
    })
  } catch {
    return undefined
  }
}
