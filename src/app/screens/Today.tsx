// 투데이: 오늘의 앱 · 라이브 발표 · 곧 나와요 · 크루 픽 · 새로 나온 · 인기 차트 · 새 버전
import { type CSSProperties } from 'react'
import { Radio, ChevronRight } from 'lucide-react'
import { GlassCard } from '@/components/liquid-glass'
import { useStore } from '@/lib/store'
import { ago, catL, day, liveOn, pick, rank, roadPub, type Work } from '@/lib/core'
import { AppIcon, AppRow, Empty, GetPill, Gly, SectionHead, StudioLogo } from '../ui'
import { RoadCard } from '../Road'
import { useNav } from '../nav'
import Head from './Head'

const dateL = () => { const d = new Date(); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + '일월화수목금토'[d.getDay()] + '요일' }

export default function Today() {
  const works = useStore(s => s.works), studios = useStore(s => s.studios)
  const nav = useNav()
  if (!works.length) return <><Head eyebrow={dateL()} title="투데이" /><Empty t="아직 올라온 앱이 없어요" sub="THRE3RIC SPACE에서 첫 작품을 올리면 여기에 나와요." /></>
  const R = rank(works)
  const hero = pick(R.slice(0, 6), 1, day())[0]
  const picks = works.filter(w => w.pick)
  const fresh = [...works].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8)
  const ups = works.filter(w => (w.ver || 1) > 1 && (w.notes || []).length).sort((a, b) => ((b.notes![0] || {}).at || 0) - ((a.notes![0] || {}).at || 0)).slice(0, 4)
  const live = studios.filter(liveOn)
  const road = studios.flatMap(S => roadPub(S).filter(x => x.st !== 'done').map(x => ({ S, x }))).sort((a, b) => (a.x.due || '9999') < (b.x.due || '9999') ? -1 : 1).slice(0, 10)
  return (
    <>
      <Head eyebrow={dateL()} title="투데이" />
      {hero && <Hero w={hero} />}
      {live.map(S => (
        <div key={S.id} className="mt-5 px-5">
          <button type="button" onClick={() => nav.present(S)} className="press flex w-full items-center gap-3 rounded-[22px] bg-[#0B3A7A] p-3.5 text-left ring-1 ring-ice/15">
            <span className="live-dot grid size-11 place-items-center rounded-[14px] bg-ice text-deep"><Radio size={20} /></span>
            <span className="min-w-0 flex-1"><b className="block text-[15px] font-extrabold text-white">{S.name} · 지금 라이브 발표 중</b><span className="text-[13px] text-mist">발표자가 넘기는 장이 같이 넘어가요 · 같이 보기</span></span>
            <ChevronRight size={18} className="text-mist" />
          </button>
        </div>
      ))}
      {road.length > 0 && (
        <section className="mt-9">
          <SectionHead t="곧 나와요" sub="스튜디오들이 공개한 개발 로드맵" />
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1">{road.map(({ S, x }, i) => <RoadCard key={S.id + x.id} S={S} x={x} i={i} showStudio compact />)}</div>
        </section>
      )}
      {picks.length > 0 && (
        <section className="mt-9">
          <SectionHead t="크루가 고른 앱" sub="운영진이 이번 주에 골랐어요" onMore={() => nav.list('크루가 고른 앱', picks)} />
          {picks.slice(0, 3).map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}
        </section>
      )}
      <section className="mt-9">
        <SectionHead t="새로 나온" onMore={() => nav.list('새로 나온', fresh)} />
        <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1">
          {fresh.map((w, i) => <Tile key={w.id} w={w} i={i} />)}
        </div>
      </section>
      <section className="mt-9">
        <SectionHead t="이번 주 인기 차트" onMore={() => nav.list('인기 차트', R, true)} />
        {R.slice(0, 5).map((w, i) => <AppRow key={w.id} w={w} i={i} rank={i + 1} onOpen={nav.openApp} onRun={nav.run} />)}
      </section>
      {ups.length > 0 && (
        <section className="mt-9">
          <SectionHead t="새 버전이 나왔어요" />
          <div className="flex flex-col gap-2 px-5">
            {ups.map((w, i) => (
              <button key={w.id} type="button" onClick={() => nav.openApp(w)} className="rise press flex items-center gap-3 rounded-[20px] bg-deep/70 p-3 text-left ring-1 ring-ice/[0.07]" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
                <AppIcon w={w} size={46} />
                <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-bold text-white">{w.title} <em className="ml-1 rounded-md bg-ice/15 px-1.5 py-0.5 text-[11px] font-black not-italic text-ice">v{w.ver}</em></b><span className="block truncate text-[13px] text-mist">{w.notes![0].t}</span></span>
                <span className="shrink-0 text-[12px] text-mist/70">{ago(w.notes![0].at)}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <Credit />
    </>
  )
}

/** 오늘의 앱: 평평한 색면 위에 유리 카드가 얹혀 아래 면을 굴절시켜요 */
function Hero({ w }: { w: Work }) {
  const nav = useNav()
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  return (
    <div className="rise px-5" style={{ '--d': '60ms' } as CSSProperties}>
      <div role="button" tabIndex={0} onClick={() => nav.openApp(w)} onKeyDown={e => e.key === 'Enter' && nav.openApp(w)} className="press-soft relative h-[452px] cursor-pointer overflow-hidden rounded-[30px]" style={{ background: C[1] }}>
        <span aria-hidden className="absolute -right-24 -top-28 size-[360px] rounded-full" style={{ background: C[0] }} />
        <span aria-hidden className="absolute -left-16 top-[208px] h-[96px] w-[300px] rounded-full bg-[#021024]/45" />
        <span aria-hidden className="absolute right-[-40px] top-[250px] h-[70px] w-[230px] rounded-full bg-[#C1E8FF]/85" />
        <span aria-hidden className="absolute left-[-30px] top-[300px] h-[64px] w-[210px] rounded-full bg-[#5483B3]" />
        <span aria-hidden className="hero-gly absolute right-7 top-20 text-[132px] text-white drop-shadow-[0_18px_30px_rgba(2,16,36,.35)]"><Gly e={w.cover && w.cover.e} /></span>
        <div className="absolute left-6 top-6 max-w-[62%] text-left">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.12em] text-white/75">오늘의 {w.cat === 'game' ? '게임' : '앱'}</p>
          <h3 className="mt-1.5 text-[30px] font-black leading-[1.12] tracking-[-0.03em] text-white">{w.title}</h3>
          <p className="mt-2 line-clamp-2 text-[14px] font-medium leading-snug text-white/80">{(w.desc || '').split('\n')[0]}</p>
        </div>
        <GlassCard tint={0.42} blur={5} className="!absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[24px] p-3">
          <AppIcon w={w} size={50} />
          <span className="min-w-0 flex-1 text-left"><b className="block truncate text-[16px] font-extrabold">{w.title}</b><span className="block truncate text-[12.5px] opacity-75">{S ? S.name : ''} · {catL(w.cat)}</span></span>
          <GetPill w={w} onRun={nav.run} className="!bg-white !text-deep" />
        </GlassCard>
      </div>
    </div>
  )
}

function Tile({ w, i }: { w: Work; i: number }) {
  const nav = useNav()
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  return (
    <button type="button" onClick={() => nav.openApp(w)} className="rise press w-[150px] shrink-0 snap-start text-left" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
      <span className="relative block h-[150px] overflow-hidden rounded-[26px]" style={{ background: C[1] }}>
        <span className="absolute -left-8 -top-10 size-40 rounded-full" style={{ background: C[0] }} />
        <span className="absolute inset-0 grid place-items-center text-[60px] text-white"><Gly e={w.cover && w.cover.e} /></span>
      </span>
      <b className="mt-2 block truncate text-[15px] font-bold text-white">{w.title}</b>
      <span className="block truncate text-[12.5px] text-mist">{catL(w.cat)} · {ago(w.createdAt)}</span>
    </button>
  )
}

export function Credit() {
  return (
    <div className="mt-14 flex flex-col items-center gap-2 pb-2 text-center">
      <StudioLogo size={34} S={{ id: 'x', name: 'THRE3RIC STUDIO', emoji: '⚡', col: ['#7DA0CA', '#052659'] }} />
      <p className="text-[12px] font-semibold tracking-[0.18em] text-mist/70">MADE BY THRE3RIC STUDIO</p>
      <p className="text-[11px] text-mist/45">유리 부품: Liquid Glass UI (MIT) · THRE3RIC STORE 1.0</p>
    </div>
  )
}
