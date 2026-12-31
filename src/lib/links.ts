import type { Localized } from './domain'

export const wpOrigin = 'https://outdoor-wp.ourship.win'
export const utmMedium = 'social_organic'

export const landingPages: { path: string; label: Localized }[] = [
  { path: '/', label: { zh: 'WordPress 首页', en: 'WordPress home' } },
  { path: '/shop/', label: { zh: '户外成衣目录', en: 'Outdoorwear catalogue' } },
  { path: '/moq-estimator/', label: { zh: '起订量估算器', en: 'MOQ estimator' } },
  { path: '/factory-qc/', label: { zh: '工厂质检流程', en: 'Factory quality control' } },
  { path: '/request-a-quote/', label: { zh: '提交询盘', en: 'Request a quote' } },
  { path: '/product/custom-upf-50-fishing-shirt/', label: { zh: 'UPF 50+ 钓鱼防晒服', en: 'UPF 50+ fishing shirt' } },
  { path: '/product/custom-rowing-crew-unisuit/', label: { zh: '赛艇与俱乐部队服', en: 'Rowing crew unisuit' } },
]

/** 仅使用站点白名单路径，避免可编辑字段将落地链接指向其他主机。 */
export function buildUtm({ path, source, campaign, content }: {
  path: string; source: string; campaign: string; content: string
}) {
  const url = new URL(landingPages.some((page) => page.path === path) ? path : '/', wpOrigin)
  const values = { utm_source: source, utm_medium: utmMedium, utm_campaign: campaign, utm_content: content }
  for (const [key, value] of Object.entries(values)) {
    if (value.trim()) url.searchParams.set(key, value.trim())
  }
  return url.href
}
