// 스튜디오 페이지: 팔로우 · 개발 로드맵 · 발표 보기 · 작품
import { useEffect, useRef, useState } from 'react'
import { BadgeCheck, Presentation, Radio, Share2 } from 'lucide-react'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { act, toast, useStore } from '@/lib/store'
import { liveOn, rank, roadProg, roadPub } from '@/lib/core'
import { AppRow, Empty, StudioLogo, SELECT_AZURE, BlueBack } from '../ui'
import { RoadCard } from '../Road'
import { useNav } from '../nav'
import PageHead from './PageHead'
import ShareSheet from './ShareSheet'
import { STORE_URL } from './AppPage'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { SORTS, sortBy } from '../screens/Browse'

export default function DevPage({ id, road }: { id: string; road?: boolean }) {
  const studios = useStore(s => s.studios), works = useStore(s => s.works), uid = useStore(s => s.uid)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null), roadRef = useRef<HTMLElement>(null)
  const S = studios.find(x => x.id === id)
  const [f, setF] = useState<'open' | 'done'>('open')
  const [so, setSo] = useState<string | null>('rec')
  const [sh, setSh] = useState(false)
  useEffect(() => { if (road && roadRef.current) setTimeout(() => roadRef.current && roadRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 420) }, [road, !!S])
  if (!S) return <div ref={sc} className="h-full overflow-y-auto"><PageHead scroller={sc} /><Empty t="스튜디오를 찾지 못했어요" /></div>
  const W = rank(works.filter(w => w.studio === S.id))
  const L = roadPub(S), open = L.filter(x => x.st !== 'done'), done = L.filter(x => x.st === 'done')
  const fol = !!(S.followers || {})[uid || '']
  const nf = Object.keys(S.followers || {}).length
  const live = liveOn(S)
  const C = S.col || ['#7DA0CA', '#052659']
  const shareUrl = STORE_URL + '#/studio/' + S.id
  return (
    <div ref={sc} className="h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={S.name} at={150} right={<GlassButton material="tinted" size="md" aria-label="공유" className="!w-10 !px-0 rounded-btn bg-navy !text-ice" icon={<Share2 />} iconPosition="start" onClick={() => setSh(true)}>{''}</GlassButton>} />
      <div className="relative overflow-hidden pb-7 pt-[calc(var(--sat)+70px)]" style={{ background: C[1] }}>
        <span aria-hidden className="absolute -left-20 -top-24 size-[300px] rounded-full" style={{ background: C[0], opacity: 0.8 }} />
        <span aria-hidden className="absolute right-[-60px] top-[60px] h-20 w-[260px] rounded-full bg-[#C1E8FF]/70" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-14 bg-abyss" style={{ borderRadius: '40px 40px 0 0' }} />
        <div className="relative flex flex-col items-center px-6 text-center">
          <StudioLogo S={S} size={92} />
          <h1 className="mt-3 flex items-center gap-1.5 text-[26px] font-black tracking-[-0.02em] text-white">{S.name}{S.verified && <BadgeCheck size={22} className="text-ice" aria-label="인증된 스튜디오" />}</h1>
          {S.bio && <p className="mt-1.5 max-w-[340px] text-[14.5px] leading-relaxed text-white/80">{S.bio}</p>}
          <p className="mt-2 text-[13px] font-semibold text-white/65">팔로워 {nf} · 작품 {W.length}{L.length ? ' · 로드맵 ' + L.length : ''}</p>
        </div>
      </div>
      <div className="relative -mt-3 flex justify-center gap-3 px-5">
        <GlassButton material="tinted" size="lg" className={fol ? 'bg-deep text-ice' : 'bg-ice text-deep'} onClick={() => act.follow(S)}>{fol ? '팔로잉' : '팔로우'}</GlassButton>
        {L.length > 0 && <GlassButton size="lg" icon={live ? <Radio /> : <Presentation />} iconPosition="start" onClick={() => nav.present(S)}>{live ? '라이브 같이 보기' : '로드맵 발표 보기'}</GlassButton>}
      </div>

      {L.length > 0 && (
        <section ref={roadRef} className="mt-10 scroll-mt-[calc(var(--sat)+64px)] px-5">
          <div className="flex items-end justify-between gap-3">
            <div><h2 className="text-[22px] font-extrabold text-white">개발 로드맵</h2><p className="text-[13px] text-mist">전체 진행률 {roadProg(L)}% · 완료 {done.length} / {L.length}</p></div>
            <GlassTabs aria-label="로드맵 보기" value={f} onValueChange={v => setF(v as any)} options={[{ value: 'open', label: '진행 ' + open.length }, { value: 'done', label: '완료 ' + done.length }]} highlightClassName="bg-[#2B5C9A] !rounded-ctl" className="!rounded-btn !bg-deep/80" />
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><span className="bar block h-full rounded-full bg-ice" style={{ width: roadProg(L) + '%' }} /></div>
          <div className="mt-4 flex flex-col gap-3">{(f === 'open' ? open : done).map((x, i) => <RoadCard key={x.id} S={S} x={x} i={i} />)}{(f === 'open' ? open : done).length === 0 && <p className="py-6 text-center text-[14px] text-mist">{f === 'open' ? '진행 중인 계획이 없어요' : '아직 완료한 계획이 없어요'}</p>}</div>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-2 flex items-center justify-between gap-3 px-5"><h2 className="text-[22px] font-extrabold text-white">작품 <small className="ml-1 text-[14px] font-bold text-mist">{W.length}</small></h2>{W.length > 1 && <BlueBack><GlassSelect label="" value={so} onValueChange={setSo} options={SORTS} className={SELECT_AZURE + ' !w-[9.5rem]'} /></BlueBack>}</div>
        {W.length ? sortBy(W, so).map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />) : <Empty t="아직 올린 작품이 없어요" />}
      </section>
      <div className="h-[calc(var(--sab)+120px)]" />
      <ShareSheet open={sh} onClose={() => setSh(false)} url={shareUrl} head={<StudioLogo S={S} size={52} />}
        it={{ k: 'studio', lab: 'THRE3RIC STORE 스튜디오', t: S.name, s: (S.bio || '').slice(0, 80), text: shareUrl, link: { studio: S.id } }} />
    </div>
  )
}
