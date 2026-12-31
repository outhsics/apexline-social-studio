import type { Localized } from '../../lib/domain'
import { wpPaths } from '../../lib/links'

/** 四套战役的品类、落地页和英语内容来自同一主数据。 */
export interface Campaign {
  id: string
  short: Localized
  name: Localized
  angle: Localized
  buyer: Localized
  category: Localized
  sku: string
  moq: string
  standard: string
  land: string
  asset: string
  board: number
  lead: string
  video: string
  intro: string
  insight: string
  pin: string
  pinBody: string
  reels: string
  hashtags: string
  hook: string
  audio: string
  reddit: string
  thread: string
  chapters: string[]
}

export const campaigns: Campaign[] = [
  {
    id: 'upf-fishing', short: { zh: 'UPF 50+ 钓鱼防晒服', en: 'UPF 50+ fishing shirt' },
    name: { zh: 'UPF 50+ 钓鱼防晒服 · AATCC 183 实测与升华拆解', en: 'UPF 50+ fishing shirts: AATCC 183 and sublimation' },
    angle: { zh: '防晒标准与升华实拍', en: 'UV testing and sublimation' },
    buyer: { zh: '户外品牌采购 / 品类经理', en: 'Outdoor apparel buyers and category managers' },
    category: { zh: '钓鱼防晒服', en: 'Fishing sun apparel' },
    sku: 'APX-FSH-01', moq: '100', standard: '160 GSM · UPF 50+ · AATCC 183',
    land: wpPaths.fishingShirts, asset: 'hero-sublimation', board: 0,
    lead: 'Allow 7–10 business days for a first development sample after art and fabric approval.',
    video: 'UPF 50+ Fishing Shirts: Sublimation & the AATCC 183 Test',
    intro: 'Follow a fishing shirt from print transfer to flatlock stitching. See which fabric and colourway details to record when requesting an AATCC 183 test on the finished fabric.',
    insight: 'A fabric claim is only as useful as the sample it describes. Match the report to the finished fabric, colourway and test conditions before the purchase order is signed.',
    pin: 'UPF 50+ Fishing Shirt OEM | AATCC 183 & Sublimation',
    pinBody: 'A sourcing reference for custom long-sleeve fishing shirts. Review sublimation artwork, seam placement and UV test scope before bulk approval.',
    reels: 'From transfer roll to finished fishing shirt. Watch the print align at the sleeve, then check the UV test scope before signing off.',
    hashtags: '#FishingApparel #SublimationPrinting #OutdoorOEM #UPF50',
    hook: 'Check the test before you print.',
    audio: '0–3s: transfer paper peel. 3–8s: print alignment. 8–14s: close-up of a flatlock seam. VO: “Ask which fabric and colourway the report covers.”',
    reddit: 'If your factory quotes UPF 50+, ask for the AATCC 183 report on the fabric you are actually ordering. Match the construction and colourway, and clarify any wet or stretch conditions for your use case. A washed sample is useful for fitting, even if it is a separate test condition.',
    thread: 'Buying a UPF 50+ fishing shirt?\n1. Match the AATCC 183 report to the fabric and colourway.\n2. Check print alignment at the seams.\n3. Review sun coverage in casting position.',
    chapters: ['Sample objectives', 'Fabric and UPF test scope', 'Sublimation transfer', 'Flatlock and measurement', 'Your sourcing checklist'],
  },
  {
    id: 'mix-moq', short: { zh: '100 件跨款混单', en: '100-piece mixed order' },
    name: { zh: '100 件跨款混色混码 · 新品牌低风险首单方案', en: 'A 100-piece mixed first order for emerging brands' },
    angle: { zh: '跨款、混色、混码方案', en: 'Mix styles, colours and sizes' },
    buyer: { zh: '初创品牌创始人 / 独立站采购', en: 'Early-stage founders and private-label buyers' },
    category: { zh: '户外服混合首单', en: 'Mixed outdoorwear starter order' },
    sku: 'Mix-MOQ', moq: '100', standard: '140–180 GSM · Shared fabric and trims',
    land: wpPaths.moqEstimator, asset: 'hero-factory-sewing', board: 1,
    lead: 'Plan 7–10 business days for a fit sample once the order matrix and shared materials are confirmed.',
    video: 'How to Plan a 100-Piece Mixed Outdoorwear Order',
    intro: 'Build a small first run around a shared fabric and trim family. This walkthrough shows how to allocate sizes, flag colour minimums and compare the sampling options.',
    insight: 'A 100-piece total works when the styles share the right materials. Confirm separate dye-lot or trim minimums before spreading the order across colours.',
    pin: '100-Piece Outdoorwear MOQ | Mixed Style and Size Planner',
    pinBody: 'Plan a private-label trial order with a size matrix, model split and shared material checklist.',
    reels: 'A first run needs a size curve, a fabric plan and a ceiling on colourways. Start with the combinations the factory can actually group.',
    hashtags: '#SmallBatchManufacturing #PrivateLabel #Outdoorwear #MOQ',
    hook: '100 pieces. One clear size matrix.',
    audio: 'Open on three folded styles. Cut to colour swatches, then the order matrix. VO: “Group shared materials first. Split sizes second.”',
    reddit: 'For a mixed first order, send a style × colour × size matrix. Ask which rows can share fabric and trims, and which need a separate dye lot. Confirm the minimum per material before negotiating the garment total.',
    thread: 'Planning a small apparel run?\n1. Use one fabric family.\n2. Show the size curve for each style.\n3. Check dye-lot and trim minimums.',
    chapters: ['The first-order brief', 'Grouping shared fabrics', 'Size and colour allocation', 'Sampling and grading', 'Reading the quote'],
  },
  {
    id: 'factory-qc', short: { zh: 'AQL 2.5 工厂质检', en: 'AQL 2.5 factory QC' },
    name: { zh: 'AQL 2.5 五道验货 · 车间平缝与色牢度质检实拍', en: 'AQL 2.5 factory QC: five inspection gates' },
    angle: { zh: '平缝、色牢度与装箱', en: 'Seams, colourfastness and packing' },
    buyer: { zh: '供应链经理 / 质量负责人', en: 'Supply-chain managers and quality leads' },
    category: { zh: '成衣品控与验货', en: 'Garment quality inspection' },
    sku: 'Factory QC', moq: '100', standard: 'AQL 2.5 · Flatlock · Colourfastness',
    land: wpPaths.factoryQC, asset: 'craft-qc-packing', board: 2,
    lead: 'Confirm the defect classes, sampling level and sign-off window in the purchase order.',
    video: 'Inside Factory QC: Five Controls from Fabric to Packing',
    intro: 'Walk through incoming inspection, first-piece approval, inline checks, final sampling and packing. Review a flatlock seam and a colourfastness check as separate controls.',
    insight: 'AQL 2.5 defines an acceptance sampling level for a stated defect class. Write down the sampling level and defect criteria before the final inspection starts.',
    pin: 'AQL 2.5 Garment QC | Factory Inspection Checklist',
    pinBody: 'Five inspection gates for outdoor garments, covering stitches, measurements, colourfastness, defects and carton labels.',
    reels: 'Inspect a first piece, pull an inline sample, then document final defects before packing. A sample record makes a finding traceable.',
    hashtags: '#GarmentQC #Flatlock #QualityInspection #AQL25',
    hook: 'What does AQL 2.5 actually check?',
    audio: 'Use scissors, fabric movement and carton tape as the sound bed. VO: “Five gates. One traceable inspection record.”',
    reddit: 'Separate the sampling plan from the lab tests. AQL 2.5 sets the acceptance rule for a defined class of defects. Flatlock seam strength and colour transfer still need their own methods and tolerances. Attach the approved sample to the inspection plan.',
    thread: 'A practical garment QC plan\n1. Define defect classes.\n2. Set the sampling level.\n3. Record seam and colourfastness tests separately.',
    chapters: ['Five inspection gates', 'Incoming material and first piece', 'Flatlock and colourfastness', 'Final AQL sampling', 'Packing sign-off'],
  },
  {
    id: 'rowing-crew', short: { zh: '10 件快反赛艇队服', en: '10-piece rowing kit' },
    name: { zh: '10 件快反队服 · 赛艇与俱乐部定制打样', en: '10-piece quick-turn custom rowing team kit' },
    angle: { zh: '俱乐部小批定制打样', en: 'Small-batch club sampling' },
    buyer: { zh: '赛艇俱乐部经理 / 队服采购', en: 'Rowing club managers and team kit buyers' },
    category: { zh: '赛艇俱乐部连体队服', en: 'Custom rowing unisuits' },
    sku: 'APX-ROW-07', moq: '10', standard: '220 GSM · Four-way stretch · Flatlock',
    land: wpPaths.rashGuards, asset: 'prod-rowing-unisuit', board: 1,
    lead: 'Confirm the roster and artwork before a 5–7 business-day target for the first fit sample.',
    video: 'Custom Rowing Unisuits: Fit Checks for a 10-Piece Club Run',
    intro: 'Review panel construction, club colours and fit through the catch and finish. Use a final athlete roster to avoid gaps in size and name approvals.',
    insight: 'Check the fit while seated and moving through the stroke. A static standing measurement does not show how the leg opening or shoulder panels behave at the catch.',
    pin: 'Custom Rowing Unisuit | 10-Piece Club Kit Specs',
    pinBody: 'A teamwear brief for rowing clubs, including four-way stretch, flatlock placement and an athlete-size roster.',
    reels: 'One suit, two positions. Check the catch and finish before locking the club size roster.',
    hashtags: '#RowingKit #Teamwear #RowingClub #CustomSportswear',
    hook: 'Fit the suit at the catch.',
    audio: 'Open on the shoulder panel, cut to the flatlock, then show a seated fit reference. VO: “Approve range of motion before the size run.”',
    reddit: 'For a small rowing club kit, fit the sample through the catch and finish on the erg. Ask which panels stretch and specify exactly where the squad colours and names go. Leave room in the schedule for two sample sizes if the roster spans a wide range.',
    thread: 'Ordering team rowing kit?\n1. Fit at the catch and finish.\n2. Approve club colours on fabric.\n3. Check the final athlete roster.',
    chapters: ['Fit brief and roster', 'Four-way stretch panels', 'Flatlock and club colour placement', 'Erg fit check', 'Sample sign-off'],
  },
]

export const boards = ['UPF 50+ Fishing Apparel OEM', 'Private Label Outdoorwear Specs', 'AQL 2.5 Garment QC']
