// 앱 · 게임 탭: 분류(GlassTabs) · 정렬(GlassSelect) · 대표 작품 · 인기 순위 · 전체
import { useState, type CSSProperties } from 'react'
import { GlassTabs } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { useStore } from '@/lib/store'
import { avg, catL, isGame, nStars, rank, type Work } from '@/lib/core'
import { AppIcon, AppRow, Empty, GetPill, Gly, SectionHead } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

const APP_CATS = [{ value: 'all', label: '전체' }, { value: 'tool', label: '도구' }, { value: 'art', label: '아트' }, { value: 'web', label: '웹' }, { value: 'lab', label: '실험' }]
const GAME_CATS = [{ value: 'all', label: '전체' }, { value: 'hot', label: '인기' }, { value: 'new', label: '새로 나온' }, { value: 'pick', label: '크루 픽' }, { value: 'free', label: '무료' }]
export const SORTS = [{ value: 'rec', label: '추천순' }, { value: 'hot', label: '많이 연 순' }, { value: 'new', label: '최신순' }, { value: 'star', label: '평점순' }, { value: 'name', label: '이름순' }]
export function sortBy(L: Work[], k: string | null) {
  const A = [...L]
  if (k === 'hot') return A.sort((a, b) => (+(b.plays || 0)) - (+(a.plays || 0)))
  if (k === 'new') return A.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  if (k === 'star') return A.sort((a, b) => avg(b) - avg(a) || nStars(b) - nStars(a))
  if (k === 'name') return A.sort((a, b) => String(a.title).localeCompare(String(b.title), 'ko'))
  return rank(A)
}

export default function Browse({ kind }: { kind: 'app' | 'game' }) {
  const works = useStore(s => s.works)
  const nav = useNav()
  const [cat, setCat] = useState('all')
  const [so, setSo] = useState<string | null>(() => localStorage.getItem('t3-sort') || 'rec')
  const base = works.filter(w => (kind === 'game' ? isGame(w) : !isGame(w)))
  let L = base
  if (kind === 'app' && cat !== 'all') L = base.filter(w => w.cat === cat)
  if (kind === 'game') { if (cat === 'pick') L = base.filter(w => w.pick); if (cat === 'free') L = base.filter(w => !w.price); if (cat === 'new') L = [...base].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) }
  const R = rank(L)
  const feat = R[0]
  const all = sortBy(L, cat === 'new' ? 'new' : so)
  const name = kind === 'game' ? '게임' : '앱'
  return (
    <>
      <Head title={name} />
      <div className="no-bar -mt-1 overflow-x-auto px-5 pb-1">
        <GlassTabs aria-label={name + ' 분류'} size="lg" value={cat} onValueChange={setCat} options={kind === 'game' ? GAME_CATS : APP_CATS} highlightClassName="bg-[#2B5C9A]" className="!bg-deep/80" />
      </div>
      {!L.length ? <Empty t={'이 분류에는 아직 ' + name + '이 없어요'} sub="THRE3RIC SPACE에서 올리면 바로 나와요." /> : (
        <>
          {feat && <Feature w={feat} label={cat === 'all' ? '지금 가장 많이 여는 ' + name : catL(feat.cat) + ' 1위'} />}
          {R.length > 3 && (
            <section className="mt-9">
              <SectionHead t={name + ' 인기 순위'} onMore={() => nav.list(name + ' 인기 순위', R, true)} />
              {R.slice(0, 5).map((w, i) => <AppRow key={w.id} w={w} i={i} rank={i + 1} onOpen={nav.openApp} onRun={nav.run} />)}
            </section>
          )}
          <section className="mt-9">
            <div className="mb-2 flex items-center justify-between gap-3 px-5">
              <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-white">모든 {name} <small className="ml-1 text-[14px] font-bold text-mist">{all.length}</small></h2>
              <GlassSelect label="" value={so} onValueChange={v => { setSo(v); try { localStorage.setItem('t3-sort', v || 'rec') } catch { } }} options={SORTS} className="!w-[9.5rem]" />
            </div>
            {all.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}
          </section>
        </>
      )}
    </>
  )
}

function Feature({ w, label }: { w: Work; label: string }) {
  const nav = useNav()
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  return (
    <div className="rise mt-5 px-5" style={{ '--d': '40ms' } as CSSProperties}>
      <p className="mb-2 text-[12.5px] font-extrabold uppercase tracking-[0.1em] text-mist">{label}</p>
      <div role="button" tabIndex={0} onClick={() => nav.openApp(w)} className="press-soft relative h-[230px] cursor-pointer overflow-hidden rounded-[28px]" style={{ background: C[1] }}>
        <span aria-hidden className="absolute -left-20 -top-24 size-[300px] rounded-full" style={{ background: C[0] }} />
        <span aria-hidden className="absolute right-[-50px] bottom-[-40px] h-[120px] w-[260px] rounded-full bg-[#021024]/40" />
        <span aria-hidden className="absolute right-8 top-7 text-[96px] text-white"><Gly e={w.cover && w.cover.e} /></span>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-[#021024]/55 p-4 backdrop-blur-xl">
          <AppIcon w={w} size={48} />
          <span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-extrabold text-white">{w.title}</b><span className="block truncate text-[13px] text-mist">{(w.desc || '').split('\n')[0]}</span></span>
          <GetPill w={w} onRun={nav.run} />
        </div>
      </div>
    </div>
  )
}
