import type { Channel, Localized } from './domain'

export type AssetCategory = 'factory' | 'craft' | 'product' | 'outdoor'
export type Ratio = '16:9' | '9:16' | '2:3' | '1:1'

export const categoryLabels: Record<AssetCategory, Localized> = {
  factory: { zh: '工厂车间', en: 'Factory floor' },
  craft: { zh: '工艺细节', en: 'Construction details' },
  product: { zh: '棚拍成衣', en: 'Product studio' },
  outdoor: { zh: '户外场景', en: 'Outdoor scenes' },
}
export const ratios: Ratio[] = ['16:9', '9:16', '2:3', '1:1']

/** 素材以原图尺寸展示，适配项表示建议采用的完整图像布局。 */
export interface Asset {
  id: string
  name: Localized
  category: AssetCategory
  width: number
  height: number
  formats: Ratio[]
  channels: Channel[]
  hook: string
}

const wide: Ratio[] = ['16:9', '1:1']
const portrait: Ratio[] = ['9:16', '2:3', '1:1']
const wall: Channel[] = ['youtube', 'linkedin', 'community']
const detail: Channel[] = ['linkedin', 'pinterest', 'tiktok']
const gear: Channel[] = ['pinterest', 'instagram', 'linkedin']
const scene: Channel[] = ['youtube', 'instagram', 'tiktok']

function photo(id: string, name: Localized, category: AssetCategory, width: number, height: number, formats: Ratio[], channels: Channel[], hook: string): Asset {
  return { id, name, category, width, height, formats, channels, hook }
}

export const assets: Asset[] = [
  photo('hero-factory-sewing', { zh: '成衣缝制车间', en: 'Garment sewing floor' }, 'factory', 1280, 853, wide, wall, 'What does a repeatable production hand-off look like? Follow a garment through the sewing line.'),
  photo('hero-sublimation', { zh: '数码升华印花车间', en: 'Digital sublimation floor' }, 'factory', 1280, 853, ['16:9', '9:16', '1:1'], wall, 'Watch the print move from the roll to the garment panel. Check the same repeat before approving bulk.'),
  photo('hero-fishing-boat', { zh: '近海渔船与日落', en: 'Fishing boat at sunset' }, 'factory', 1200, 800, wide, scene, 'What matters on a full day on deck? Sun coverage, unrestricted casting and a fabric that dries quickly.'),
  photo('craft-qc-packing', { zh: '成衣抽检与包装', en: 'Garment inspection and packing' }, 'craft', 1000, 666, wide, wall, 'Ask for the inspection record before cartons close. Photograph the defect and log its disposition.'),
  photo('craft-flatlock-seam', { zh: '对比色平缝走线', en: 'Contrast flatlock stitching' }, 'craft', 1000, 666, ['16:9', '9:16', '2:3', '1:1'], detail, 'Zoom in on the flatlock. Check stitch balance across the stretch point before fitting the next sample.'),
  photo('craft-trims-zipper', { zh: '拉链与辅料选样', en: 'Zipper and trim selection' }, 'craft', 1000, 666, ['16:9', '2:3', '1:1'], detail, 'Approve the zipper, tape and labels on a single trim sheet before cutting.'),
  photo('cat-fishing', { zh: '山溪路亚场景', en: 'Stream fishing in the field' }, 'outdoor', 1200, 800, ['16:9', '9:16', '1:1'], scene, 'Fit for the cast. Check cuff coverage with the arm fully extended.'),
  photo('cat-surf-swim', { zh: '海浪与冲浪动作', en: 'Surf in motion' }, 'outdoor', 1200, 800, wide, scene, 'Review the wet fit after a paddle. Look for neck and underarm seams that stay flat.'),
  photo('cat-hunting', { zh: '林地与野生鹿', en: 'Woodland field scene' }, 'outdoor', 1200, 800, ['16:9', '2:3', '1:1'], scene, 'Compare woodland tones under indirect light before locking a camouflage colourway.'),
  photo('cat-rowing', { zh: '平静水面赛艇实拍', en: 'Rowing on flat water' }, 'outdoor', 1200, 800, wide, scene, 'Review the catch and finish in the same fitting session. The kit should move through both positions.'),
  photo('cat-skiing', { zh: '粉雪滑行场景', en: 'Powder skiing scene' }, 'outdoor', 1200, 800, ['16:9', '9:16', '1:1'], scene, 'Test shell reach and hood clearance together with the layers the skier will wear.'),
  photo('prod-fishing-shirt', { zh: '水纹钓鱼防晒上衣', en: 'Water-pattern fishing shirt' }, 'product', 1000, 1000, portrait, gear, 'Ask for the test report on the finished colourway, then confirm the sleeve and neck coverage.'),
  photo('prod-sun-hoodie', { zh: '深海蓝防晒连帽衫', en: 'Navy sun hoodie' }, 'product', 1000, 1000, portrait, gear, 'Fit the hood on the move. Note how much visibility and coverage remain when turning the head.'),
  photo('prod-woven-vented', { zh: '轻量梭织通风衬衫', en: 'Vented woven shirt' }, 'product', 1000, 1000, portrait, gear, 'Review pocket access with a pack on and check ventilation after the first wash.'),
  photo('prod-rash-guard', { zh: '长袖冲浪防磨衣', en: 'Long-sleeve rash guard' }, 'product', 1000, 1000, portrait, gear, 'Check wet stretch, rebound and the seam position before approving the surf sample.'),
  photo('prod-board-shorts', { zh: '藏青冲浪短裤', en: 'Navy board shorts' }, 'product', 1000, 1000, portrait, gear, 'Look at pocket drainage and the waistband attachment before grading the sizes.'),
  photo('prod-camo-hoodie', { zh: '林地迷彩连帽衫', en: 'Woodland camo hoodie' }, 'product', 1000, 1000, portrait, gear, 'Review the print repeat across the sleeve, hood and body on the same approval sample.'),
  photo('prod-rowing-unisuit', { zh: '拼色赛艇连体队服', en: 'Contrast-panel rowing unisuit' }, 'product', 1000, 1000, portrait, gear, 'Use two fit photos per size, one at the catch and one at the finish.'),
  photo('prod-ski-shell', { zh: '风雪防护硬壳夹克', en: 'Weatherproof ski shell' }, 'product', 1000, 1000, portrait, gear, 'Place the zipper and pockets where they stay reachable with gloves and a harness.'),
]

export function imagePath(asset: Asset) {
  return '/images/' + asset.id + '.jpg'
}

export function getAsset(id: string) {
  return assets.find((asset) => asset.id === id) ?? assets[0]
}
