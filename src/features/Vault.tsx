import { ArrowUpRight, Image as ImageIcon, Maximize2, Search, X } from 'lucide-react'
import { useState } from 'react'
import { ChannelIcon, Dialog, Field } from '../components/UI'
import { assets, categoryLabels, imagePath, ratios } from '../lib/assets'
import type { Asset, AssetCategory, Ratio } from '../lib/assets'
import { channelInfo, t } from '../lib/domain'
import type { Language } from '../lib/domain'
import './vault.css'

/** 搜索本地照片并把选中的原始素材交回当前活动。 */
export default function Vault({ lang, activeAsset, onUse }: { lang: Language; activeAsset: string; onUse: (asset: Asset) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<AssetCategory | 'all'>('all')
  const [ratio, setRatio] = useState<Ratio | 'all'>('all')
  const [selected, setSelected] = useState<Asset>()
  const term = query.trim().toLowerCase()
  const matches = assets.filter((asset) =>
    (category === 'all' || asset.category === category) &&
    (ratio === 'all' || asset.formats.includes(ratio)) &&
    (!term || [asset.name.zh, asset.name.en, asset.id, asset.hook, categoryLabels[asset.category][lang]].some((value) => value.toLowerCase().includes(term))),
  )

  return <div className="vault-page">
    <div className="vault-heading">
      <div><h1>{t(lang, '工厂实拍素材库', 'Factory photo vault')}</h1><p>{t(lang, '浏览车间、工艺、成衣与户外场景。将原图带回当前战役。', 'Browse factory, construction, product and field photography. Bring a photo into the active campaign.')}</p></div>
      <span className="vault-total"><ImageIcon size={17} />{t(lang, '19 张原图', '19 originals')}</span>
    </div>
    <div className="panel vault-filter">
      <div className="vault-filter-top">
        <label className="vault-search"><Search size={17} /><input className="input" type="search" value={query}
          onChange={(event) => setQuery(event.target.value)} placeholder={t(lang, '搜索素材、文件名或工艺', 'Search photos, files or techniques')}
          aria-label={t(lang, '搜索素材', 'Search photos')} />
          {query && <button type="button" className="button button-icon button-quiet" aria-label={t(lang, '清空搜索', 'Clear search')} onClick={() => setQuery('')}><X size={15} /></button>}
        </label>
        <Field label={t(lang, '适配画幅', 'Aspect fit')} className="vault-ratio">
          <select className="input" value={ratio} onChange={(event) => setRatio(event.target.value as Ratio | 'all')}>
            <option value="all">{t(lang, '全部画幅', 'All formats')}</option>{ratios.map((format) => <option key={format}>{format}</option>)}
          </select>
        </Field>
      </div>
      <div className="vault-filter-bottom">
        <div className="vault-categories" role="group" aria-label={t(lang, '素材分类', 'Photo category')}>
          <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>{t(lang, '全部素材', 'All photos')}</button>
          {(Object.entries(categoryLabels) as [AssetCategory, typeof categoryLabels[AssetCategory]][]).map(([key, label]) =>
            <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)}>{label[lang]}</button>)}
        </div>
        <span className="vault-results" role="status">{t(lang, '显示 ' + matches.length + ' / ' + assets.length + ' 张', matches.length + ' of ' + assets.length + ' photos')}</span>
      </div>
    </div>
    {matches.length ? <div className="vault-grid">
      {matches.map((asset, index) => <article className="panel vault-card" key={asset.id}>
        <button type="button" className={'vault-photo vault-photo-' + asset.category} onClick={() => setSelected(asset)}
          aria-label={t(lang, '放大查看 ', 'Enlarge ') + asset.name[lang]}>
          <img src={imagePath(asset)} alt={asset.name[lang]} width={asset.width} height={asset.height} loading={index > 7 ? 'lazy' : 'eager'} />
          {asset.id === activeAsset && <span className="vault-active-photo">{t(lang, '当前战役主图', 'Active campaign photo')}</span>}
          <span className="vault-zoom" aria-hidden="true"><Maximize2 size={15} /></span>
        </button>
        <div className="vault-card-content">
          <span className="vault-category">{categoryLabels[asset.category][lang]}</span>
          <h2>{asset.name[lang]}</h2>
          <div className="asset-metadata" title={asset.id + '.jpg'}><span>{asset.width} × {asset.height}</span><span>{asset.id}.jpg</span></div>
          <div className="asset-channels" aria-label={t(lang, '适用频道', 'Suggested channels')}>
            {asset.channels.map((channel) => <span key={channel}><ChannelIcon channel={channel} size={13} />{channelInfo[channel].short}</span>)}
          </div>
        </div>
        <button type="button" className="vault-apply" onClick={() => onUse(asset)}>{t(lang, '带入分发台', 'Use in composer')}<ArrowUpRight size={16} /></button>
      </article>)}
    </div> : <div className="panel empty-view"><Search size={23} /><h2>{t(lang, '没有匹配的素材', 'No matching photos')}</h2>
      <button type="button" className="button button-secondary" onClick={() => { setQuery(''); setRatio('all'); setCategory('all') }}>{t(lang, '清除筛选', 'Clear filters')}</button></div>}
    {selected && <Dialog title={selected.name[lang]} description={selected.id + '.jpg  ·  ' + selected.width + ' × ' + selected.height}
      className="vault-dialog" lang={lang} onClose={() => setSelected(undefined)}>
      <div className="vault-dialog-body">
        <img src={imagePath(selected)} alt={selected.name[lang]} width={selected.width} height={selected.height} />
        <div className="vault-hook"><div><strong>{t(lang, '建议文案钩子', 'Suggested copy hook')}</strong><p lang="en">{selected.hook}</p></div>
          <button type="button" className="button button-primary" onClick={() => onUse(selected)}>{t(lang, '带入分发台', 'Use in composer')}<ArrowUpRight size={16} /></button></div>
      </div>
    </Dialog>}
  </div>
}
