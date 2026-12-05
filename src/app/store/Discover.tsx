// 발견: 오늘의 앱 · 오늘의 스튜디오(알고리즘) · 곧 나와요 · 스튜디오 소식 · 크루 픽 · 새로 나온 · 인기 차트 · 더 많은 스튜디오 · 새 버전
import { type CSSProperties } from 'react'
import { act, useStore } from '@/lib/store'
import { ago, catL, day, pick, rank, roadPub, studioScore, type Studio, type Work } from '@/lib/core'
import { E3Mark } from '@/brand/Wordmark'
import { AppIcon, AppRow, Empty, GetPill, Gly, SectionHead, StudioLogo, cx, vib } from '../kit'
import { Ic } from '../icons'
import { RoadCard } from '../shared/Road'
import { NewsCard, newsOf } from '../shared/News'
import { useNav } from '../nav'
import Head from '../shared/Head'

const today = () => { const d = new Date(); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + '일월화수목금토'[d.getDay()] + '요일' }

export default function Discover() {
  const works = useStore(s => s.works), studios = useStore(s => s.studios), cms = useStore(s => s.cms), uid = useStore(s => s.uid)
  const nav = useNav()
  if (!works.length) return <><Head title="발견" sub={today()} /><Empty icon="sparkle" t="아직 올라온 앱이 없어요" sub="SPACE에서 첫 작품을 올리면 여기에 나와요." /></>
  const R = rank(works)
  const hero = pick(R.slice(0, 6), 1, day())[0]
  const picks = works.filter(w => w.pick)
  const fresh = [...works].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8)
  const ups = works.filter(w => (w.ver || 1) > 1 && (w.notes || []).length).sort((a, b) => ((b.notes![0] || {}).at || 0) - ((a.notes![0] || {}).at || 0)).slice(0, 4)
  const road = studios.flatMap(S => roadPub(S).filter(x => x.st !== 'done').map(x => ({ S, x }))).sort((a, b) => ((b.x.up || b.x.at || 0) - (a.x.up || a.x.at || 0))).slice(0, 10)
  const news = newsOf(cms).slice(0, 8)
  const spot = studios.map(S => ({ S, s: studioScore(S, works, cms, uid) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.S)
  return (
    <>
      <Head title="발견" sub={today()} />
      {hero && <Hero w={hero} />}
      {spot[0] && <section className="mt-9"><SectionHead t="오늘의 스튜디오" sub="활동 · 반응을 보고 매일 새로 골라요" /><Spotlight S={spot[0]} /></section>}
      {road.length > 0 && (
        <section className="mt-9">
          <SectionHead t="곧 나와요" sub="스튜디오들이 공개한 개발 로드맵" />
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2">{road.map(({ S, x }, i) => <RoadCard key={S.id + x.id} S={S} x={x} i={i} showStudio compact />)}</div>
        </section>
      )}
      {news.length > 0 && (
        <section className="mt-9">
          <SectionHead t="스튜디오 소식" sub="만든 사람들이 직접 올린 이야기" />
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2">{news.map((n, i) => <NewsCard key={n.id} n={n} S={studios.find(S => 'news:' + S.id === n.w)} i={i} compact />)}</div>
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
        <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-1">{fresh.map((w, i) => <Tile key={w.id} w={w} i={i} />)}</div>
      </section>
      <section className="mt-9">
        <SectionHead t="이번 주 인기 차트" sub="한 사람은 하루에 한 번만 세요" onMore={() => nav.list('인기 차트', R, true)} />
        {R.slice(0, 5).map((w, i) => <AppRow key={w.id} w={w} i={i} rank={i + 1} onOpen={nav.openApp} onRun={nav.run} />)}
      </section>
      {spot.length > 1 && (
        <section className="mt-9">
          <SectionHead t="이런 스튜디오도 있어요" />
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2">{spot.slice(1, 7).map((S, i) => <MiniStudio key={S.id} S={S} i={i} />)}</div>
        </section>
      )}
      {ups.length > 0 && (
        <section className="mt-9">
          <SectionHead t="새 버전이 나왔어요" />
          <div className="flex flex-col gap-2 px-5">
            {ups.map((w, i) => (
              <button key={w.id} type="button" onClick={() => nav.openApp(w)} className="card rise press-soft flex items-center gap-3 rounded-card p-3 text-left" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
                <AppIcon w={w} size={46} />
                <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-bold text-tx">{w.title} <em className="ml-1 rounded-tag bg-accsoft px-1.5 py-0.5 text-[11px] font-black not-italic text-acctx">v{w.ver}</em></b><span className="block truncate text-[13px] text-tx2">{w.notes![0].t}</span></span>
                <span className="shrink-0 text-[12px] text-tx3">{ago(w.notes![0].at)}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <Credit />
    </>
  )
}

/** 오늘의 앱 (앱스토어 투데이 카드처럼: 큰 그림 + 아래 색 띠) */
function Hero({ w }: { w: Work }) {
  const nav = useNav()
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const C = (w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  return (
    <div className="rise px-5" style={{ '--d': '60ms' } as CSSProperties}>
      <div role="button" tabIndex={0} onClick={() => nav.openApp(w)} onKeyDown={e => e.key === 'Enter' && nav.openApp(w)} className="press-soft rim relative h-[440px] cursor-pointer overflow-hidden rounded-hero shadow-[0_30px_60px_-30px_rgba(0,0,0,.7)]" style={{ background: `linear-gradient(170deg, ${C[0]} -20%, ${C[1]} 70%)` }}>
        <span aria-hidden className="absolute -right-24 -top-28 size-[360px] rounded-full opacity-80 blur-[2px]" style={{ background: `radial-gradient(circle at 40% 40%, ${C[0]}, transparent 70%)` }} />
        <span aria-hidden className="absolute inset-x-0 top-[44%] h-40 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(255,255,255,.18),transparent)]" />
        <span aria-hidden className="hero-gly absolute right-7 top-[118px] text-[120px] text-white drop-shadow-[0_20px_30px_rgba(0,0,0,.35)]"><Gly e={w.cover && w.cover.e} /></span>
        <div className="absolute left-6 top-6 max-w-[62%] text-left">
          <p className="text-[12.5px] font-extrabold uppercase tracking-[0.12em] text-white/75">오늘의 {w.cat === 'game' ? '게임' : '앱'}</p>
          <h3 className="mt-1.5 text-[31px] font-black leading-[1.1] tracking-[-0.035em] text-white">{w.title}</h3>
          <p className="mt-2 line-clamp-2 text-[14px] font-medium leading-snug text-white/80">{(w.desc || '').split('\n')[0]}</p>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 px-4 py-3.5 backdrop-blur-xl" style={{ background: `color-mix(in oklab, ${C[1]} 78%, black)` }}>
          <AppIcon w={w} size={50} />
          <span className="min-w-0 flex-1 text-left"><b className="block truncate text-[16px] font-extrabold text-white">{w.title}</b><span className="block truncate text-[12.5px] text-white/70">{S ? S.name : ''} · {catL(w.cat)}</span></span>
          <GetPill w={w} onRun={nav.run} className="!bg-white/20 !text-white backdrop-blur" />
        </div>
      </div>
    </div>
  )
}

/** 오늘의 스튜디오: 스튜디오 색 · 로고 · 소개 · 대표 작품 · 팔로우 */
export function Spotlight({ S }: { S: Studio }) {
  const works = useStore(s => s.works), uid = useStore(s => s.uid)
  const nav = useNav()
  const W = rank(works.filter(w => w.studio === S.id)).slice(0, 4)
  const C = S.col || ['#5BAFF9', '#0A1F44']
  const fol = !!(S.followers || {})[uid || '']
  const L = roadPub(S).filter(x => x.st !== 'done')
  return (
    <div className="rise px-5">
      <div className="rim relative overflow-hidden rounded-hero p-5" style={{ background: `linear-gradient(150deg, ${C[1]}, color-mix(in oklab, ${C[1]} 50%, black) 80%)` }}>
        <span aria-hidden className="absolute -right-16 -top-20 size-60 rounded-full opacity-60 blur-2xl" style={{ background: C[0] }} />
        <span aria-hidden className="absolute -bottom-16 -left-10 size-44 rounded-full opacity-25 blur-2xl" style={{ background: C[0] }} />
        <button type="button" onClick={() => nav.openDev(S)} className="press-soft relative flex w-full items-center gap-3.5 text-left">
          <StudioLogo S={S} size={62} />
          <span className="min-w-0 flex-1"><b className="flex items-center gap-1 truncate text-[21px] font-black tracking-[-0.02em] text-white">{S.name}{S.verified && <Ic n="badge" s={18} fill className="shrink-0 text-[#B9DEFF]" />}</b>
            <span className="text-[12.5px] font-semibold text-white/65">팔로워 {Object.keys(S.followers || {}).length} · 작품 {works.filter(w => w.studio === S.id).length}{L.length ? ' · 진행 중인 계획 ' + L.length : ''}</span></span>
        </button>
        {S.bio && <p className="relative mt-3 line-clamp-3 text-[14.5px] leading-relaxed text-white/85">{S.bio}</p>}
        {W.length > 0 && <div className="relative mt-4 flex gap-2.5">{W.map(w => (
          <button key={w.id} type="button" onClick={() => nav.openApp(w)} className="press flex w-[62px] flex-col items-center gap-1.5"><AppIcon w={w} size={58} /><span className="w-full truncate text-center text-[11.5px] font-semibold text-white/80">{w.title}</span></button>))}</div>}
        <div className="relative mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { act.follow(S); vib(8) }} className={cx('btn md', fol ? 'bg-white/15 text-white' : 'btn-white')}>{fol ? <><Ic n="check" s={16} w={2.6} />팔로잉</> : <><Ic n="plus" s={16} w={2.6} />팔로우</>}</button>
          <button type="button" onClick={() => nav.openDev(S)} className="btn md bg-white/12 text-white ring-1 ring-white/20">스튜디오 보기<Ic n="chevR" s={16} w={2.4} /></button>
        </div>
      </div>
    </div>
  )
}

function MiniStudio({ S, i }: { S: Studio; i: number }) {
  const nav = useNav(), works = useStore(s => s.works)
  const C = S.col || ['#5BAFF9', '#0A1F44']
  return (
    <button type="button" onClick={() => nav.openDev(S)} className="rise press-soft rim relative w-[220px] shrink-0 snap-start overflow-hidden rounded-card p-4 text-left" style={{ background: `linear-gradient(150deg, ${C[1]}, color-mix(in oklab, ${C[1]} 45%, black))`, '--d': i * 40 + 'ms' } as CSSProperties}>
      <span aria-hidden className="absolute -right-10 -top-12 size-32 rounded-full opacity-50 blur-xl" style={{ background: C[0] }} />
      <StudioLogo S={S} size={44} />
      <b className="relative mt-3 block truncate text-[16px] font-black text-white">{S.name}</b>
      <p className="relative mt-1 line-clamp-2 min-h-[2.6em] text-[12.5px] leading-snug text-white/75">{S.bio || '작품 ' + works.filter(w => w.studio === S.id).length + '개'}</p>
    </button>
  )
}

function Tile({ w, i }: { w: Work; i: number }) {
  const nav = useNav()
  const C = (w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  return (
    <button type="button" onClick={() => nav.openApp(w)} className="rise press-soft w-[150px] shrink-0 snap-start text-left" style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
      <span className="rim relative block h-[150px] overflow-hidden rounded-card" style={{ background: C[1] }}>
        <span className="absolute -left-8 -top-10 size-40 rounded-full" style={{ background: C[0] }} />
        <span className="absolute inset-0 grid place-items-center text-[60px] text-white drop-shadow-[0_8px_14px_rgba(0,0,0,.3)]"><Gly e={w.cover && w.cover.e} /></span>
      </span>
      <b className="mt-2 block truncate text-[15px] font-bold text-tx">{w.title}</b>
      <span className="block truncate text-[12.5px] text-tx2">{catL(w.cat)} · {ago(w.createdAt)}</span>
    </button>
  )
}

export function Credit() {
  return (
    <div className="mt-14 flex flex-col items-center gap-2 pb-2 text-center">
      <E3Mark size={34} />
      <p className="text-[12px] font-bold tracking-[0.2em] text-tx3">MADE BY THRE3RIC STUDIO</p>
      <p className="text-[11px] text-tx3/70">E3 STORE · E3 SPACE 2.0</p>
    </div>
  )
}
