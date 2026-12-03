// 앱 · 게임 탭: 분류 버튼(색 아이콘 칩, 가로로 밀어 보기) · 정렬(GlassSelect) · 대표 작품 · 인기 순위 · 전체
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { LayoutGrid, Flame, Sparkles, BadgeCheck, Gift, Wrench, Palette, Globe, FlaskConical, Crosshair, Flag, Puzzle, Swords, Music, Spade, CircleHelp, Users, Gamepad2, Zap, Brush, Hash } from 'lucide-react'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { useStore } from '@/lib/store'
import { avg, catL, isGame, nStars, rank, type Work } from '@/lib/core'
import { AppIcon, AppRow, Empty, GetPill, Gly, SectionHead, SELECT_AZURE, BlueBack } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

type Chip = { value: string; label: string; icon: ReactNode }
const ic = (I: typeof Flame, c: string) => <I size={18} strokeWidth={2.3} style={{ color: c }} className="shrink-0" />
const APP_CATS: Chip[] = [
  { value: 'all', label: '전체', icon: ic(LayoutGrid, '#C1E8FF') }, { value: 'tool', label: '도구', icon: ic(Wrench, '#5AA9FF') },
  { value: 'art', label: '아트', icon: ic(Palette, '#FF8FC0') }, { value: 'web', label: '웹사이트', icon: ic(Globe, '#4FD6C8') }, { value: 'lab', label: '실험', icon: ic(FlaskConical, '#8BE36B') },
]
const GAME_CATS: Chip[] = [
  { value: 'all', label: '전체', icon: ic(Gamepad2, '#C1E8FF') }, { value: 'hot', label: '인기', icon: ic(Flame, '#FF8A4C') },
  { value: 'new', label: '새로 나온', icon: ic(Sparkles, '#FFD36B') }, { value: 'pick', label: '크루 픽', icon: ic(BadgeCheck, '#6FB6FF') }, { value: 'free', label: '무료', icon: ic(Gift, '#8BE36B') },
]
// 태그로 늘어나는 장르 칩: 아는 장르는 색 아이콘, 모르는 건 #
const GENRE: Record<string, [typeof Flame, string]> = {
  레이싱: [Flag, '#E8EEF6'], 에임: [Crosshair, '#FF6B6B'], 퍼즐: [Puzzle, '#B58CFF'], 액션: [Swords, '#FF9B5A'], 음악: [Music, '#7EE08A'], 카드: [Spade, '#9AA8BC'],
  퀴즈: [CircleHelp, '#FFB547'], 멀티: [Users, '#6FC3FF'], 파티: [Users, '#6FC3FF'], 내전: [Swords, '#FF7A7A'], 아케이드: [Zap, '#FFE066'], 아트: [Brush, '#FF8FC0'], 연습: [Crosshair, '#FF6B6B'],
}
const tagChips = (L: Work[], skip: string[]): Chip[] => {
  const n: Record<string, number> = {}
  L.forEach(w => (w.tags || []).forEach(t => { if (!skip.includes(t)) n[t] = (n[t] || 0) + 1 }))
  return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 8).map(t => ({ value: '#' + t, label: t, icon: GENRE[t] ? ic(GENRE[t][0], GENRE[t][1]) : ic(Hash, '#7DA0CA') }))
}

function Chips({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Chip[] }) {
  // 고른 칩 뒤로 밝은 "알"이 미끄러져 가요: 가는 동안 두 칩 사이로 늘어났다가 도착하면 줄어들어요 (탭 바 렌즈와 같은 느낌)
  const row = useRef<HTMLDivElement>(null), pill = useRef<HTMLSpanElement>(null), last = useRef<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const r = row.current, p = pill.current; if (!r || !p) return
    const el = r.querySelector<HTMLElement>('[aria-selected=true]'); if (!el) return
    const to = { x: el.offsetLeft, w: el.offsetWidth }, from = last.current
    p.style.width = to.w + 'px'; p.style.transform = `translate3d(${to.x}px,0,0)`
    if (from && (from.x !== to.x) && p.animate) {
      const L = Math.min(from.x, to.x), R = Math.max(from.x + from.w, to.x + to.w)
      p.animate([
        { transform: `translate3d(${from.x}px,0,0)`, width: from.w + 'px' },
        { transform: `translate3d(${L + (R - L) * 0.08}px,0,0) scaleY(.9)`, width: (R - L) * 0.84 + 'px', offset: 0.42 },
        { transform: `translate3d(${to.x}px,0,0)`, width: to.w + 'px' },
      ], { duration: 460, easing: 'cubic-bezier(.3,1.15,.4,1)' })
      const sl = r.scrollLeft, vw = r.clientWidth
      if (to.x < sl + 20 || to.x + to.w > sl + vw - 20) r.scrollTo({ left: to.x - vw / 2 + to.w / 2, behavior: 'smooth' })
    }
    last.current = to
  }, [value, options.length])
  return (
    <div ref={row} role="tablist" aria-label={label} className="no-bar relative -mt-1 flex gap-2 overflow-x-auto overscroll-x-contain px-5 pb-2 pt-1">
      <span ref={pill} aria-hidden className="chip-pill pointer-events-none absolute left-0 top-1 h-11 rounded-btn bg-ice" />
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="tab" aria-selected={on} onClick={() => { if (!on) { onChange(o.value); navigator.vibrate?.(5) } }}
            className={'chip rise relative z-[1] flex h-11 shrink-0 items-center gap-2 rounded-btn pl-3 pr-4 text-[14.5px] font-bold ring-1 ' + (on ? 'on text-deep ring-transparent' : 'bg-navy/80 text-white/90 ring-ice/[0.09]')}
            style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
            <span className="chip-ic grid size-[26px] place-items-center rounded-ctl" style={{ background: on ? 'rgba(5,38,89,.92)' : 'rgba(2,16,36,.55)' }}>{o.icon}</span>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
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
  const fixed = kind === 'game' ? GAME_CATS : APP_CATS
  const chips = [...fixed, ...tagChips(base, fixed.map(x => x.label))]
  let L = base
  if (cat.startsWith('#')) L = base.filter(w => (w.tags || []).includes(cat.slice(1)))
  else if (kind === 'app' && cat !== 'all') L = base.filter(w => w.cat === cat)
  if (kind === 'game') { if (cat === 'pick') L = base.filter(w => w.pick); if (cat === 'free') L = base.filter(w => !w.price); if (cat === 'new') L = [...base].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) }
  const R = rank(L)
  const feat = R[0]
  const all = sortBy(L, cat === 'new' ? 'new' : so)
  const name = kind === 'game' ? '게임' : '앱'
  return (
    <>
      <Head title={name} />
      <Chips label={name + ' 분류'} value={cat} onChange={setCat} options={chips} />
      <div key={cat} className="cat-in">
      {!L.length ? <Empty t={'이 분류에는 아직 ' + name + '이 없어요'} sub="THRE3RIC SPACE에서 올리면 바로 나와요." /> : (
        <>
          {feat && <Feature w={feat} label={cat === 'all' ? '지금 가장 많이 여는 ' + name : (cat.startsWith('#') ? cat.slice(1) : chips.find(c => c.value === cat)?.label || catL(feat.cat)) + ' 1위'} />}
          {R.length > 3 && (
            <section className="mt-9">
              <SectionHead t={name + ' 인기 순위'} onMore={() => nav.list(name + ' 인기 순위', R, true)} />
              {R.slice(0, 5).map((w, i) => <AppRow key={w.id} w={w} i={i} rank={i + 1} onOpen={nav.openApp} onRun={nav.run} />)}
            </section>
          )}
          <section className="mt-9">
            <div className="mb-2 flex items-center justify-between gap-3 px-5">
              <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-white">모든 {name} <small className="ml-1 text-[14px] font-bold text-mist">{all.length}</small></h2>
              <BlueBack><GlassSelect label="" value={so} onValueChange={v => { setSo(v); try { localStorage.setItem('t3-sort', v || 'rec') } catch { } }} options={SORTS} className={SELECT_AZURE + ' !w-[9.5rem]'} /></BlueBack>
            </div>
            {all.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}
          </section>
        </>
      )}
      </div>
    </>
  )
}

function Feature({ w, label }: { w: Work; label: string }) {
  const nav = useNav()
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  return (
    <div className="rise mt-5 px-5" style={{ '--d': '40ms' } as CSSProperties}>
      <p className="mb-2 text-[12.5px] font-extrabold uppercase tracking-[0.1em] text-mist">{label}</p>
      <div role="button" tabIndex={0} onClick={() => nav.openApp(w)} className="press-soft relative h-[230px] cursor-pointer overflow-hidden rounded-hero" style={{ background: C[1] }}>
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
