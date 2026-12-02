// 내 앱: THRE3RIC SPACE(스튜디오)와 이어지는 곳
//  지갑 → 내 스튜디오(작품 · 피드백 · 로드맵 한눈에, SPACE에서 관리) → DKO 공식 게임 → 담은 앱 · 최근 · 산 앱 → 설정
import { useState, type CSSProperties } from 'react'
import { ExternalLink, LogOut, ChevronLeft, Upload, SlidersHorizontal, Play, Heart, Star, MessageSquare, ChevronRight, Box, ChartColumnIncreasing, Plus } from 'lucide-react'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { act, logout, useStore } from '@/lib/store'
import { ago, avg, canEdit, fnum, nLikes, roadProg, roadPub, type Studio, type Work } from '@/lib/core'
import { DKO_URL, inDko, openMode, openShop, openSpace, toDko } from '@/lib/bridge'
import { E3Mark, SPACE_ACCENT } from '@/brand/Wordmark'
import { AppIcon, AppRow, Dot, Empty, SectionHead, StudioLogo, cx } from '../ui'
import { useNav } from '../nav'
import Head from './Head'
import { Credit } from './Today'

// DKO 안에서 돌아가는 공식 게임 (받으면 DKO 바로가기 · 독에 나와요)
const OFFICIAL = [
  { k: 'town', t: 'DKO 타운', d: '실시간 광장 · 에임 챌린지', c: ['#7B5CFF', '#3A1E9A'], tag: 'LIVE' },
  { k: 'stairs', t: '무한의 계단', d: '방향을 바꿔 끝없이 올라가요', c: ['#FF7A9A', '#B0204A'], tag: 'MINIGAME' },
]
const FB: Record<string, [string, string]> = { idea: ['제안', '#FFC46B'], bug: ['버그', '#FF8A9A'], love: ['칭찬', '#FF9BC8'] }

export default function Library() {
  const me = useStore(s => s.me), works = useStore(s => s.works), mode = useStore(s => s.mode), studios = useStore(s => s.studios), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), cms = useStore(s => s.cms)
  const nav = useNav()
  const [intro, setIntro] = useState(() => localStorage.getItem('t3-intro') !== 'once')
  const stApps = (me && me.stApps) || []
  const mine = stApps.filter(id => !id.startsWith('o:')).map(id => works.find(w => w.id === id)).filter(Boolean) as Work[]
  const bought = works.filter(w => (me && (me.owned || {})['app:' + w.id]))
  const recent = (() => { try { return JSON.parse(localStorage.getItem('t3-recent') || '[]') } catch { return [] } })().map((id: string) => works.find(w => w.id === id)).filter(Boolean).slice(0, 6)
  const myStudios = studios.filter(S => canEdit(uid, false, S))
  const S = myStudios[0]
  return (
    <>
      <Head title="내 앱" />
      {/* 지갑 */}
      <div className="relative px-5">
        <div aria-hidden className="pointer-events-none absolute inset-x-5 top-0 h-[150px] overflow-hidden rounded-hero bg-[#052659]">
          <span className="absolute -left-10 -top-14 size-44 rounded-full bg-[#5483B3]" /><span className="absolute right-[-30px] top-12 h-16 w-56 rounded-full bg-[#C1E8FF]" /><span className="absolute left-16 bottom-[-20px] h-14 w-48 rounded-full bg-[#7DA0CA]" />
        </div>
        <GlassCard tint={0.35} blur={2} className="relative flex h-[150px] flex-col justify-between rounded-hero p-5">
          <span className="flex items-center justify-between text-[13px] font-bold"><span className="opacity-75">내 D-ot</span>
            <button type="button" onClick={openShop} className="press rounded-ctl bg-[#021024]/45 px-2.5 py-1 text-[12px] font-extrabold text-ice">충전</button></span>
          <span className="flex items-center gap-2 text-[40px] font-black leading-none tracking-[-0.03em] tabular-nums"><Dot size={30} />{((me && me.coins) || 0).toLocaleString()}</span>
          <span className="text-[12.5px] font-semibold opacity-70">DKO에서 모으고 충전해요 · 유료 앱을 살 때 써요</span>
        </GlassCard>
      </div>

      {/* SPACE: 내 스튜디오 */}
      <section className="mt-9 px-5">
        <div className="mb-3 flex items-end justify-between">
          <div><h2 className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.02em] text-white"><E3Mark size={30} accent={SPACE_ACCENT} />내 스튜디오</h2>
            <p className="text-[13px] text-mist">THRE3RIC SPACE에서 만들고, 여기서 반응을 봐요</p></div>
        </div>
        {S ? <StudioHub S={S} more={myStudios.length - 1} /> : (
          <div className="rise relative overflow-hidden rounded-hero bg-[#072E33] p-5 ring-1 ring-[#6DA5C0]/15">
            <span aria-hidden className="absolute -right-12 -top-16 size-48 rounded-full bg-[#0C7075]" />
            <span aria-hidden className="absolute -bottom-8 left-10 h-14 w-56 rounded-full bg-[#0F969C]/50" />
            <div className="relative">
              <b className="block text-[18px] font-extrabold text-white">내 스튜디오를 열어 보세요</b>
              <p className="mt-1 max-w-[260px] text-[13.5px] leading-relaxed text-[#B8E3E6]">게임 · 앱을 올리고, 로드맵을 발표하고, 크루 피드백을 받아요.</p>
              <GlassButton material="tinted" size="lg" className="mt-4 rounded-btn bg-[#6FE0E3] text-[#05161A]" icon={<Plus />} iconPosition="start" onClick={() => openSpace()}>SPACE에서 스튜디오 만들기</GlassButton>
            </div>
          </div>
        )}
      </section>

      {/* DKO 공식 게임 */}
      <section className="mt-10">
        <SectionHead t="DKO 공식 게임" sub={inDko() ? '받으면 DKO 바로가기 · 독에도 나와요' : 'DKO 안에서 열려요'} />
        <div className="flex flex-col gap-2.5 px-5">
          {OFFICIAL.map((m, i) => {
            const has = stApps.includes('o:' + m.k)
            return (
              <div key={m.k} className="rise flex items-center gap-3 rounded-card p-3 ring-1 ring-white/[0.06]" style={{ background: `linear-gradient(120deg, ${m.c[1]}cc, #052659 70%)`, '--d': i * 50 + 'ms' } as CSSProperties}>
                <span className="grid size-[52px] shrink-0 place-items-center rounded-btn text-white" style={{ background: m.c[0] }}>{m.k === 'town' ? <Box size={26} /> : <ChartColumnIncreasing size={26} />}</span>
                <span className="min-w-0 flex-1"><em className="block text-[10.5px] font-black not-italic tracking-[0.12em] text-white/60">DKO OFFICIAL · {m.tag}</em><b className="block truncate text-[15.5px] font-extrabold text-white">{m.t}</b><small className="block truncate text-[12.5px] text-white/70">{m.d}</small></span>
                <button type="button" onClick={() => has ? openMode(m.k) : act.toggleApp('o:' + m.k, true)} className={cx('press h-8 shrink-0 rounded-ctl px-4 text-[13.5px] font-extrabold', has ? 'bg-ice text-deep' : 'bg-white/15 text-white')}>{has ? '열기' : '받기'}</button>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mt-10">
        <SectionHead t="담은 앱" sub="DKO 전체 앱에도 같이 보여요" />
        {mine.length ? mine.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />) : <Empty t="아직 담은 앱이 없어요" sub="앱 화면의 [⋯] → [내 앱에 추가]로 담아 두면 여기와 DKO에서 바로 열려요." />}
      </section>
      {recent.length > 0 && <section className="mt-8"><SectionHead t="최근 연 앱" />{recent.map((w: any, i: number) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>}
      {bought.length > 0 && <section className="mt-8"><SectionHead t="산 앱" />{bought.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>}

      <section className="mt-10 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-white">설정</h2>
        <div className="flex flex-col gap-4 rounded-card bg-deep/70 p-4 ring-1 ring-ice/[0.07]">
          <Switch label="열 때마다 인트로 보기" description="끄면 하루에 처음 열 때만 보여요" checked={intro} color="#7DA0CA" onChange={v => { setIntro(v); try { localStorage.setItem('t3-intro', v ? 'always' : 'once') } catch { } }} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {inDko()
            ? <GlassButton size="lg" className="col-span-2 rounded-btn" icon={<ChevronLeft />} iconPosition="start" onClick={toDko}>DKO로 돌아가기</GlassButton>
            : <>
              <GlassButton size="lg" className="rounded-btn" icon={<ExternalLink />} iconPosition="start" onClick={() => window.open(DKO_URL, '_blank')}>DKO 열기</GlassButton>
              <GlassButton size="lg" className="rounded-btn" icon={<LogOut />} iconPosition="start" onClick={() => logout()}>로그아웃</GlassButton>
            </>}
        </div>
        {mode === 'demo' && <p className="mt-3 text-center text-[12px] text-mist/70">지금은 예시 데이터로 보고 있어요 (주소의 ?demo)</p>}
      </section>
      <Credit />
    </>
  )
}

function StudioHub({ S, more }: { S: Studio; more: number }) {
    const works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid)
    const nav = useNav()
    const W = works.filter(w => w.studio === S.id).sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
    const ids = new Set(W.map(w => w.id))
    const fb = cms.filter(c => ids.has(c.w) && !c.re && c.uid !== uid).sort((a, b) => b.at - a.at).slice(0, 3)
    const plays = W.reduce((n, w) => n + (+(w.plays || 0)), 0), likes = W.reduce((n, w) => n + nLikes(w), 0)
    const L = roadPub(S), C = S.col || ['#0F969C', '#072E33']
    return (
      <div className="rise overflow-hidden rounded-hero bg-[#072E33] ring-1 ring-[#6DA5C0]/15">
        <div className="relative p-5" style={{ background: `linear-gradient(135deg, ${C[1]}, #05161A)` }}>
          <span aria-hidden className="absolute -right-10 -top-14 size-44 rounded-full opacity-60" style={{ background: C[0] }} />
          <div className="relative flex items-center gap-3">
            <StudioLogo S={S} size={56} />
            <span className="min-w-0 flex-1"><b className="block truncate text-[19px] font-black text-white">{S.name}</b>
              <span className="text-[12.5px] font-semibold text-[#B8E3E6]">작품 {W.length} · 팔로워 {Object.keys(S.followers || {}).length}{more > 0 ? ' · 스튜디오 ' + (more + 1) + '곳' : ''}</span></span>
            <button type="button" aria-label="스튜디오 페이지" onClick={() => nav.openDev(S)} className="press grid size-10 place-items-center rounded-btn bg-white/10 text-white"><ChevronRight size={20} /></button>
          </div>
          <div className="relative mt-4 grid grid-cols-3 gap-2">
            {[['실행', fnum(plays)], ['좋아요', fnum(likes)], ['로드맵', L.length ? roadProg(L) + '%' : '-']].map(([k, v]) => (
              <span key={k} className="rounded-btn bg-[#05161A]/55 px-3 py-2.5"><small className="block text-[11px] font-bold text-[#6DA5C0]">{k}</small><b className="text-[18px] font-black tabular-nums text-white">{v}</b></span>
            ))}
          </div>
          <div className="relative mt-4 grid grid-cols-2 gap-2.5">
            <GlassButton material="tinted" size="lg" className="rounded-btn bg-[#6FE0E3] text-[#05161A]" icon={<Upload />} iconPosition="start" onClick={() => openSpace(S.id, 'new')}>새 작품 올리기</GlassButton>
            <GlassButton size="lg" className="rounded-btn !text-white" icon={<SlidersHorizontal />} iconPosition="start" onClick={() => openSpace(S.id)}>SPACE에서 관리</GlassButton>
          </div>
        </div>
        {W.length > 0 && <div className="px-2 py-2">
          {W.slice(0, 4).map(w => (
            <button key={w.id} type="button" onClick={() => nav.openApp(w)} className="press-soft flex w-full items-center gap-3 rounded-card p-3 text-left">
              <AppIcon w={w} size={44} />
              <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-bold text-white">{w.title} <em className="ml-1 rounded-tag bg-[#0F969C]/25 px-1.5 py-0.5 text-[10.5px] font-black not-italic text-[#9FF0F2]">v{w.ver || 1}</em></b>
                <span className="flex items-center gap-2.5 text-[12px] font-semibold text-[#8DBCCF]"><span className="flex items-center gap-1"><Play size={11} />{fnum(+(w.plays || 0))}</span><span className="flex items-center gap-1"><Heart size={11} />{nLikes(w)}</span><span className="flex items-center gap-1"><Star size={11} />{avg(w) ? avg(w).toFixed(1) : '-'}</span><span className="flex items-center gap-1"><MessageSquare size={11} />{cms.filter(c => c.w === w.id).length}</span></span></span>
              <span role="button" tabIndex={0} aria-label={w.title + ' 관리'} onClick={e => { e.stopPropagation(); openSpace(S.id, w.id) }} className="press grid size-9 place-items-center rounded-ctl bg-white/[0.07] text-[#9FF0F2]"><SlidersHorizontal size={16} /></span>
            </button>
          ))}
        </div>}
        {fb.length > 0 && <div className="border-t border-white/[0.06] px-5 py-4">
          <p className="mb-2 text-[12.5px] font-extrabold tracking-[0.06em] text-[#6DA5C0]">새로 받은 반응</p>
          {fb.map(c => { const w = W.find(x => x.id === c.w)!; const f = c.fb && FB[c.fb]; return (
            <button key={c.id} type="button" onClick={() => nav.openApp(w)} className="press-soft flex w-full items-start gap-2.5 py-1.5 text-left">
              <span className="mt-0.5 shrink-0 rounded-tag px-1.5 py-0.5 text-[10.5px] font-black" style={{ background: (f ? f[1] : '#6DA5C0') + '30', color: f ? f[1] : '#9FF0F2' }}>{f ? f[0] : '리뷰'}</span>
              <span className="min-w-0 flex-1"><span className="line-clamp-1 text-[13.5px] text-white/90">{c.t}</span><small className="text-[11.5px] text-[#6DA5C0]">{w.title} · {ago(c.at)}</small></span>
            </button>) })}
        </div>}
      </div>
    )
}
