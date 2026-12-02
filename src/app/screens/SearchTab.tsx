// 검색: GlassSearch (앱 · 게임 · 스튜디오 · 태그를 한 칸에서) · 최근 · 둘러보기
import { useState, type CSSProperties } from 'react'
import { Gamepad2, Hash, History, LayoutGrid, Building2, X } from 'lucide-react'
import { GlassSearch } from '@/components/liquid-glass/glass-search'
import { useStore } from '@/lib/store'
import { catL, isGame, pick, rank, type Work } from '@/lib/core'
import { AppIcon, AppRow, SectionHead, StudioLogo } from '../ui'
import { useNav } from '../nav'
import Head from './Head'

type Recent = { l: string; v: string; layer: string }
const getRq = (): Recent[] => { try { return JSON.parse(localStorage.getItem('t3-rq') || '[]') } catch { return [] } }
const BROWSE: [string, string, string, string][] = [['apps', '앱 인기 순위', '#5483B3', '#052659'], ['games', '게임 인기 순위', '#7DA0CA', '#052659'], ['new', '새로 나온', '#C1E8FF', '#5483B3'], ['pick', '크루 픽', '#5483B3', '#021024'], ['tool', '도구', '#7DA0CA', '#021024'], ['art', '아트', '#C1E8FF', '#052659'], ['web', '웹사이트', '#5483B3', '#052659'], ['lab', '실험', '#7DA0CA', '#052659']]

export default function SearchTab() {
  const works = useStore(s => s.works), studios = useStore(s => s.studios)
  const nav = useNav()
  const [rq, setRq] = useState<Recent[]>(getRq)
  const remember = (r: Recent) => { const L = [r, ...getRq().filter(x => !(x.v === r.v && x.layer === r.layer))].slice(0, 8); try { localStorage.setItem('t3-rq', JSON.stringify(L)) } catch { } setRq(L) }
  const tags = Object.entries(works.flatMap(w => w.tags || []).reduce((m: Record<string, number>, t) => ((m[t] = (m[t] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).map(x => x[0])
  const item = (w: Work) => ({ value: w.id, label: w.title, description: ((studios.find(s => s.id === w.studio) || {}).name || '') + ' · ' + catL(w.cat), icon: <AppIcon w={w} size={28} />, keywords: [...(w.tags || []), w.desc || ''] })
  const byTag = (t: string) => works.filter(w => (w.tags || []).includes(t))
  const open = (layer: string, v: string, l?: string) => {
    if (layer === 'apps' || layer === 'games') { const w = works.find(x => x.id === v); if (w) { remember({ l: w.title, v, layer }); nav.openApp(w) } }
    else if (layer === 'studios') { const S = studios.find(x => x.id === v); if (S) { remember({ l: S.name, v, layer }); nav.openDev(S) } }
    else if (layer === 'tags') { remember({ l: '#' + v, v, layer }); nav.list('#' + v, byTag(v)) }
    else if (l) nav.list(l, [])
  }
  const browse = (k: string, l: string) => {
    const R = rank(works)
    if (k === 'apps') nav.list(l, R.filter(w => !isGame(w)), true)
    else if (k === 'games') nav.list(l, R.filter(isGame), true)
    else if (k === 'new') nav.list(l, [...works].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))
    else if (k === 'pick') nav.list(l, works.filter(w => w.pick))
    else nav.list(l, R.filter(w => w.cat === k))
  }
  return (
    <>
      <Head title="검색" />
      <div className="relative z-10 px-5">
        {/* 유리가 굴절할 평평한 띠 */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-3 h-[74px] overflow-hidden">
          <span className="absolute left-[-10%] top-1 h-7 w-[70%] rounded-full bg-[#052659]" /><span className="absolute right-[-12%] top-9 h-7 w-[64%] rounded-full bg-[#5483B3]/70" />
        </div>
        <GlassSearch label="앱, 게임, 스튜디오, 태그 검색" placeholder="앱, 게임, 스튜디오, 태그" className="!w-full" empty="찾는 작품이 없어요"
          onAction={(it: any, layer: any) => open(layer.value, it.value)}
          layers={[
            { value: 'apps', label: '앱', icon: <LayoutGrid />, items: works.filter(w => !isGame(w)).map(item) },
            { value: 'games', label: '게임', icon: <Gamepad2 />, items: works.filter(isGame).map(item) },
            { value: 'studios', label: '스튜디오', icon: <Building2 />, items: studios.map(S => ({ value: S.id, label: S.name, description: '작품 ' + works.filter(w => w.studio === S.id).length + '개', icon: <StudioLogo S={S} size={28} /> })) },
            { value: 'tags', label: '태그', icon: <Hash />, items: tags.map(t => ({ value: t, label: '#' + t, description: byTag(t).length + '개 작품' })) },
          ]} />
      </div>
      {rq.length > 0 && (
        <section className="mt-8">
          <div className="mb-3 flex items-end justify-between px-5"><h2 className="text-[20px] font-extrabold text-white">최근 검색</h2><button type="button" onClick={() => { localStorage.removeItem('t3-rq'); setRq([]) }} className="press text-[14px] font-semibold text-ice">지우기</button></div>
          <div className="flex flex-wrap gap-2 px-5">
            {rq.map(r => (
              <span key={r.layer + r.v} className="rise inline-flex h-9 items-center gap-1.5 rounded-[12px] bg-deep pl-3 pr-1.5 text-[14px] font-semibold text-white ring-1 ring-ice/10">
                <button type="button" onClick={() => open(r.layer, r.v)} className="press flex items-center gap-1.5"><History size={14} className="text-mist" />{r.l}</button>
                <button type="button" aria-label="지우기" onClick={() => { const L = getRq().filter(x => !(x.v === r.v && x.layer === r.layer)); localStorage.setItem('t3-rq', JSON.stringify(L)); setRq(L) }} className="press grid size-6 place-items-center rounded-[8px] text-mist"><X size={13} /></button>
              </span>
            ))}
          </div>
        </section>
      )}
      {tags.length > 0 && (
        <section className="mt-8">
          <SectionHead t="많이 쓰는 태그" />
          <div className="flex flex-wrap gap-2 px-5">{tags.slice(0, 12).map((t, i) => <button key={t} type="button" onClick={() => open('tags', t)} className="rise press h-9 rounded-[12px] bg-deep px-3 text-[14px] font-semibold text-ice ring-1 ring-ice/10" style={{ '--d': i * 25 + 'ms' } as CSSProperties}>#{t}</button>)}</div>
        </section>
      )}
      <section className="mt-8">
        <SectionHead t="둘러보기" />
        <div className="grid grid-cols-2 gap-3 px-5">
          {BROWSE.map(([k, l, a, b], i) => (
            <button key={k} type="button" onClick={() => browse(k, l)} className="rise press relative h-[92px] overflow-hidden rounded-[22px] p-3.5 text-left" style={{ background: b, '--d': i * 30 + 'ms' } as CSSProperties}>
              <span aria-hidden className="absolute -right-8 -top-10 size-28 rounded-full" style={{ background: a, opacity: 0.9 }} />
              <b className="relative text-[16px] font-extrabold text-white drop-shadow">{l}</b>
            </button>
          ))}
        </div>
      </section>
      <section className="mt-9">
        <SectionHead t="이런 건 어때요" />
        {pick(rank(works).slice(0, 10), 3).map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}
      </section>
    </>
  )
}
