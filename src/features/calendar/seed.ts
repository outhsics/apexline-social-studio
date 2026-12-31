import type { Channel, ScheduleEntry, ScheduleStatus } from '../../lib/domain'
import { channelInfo } from '../../lib/domain'
import { toDateKey } from '../../lib/dates'
import { buildUtm, wpPaths } from '../../lib/links'
import { campaigns } from '../composer/campaigns'
import { addDays, startOfWeek } from './model'

interface SeedPost {
  day: number
  time: string
  channel: Channel
  status: ScheduleStatus
  title: string
  body: string
  photo: string
}

/** 两周样例按本地周一锚定，六端内容各自面向不同买家和决策环节。 */
const posts: SeedPost[] = [
  { day: 0, time: '09:30', channel: 'youtube', status: 'published', title: 'From roll to rack: UPF fishing shirts', body: 'Walk through sublimation, stretch checks and seam finishing. Ask for the AATCC 183 report for the exact colorway and fabric lot you plan to order.', photo: 'hero-sublimation' },
  { day: 0, time: '14:00', channel: 'linkedin', status: 'published', title: 'What should be on a UPF test report?', body: 'For sourcing teams, a useful report calls out fabric weight, composition, colorway and test conditions. Start with those four fields before comparing supplier claims.', photo: 'prod-fishing-shirt' },
  { day: 1, time: '10:15', channel: 'pinterest', status: 'published', title: 'UPF fishing apparel fabric guide', body: 'Save this specification reference for your next sun-protective fishing apparel sourcing brief. Compare knit weight and coverage before selecting size runs.', photo: 'prod-sun-hoodie' },
  { day: 1, time: '16:30', channel: 'instagram', status: 'published', title: 'Close-up: stretch flatlock seams', body: 'Look at how the stitches sit against the fabric when it flexes. Flat seams are worth testing on a fitting sample. #GarmentFactory #OutdoorApparel', photo: 'craft-flatlock-seam' },
  { day: 2, time: '09:00', channel: 'tiktok', status: 'review', title: 'Listen to a sublimation pass', body: 'Three seconds at the press, then a close-up of the finished repeat. Show where the print lines meet before cutting. Sample specifications in bio.', photo: 'hero-sublimation' },
  { day: 2, time: '13:30', channel: 'community', status: 'review', title: 'How to compare fabric lots', body: 'Use a retained reference swatch and compare the new lot under consistent lighting. Ask the supplier to label both lots and keep the sample tied to your order.', photo: 'craft-qc-packing' },
  { day: 3, time: '10:00', channel: 'linkedin', status: 'scheduled', title: 'Mixed sizes, one first order', body: 'Planning a first assortment? Share an order matrix with style, color and size rows. In this APEXLINE Outdoor example, the pilot starts at 100 pieces when fabrics can be shared.', photo: 'prod-woven-vented' },
  { day: 3, time: '15:00', channel: 'pinterest', status: 'scheduled', title: 'Private-label assortment planning', body: 'A sourcing board for lightweight wovens and sun hoodies. Use the initial sampling round to decide which colors and fits to carry through production.', photo: 'prod-woven-vented' },
  { day: 4, time: '11:30', channel: 'instagram', status: 'draft', title: 'One sample rack, three categories', body: 'Build the first collection around one buyer and one use case. Here is how a sun hoodie, a woven shirt and a fishing top fit the same catalog. #ApparelSourcing', photo: 'hero-factory-sewing' },
  { day: 4, time: '17:00', channel: 'youtube', status: 'scheduled', title: 'The sample handoff checklist', body: 'Review the size chart, stitch map, label placement and packaging with the production team before confirming a first run.', photo: 'hero-factory-sewing' },
  { day: 5, time: '12:30', channel: 'tiktok', status: 'draft', title: 'Fit check in thirty seconds', body: 'Show sleeve reach, shoulder rotation and hem movement. Finish on one unedited fabric close-up so buyers can see drape.', photo: 'prod-rash-guard' },
  { day: 7, time: '09:30', channel: 'youtube', status: 'scheduled', title: 'AQL 2.5 garment inspection walk-through', body: 'Follow five checkpoints from measurement to packout. Confirm the inspection level and defect classes before booking the lot inspection.', photo: 'craft-qc-packing' },
  { day: 7, time: '15:00', channel: 'community', status: 'review', title: 'What AQL 2.5 tells a small label', body: 'AQL is a sampling decision for a lot. Specify the inspection level and agree which defects count as critical, major or minor before the units are packed.', photo: 'craft-qc-packing' },
  { day: 8, time: '10:45', channel: 'pinterest', status: 'scheduled', title: 'AQL 2.5 garment inspection checklist', body: 'Save five checks for the first production lot: shade, measurements, seams, trims and packout. Include tolerances on the approved tech pack.', photo: 'craft-trims-zipper' },
  { day: 8, time: '16:30', channel: 'instagram', status: 'review', title: 'How we check a zip pull and seam', body: 'Show the zipper moving freely and the flatlock stitches under the same light. Approve a reference sample before making inspection notes. #QualityControl', photo: 'craft-trims-zipper' },
  { day: 9, time: '12:00', channel: 'tiktok', status: 'draft', title: 'QC table: three close-up checks', body: 'First frame: a loose thread. Then show measurement tape and a folded garment. Pin a reminder to define each defect class before an order.', photo: 'craft-qc-packing' },
  { day: 10, time: '09:30', channel: 'linkedin', status: 'review', title: 'A 10-piece rowing kit pilot', body: 'Coordinating a club order? Keep the print file, athlete sizing and target regatta date together. APEXLINE Outdoor uses a 10-piece pilot in this example.', photo: 'prod-rowing-unisuit' },
  { day: 10, time: '14:00', channel: 'pinterest', status: 'draft', title: 'Custom rowing unisuit specification board', body: 'Compare panel stretch, seam placement and color blocking for club kits. Send team colors and a fitted sample to begin.', photo: 'prod-rowing-unisuit' },
  { day: 11, time: '11:00', channel: 'instagram', status: 'scheduled', title: 'On-water range of motion', body: 'Review the shoulder and torso fit during a full stroke before confirming the size run. #RowingKit #TeamApparel', photo: 'cat-rowing' },
  { day: 11, time: '15:30', channel: 'community', status: 'draft', title: 'Avoiding sizing issues in club kits', body: 'Circulate a size set and collect measurements with a consistent worksheet. Keep the signed sample with the order notes so replacements can be checked against it.', photo: 'prod-rowing-unisuit' },
]

export function makeScheduleSeed(now = new Date()): ScheduleEntry[] {
  const monday = startOfWeek(now)
  return posts.map(({ day, time, channel, status, title, body, photo }, index) => {
    const campaign = campaigns[day <= 2 ? 0 : day <= 5 ? 1 : day <= 9 ? 2 : 3]
    const path = photo === 'prod-sun-hoodie' ? wpPaths.sunHoodies
      : photo === 'prod-rash-guard' ? wpPaths.rashGuards : campaign.land
    return {
      id: 'seed-' + (index + 1),
      campaignId: campaign.id,
      date: toDateKey(addDays(monday, day)),
      time,
      channel,
      status,
      title,
      body,
      image: '/images/' + photo + '.jpg',
      url: buildUtm({ path, source: channelInfo[channel].source, campaign: campaign.id.replaceAll('-', '_'), content: 'factory_walkthrough' }),
    }
  })
}
