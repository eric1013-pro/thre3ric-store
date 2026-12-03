// 로드맵 발표 보기: 라이브면 발표자가 넘기는 장을 그대로 따라가요 · 반응을 보내면 모두의 화면에 떠올라요
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, X, CalendarDays } from 'lucide-react'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import { act, useStore } from '@/lib/store'
import { RD_ST, dueL, liveOn, roadFans, roadProg, roadPub, type Studio } from '@/lib/core'
import { AppIcon, StudioLogo } from '../ui'
import { StatusTag, FanBtn } from '../Road'

const RX: [string, string][] = [['clap', '👏'], ['fire', '🔥'], ['idea', '💡'], ['love', '💙']]

export default function Present({ S0, onClose }: { S0: Studio; onClose: () => void }) {
  const studios = useStore(s => s.studios), works = useStore(s => s.works), uid = useStore(s => s.uid)
  const S = studios.find(x => x.id === S0.id) || S0
  const L = roadPub(S), N = L.length + 2
  const live = liveOn(S)
  const [mode, setMode] = useState<'follow' | 'free'>(live ? 'follow' : 'free')
  const [i, setI] = useState(() => live ? Math.min(N - 1, +(S.live!.i || 0)) : 0)
  const [fx, setFx] = useState<{ id: number; e: string; x: number }[]>([])
  const [out, setOut] = useState(false)
  const rx0 = useRef<Record<string, number> | null>(null), tx = useRef<{ x: number; y: number } | null>(null)
  const follow = live && mode === 'follow'
  useEffect(() => { if (follow) setI(Math.min(N - 1, +(S.live!.i || 0))) }, [follow, live && S.live!.i])
  useEffect(() => { const rx = live ? (S.live!.rx || {}) : {}; const prev = rx0.current; rx0.current = rx; if (!prev) return; RX.forEach(([k, e]) => { const d = (+rx[k] || 0) - (+prev[k] || 0); for (let n = 0; n < Math.min(d, 6); n++) setTimeout(() => pop(e), n * 90) }) }, [live && JSON.stringify(S.live!.rx || {})])
  const pop = (e: string) => { const id = Math.random(); setFx(f => [...f.slice(-14), { id, e, x: 8 + Math.random() * 84 }]); setTimeout(() => setFx(f => f.filter(y => y.id !== id)), 1900) }
  const go = (k: number) => { if (follow) return; setI(Math.max(0, Math.min(N - 1, k))) }
  const close = () => { setOut(true); setTimeout(onClose, 300) }
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'Escape') close() }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k) })
  const x = i > 0 && i < N - 1 ? L[i - 1] : null
  const W = x && x.w ? works.find(w => w.id === x.w) : undefined
  const C = S.col || ['#7DA0CA', '#052659']
  let slide: ReactNode
  if (i === 0) slide = (<div className="flex flex-col items-center text-center"><StudioLogo S={S} size={88} /><p className="mt-4 text-[13px] font-bold tracking-[0.14em] text-mist">{S.name}</p><h2 className="mt-1 text-[36px] font-black tracking-[-0.03em] text-white">개발 로드맵</h2><p className="mt-2 text-[14px] text-white/75">계획 {L.length}개 · 완료 {L.filter(y => y.st === 'done').length}개</p><div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-black/30"><span className="bar block h-full rounded-full bg-ice" style={{ width: roadProg(L) + '%' }} /></div><p className="mt-2 text-[12.5px] text-mist">전체 진행률 {roadProg(L)}%</p></div>)
  else if (x) slide = (<div className="flex flex-col"><div className="flex items-center gap-2"><StatusTag st={x.st} /><span className="flex items-center gap-1 text-[13px] text-mist"><CalendarDays size={13} />{dueL(x.due)}</span><span className="ml-auto text-[12px] font-bold text-mist/70">{i} / {L.length}</span></div><h2 className="mt-4 text-[28px] font-black leading-tight tracking-[-0.02em] text-white">{x.t}</h2>{x.d && <p className="mt-3 whitespace-pre-wrap text-[15.5px] leading-[1.7] text-white/80">{x.d}</p>}<div className="mt-5 h-2.5 overflow-hidden rounded-full bg-black/30"><span className="bar block h-full rounded-full" style={{ width: (x.st === 'done' ? 100 : +(x.p || 0)) + '%', background: (RD_ST[x.st] || RD_ST.plan).c }} /></div><div className="mt-3 flex items-center justify-between"><span className="text-[13px] text-mist">{x.st === 'done' ? '완료했어요' : '진행률 ' + (+(x.p || 0)) + '%'}{roadFans(x) ? ' · 기대하는 크루 ' + roadFans(x) + '명' : ''}</span><FanBtn S={S} x={x} /></div>{W && <div className="mt-4 flex items-center gap-3 rounded-btn bg-black/20 p-3"><AppIcon w={W} size={40} /><b className="text-[15px] text-white">{W.title}</b></div>}</div>)
  else slide = (<div className="flex flex-col items-center text-center"><h2 className="text-[30px] font-black tracking-[-0.02em] text-white">함께 만들어 가요</h2><p className="mt-2 text-[14.5px] leading-relaxed text-white/75">팔로우하면 새 계획과 완료 소식을 알림으로 받아요.</p><GlassButton material="tinted" size="lg" className="mt-5 bg-ice text-deep" onClick={() => act.follow(S)}>{(S.followers || {})[uid || ''] ? '팔로잉 · ' + Object.keys(S.followers || {}).length : '팔로우'}</GlassButton></div>)
  return (
    <div className={'present fixed inset-0 z-[75] flex flex-col overflow-hidden' + (out ? ' out' : '')} style={{ background: C[1] }} role="dialog" aria-label={S.name + ' 로드맵 발표'}
      onTouchStart={e => { tx.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }} onTouchEnd={e => { const t = tx.current; tx.current = null; if (!t) return; const dx = e.changedTouches[0].clientX - t.x, dy = e.changedTouches[0].clientY - t.y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) go(i + (dx < 0 ? 1 : -1)) }}>
      <span aria-hidden className="pres-blob absolute -left-28 -top-24 size-[380px] rounded-full" style={{ background: C[0] }} />
      <span aria-hidden className="pres-blob2 absolute -right-20 bottom-24 h-28 w-[340px] rounded-full bg-[#C1E8FF]/60" />
      <span aria-hidden className="absolute -left-10 bottom-52 h-20 w-[260px] rounded-full bg-[#021024]/50" />
      <header className="relative z-10 flex items-center gap-3 px-4 pt-[calc(var(--sat)+10px)]">
        <GlassButton material="tinted" size="md" aria-label="닫기" className="!w-10 !px-0 rounded-btn bg-navy !text-ice" icon={<X />} iconPosition="start" onClick={close} pull={false}>{''}</GlassButton>
        <span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-extrabold text-white">{S.name}</b><span className="text-[12px] text-white/70">{live ? '라이브 발표 중' : '로드맵 발표'}</span></span>
        {live && <span className="live-dot flex h-7 items-center gap-1.5 rounded-tag bg-[#FF3B5C] px-2.5 text-[12px] font-black tracking-wider text-white"><i className="size-1.5 rounded-[2px] bg-white" />LIVE</span>}
      </header>
      <div className="relative z-10 grid flex-1 place-items-center px-5">
        <div key={i} className="slide-in w-full max-w-[560px] rounded-hero bg-[#021024]/55 p-7 ring-1 ring-ice/15 backdrop-blur-xl">{slide}</div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">{fx.map(f => <span key={f.id} className="rx-fly absolute bottom-36 text-[30px]" style={{ left: f.x + '%' }}>{f.e}</span>)}</div>
      <footer className="relative z-10 flex flex-col items-center gap-3 px-4 pb-[calc(var(--sab)+14px)]">
        <div className="flex gap-1.5">{Array.from({ length: N }).map((_, k) => <i key={k} className="h-[7px] rounded-[3px] transition-all duration-500" style={{ width: k === i ? 22 : 7, background: k === i ? '#C1E8FF' : k < i ? 'rgba(193,232,255,.55)' : 'rgba(193,232,255,.22)' }} />)}</div>
        {live && <div className="flex items-center gap-2">
          {RX.map(([k, e]) => <button key={k} type="button" aria-label={'반응 ' + e} onClick={() => { pop(e); act.react(S, k); navigator.vibrate?.(6) }} className="press grid size-11 place-items-center rounded-btn bg-[#021024]/45 text-[20px] ring-1 ring-ice/15 backdrop-blur-xl">{e}</button>)}
          <GlassTabs aria-label="보는 방법" value={mode} onValueChange={v => setMode(v as any)} options={[{ value: 'follow', label: '따라가기' }, { value: 'free', label: '따로 보기' }]} highlightClassName="bg-[#2B5C9A] !rounded-ctl" className="!rounded-btn !bg-[#021024]/60" />
        </div>}
        <div className="flex items-center gap-4 text-[13px] font-bold text-white/80">
          <GlassButton size="lg" aria-label="이전" className="!w-12 !px-0 rounded-btn" disabled={i === 0 || follow} icon={<ChevronLeft />} iconPosition="start" onClick={() => go(i - 1)} pull={false}>{''}</GlassButton>
          <span>{i + 1} / {N}</span>
          <GlassButton size="lg" aria-label="다음" className="!w-12 !px-0 rounded-btn" disabled={i === N - 1 || follow} icon={<ChevronRight />} iconPosition="start" onClick={() => go(i + 1)} pull={false}>{''}</GlassButton>
        </div>
      </footer>
    </div>
  )
}
