// E3 공용 부품 — STORE · SPACE가 똑같이 써요 (색은 세계 · 테마 변수에서)
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { GLY } from '@/lib/sandbox'
import { avg, nStars, price, owns, fnum, type Member, type Studio, type Work } from '@/lib/core'
import { getImg, useStore } from '@/lib/store'
import { Ic } from './icons'
import { Morph, useMorph, useMorphClose } from './morph'

export const cx = (...a: (string | false | null | undefined | 0)[]) => a.filter(Boolean).join(' ')
export const vib = (p: number | number[]) => { try { navigator.vibrate?.(p) } catch { } }

/** 작품 표지 글리프: DKO와 같은 그림 (모르는 이모지는 그대로) */
export function Gly({ e, className = '' }: { e?: string; className?: string }) {
  const g = e && (GLY as Record<string, string>)[e]
  if (!g) return <span className={className} style={{ fontSize: '1em', lineHeight: 1 }}>{e || '🎮'}</span>
  return <svg className={className} viewBox="0 0 48 48" aria-hidden="true" width="1em" height="1em" dangerouslySetInnerHTML={{ __html: g }} />
}

/** 'wc:img_…' 같은 보관 사진도 알아서 불러와요 */
export function Img({ src, alt = '', className = '', style, onLoad }: { src?: string | null; alt?: string; className?: string; style?: CSSProperties; onLoad?: () => void }) {
  const [u, setU] = useState<string | null>(src && !src.startsWith('wc:') ? src : null)
  useEffect(() => { let on = true; if (!src) { setU(null); return } if (!src.startsWith('wc:')) { setU(src); return } setU(null); getImg(src).then(x => on && setU(x)); return () => { on = false } }, [src])
  if (!u) return <span className={cx('skel block', className)} style={style} />
  return <img src={u} alt={alt} draggable={false} className={cx('fade', className)} style={style} onLoad={onLoad} />
}

/** 앱 아이콘: 표지 색 두 개 + 위쪽 빛 + 1px 가장자리 */
export function AppIcon({ w, size = 60, className = '' }: { w?: Partial<Work>; size?: number; className?: string }) {
  const C = (w && w.cover && w.cover.c) || ['#5BAFF9', '#0A1F44']
  const r = Math.round(size * 0.24)
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden', className)} style={{ width: size, height: size, borderRadius: r, background: C[1], boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12), 0 6px 16px -10px rgba(0,0,0,.5)' }}>
      <span className="absolute" style={{ left: '-30%', top: '-55%', width: '120%', height: '110%', borderRadius: '50%', background: C[0], opacity: 0.92 }} />
      {w && w.cover && w.cover.img
        ? <Img src={w.cover.img} className="relative size-full object-cover" />
        : <span className="relative grid place-items-center text-white" style={{ fontSize: size * 0.5, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,.3))' }}><Gly e={w && w.cover && w.cover.e} /></span>}
      <span className="pointer-events-none absolute inset-0" style={{ borderRadius: r, background: 'linear-gradient(180deg,rgba(255,255,255,.22),transparent 40%)' }} />
    </span>
  )
}

export function StudioLogo({ S, size = 44 }: { S?: Partial<Studio>; size?: number }) {
  const C = (S && S.col) || ['#5BAFF9', '#0A1F44']
  const r = Math.round(size * 0.3)
  return (
    <span className="relative inline-grid shrink-0 place-items-center overflow-hidden text-white" style={{ width: size, height: size, borderRadius: r, background: C[1], fontSize: size * 0.5, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.14)' }}>
      <span className="absolute inset-x-0 top-0 h-1/2" style={{ background: C[0], opacity: 0.6 }} />
      {S && S.logo ? <Img src={S.logo} className="relative size-full object-cover" /> : <span className="relative"><Gly e={(S && S.emoji) || '🎮'} /></span>}
    </span>
  )
}

const AV_COL = ['#1579E6', '#EC4899', '#22D3EE', '#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#0D3E7C']
/** 크루 얼굴: 프로필 사진이 있으면 사진, 없으면 닉네임 첫 글자 */
export function Avatar({ m, uid, size = 36, ring }: { m?: Partial<Member> | null; uid?: string; size?: number; ring?: boolean }) {
  const members = useStore(s => s.members), me = useStore(s => s.me)
  const M = m || (uid ? (me && me.id === uid ? me : members[uid]) : null) || {}
  const nick = M.nick || '크루'
  const c = AV_COL[[...String(M.id || nick)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV_COL.length]
  return (
    <span className={cx('relative inline-grid shrink-0 place-items-center overflow-hidden font-black text-white', ring && 'ring-2 ring-bg')} style={{ width: size, height: size, borderRadius: Math.round(size * 0.38), background: `linear-gradient(160deg, ${c}, color-mix(in oklab, ${c} 55%, black))`, fontSize: size * 0.42 }}>
      {M.e3pic ? <img src={M.e3pic} alt="" className="size-full object-cover" draggable={false} /> : nick.slice(0, 1)}
    </span>
  )
}
export const nickOf = (members: Record<string, Member>, uid: string, me?: Member | null) => (me && me.id === uid ? me.nick : (members[uid] || {}).nick) || '크루원'

export function Stars({ v, size = 12, className = '' }: { v: number; size?: number; className?: string }) {
  return <span className={cx('inline-flex items-center gap-[1px]', className)} aria-label={'별점 ' + v.toFixed(1)}>{[1, 2, 3, 4, 5].map(i => <Ic key={i} n="star" s={size} w={2} fill={i <= Math.round(v)} className={i <= Math.round(v) ? 'text-gold' : 'text-tx3'} />)}</span>
}

export function SectionHead({ t, sub, onMore, more = '모두 보기', className = '' }: { t: ReactNode; sub?: ReactNode; onMore?: () => void; more?: string; className?: string }) {
  return (
    <div className={cx('mb-3 flex items-end justify-between gap-3 px-5', className)}>
      <div className="min-w-0"><h2 className="text-[22px] font-extrabold tracking-[-0.025em] text-tx">{t}</h2>{sub && <p className="mt-0.5 text-[13px] text-tx2">{sub}</p>}</div>
      {onMore && <button type="button" onClick={onMore} className="press flex shrink-0 items-center gap-0.5 text-[14.5px] font-bold text-acctx">{more}<Ic n="chevR" s={16} w={2.2} /></button>}
    </div>
  )
}

export function Empty({ icon, t, sub, children }: { icon?: string; t: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-8 py-12 text-center">
      {icon && <div className="mb-4 grid size-16 place-items-center rounded-card bg-accsoft text-acctx"><Ic n={icon} s={28} /></div>}
      <b className="text-[17px] font-bold text-tx">{t}</b>
      {sub && <p className="mt-1.5 text-[14px] leading-relaxed text-tx2">{sub}</p>}
      {children}
    </div>
  )
}

/** D-ot 동전 (DKO 무료 재화) */
export function Dot({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs><linearGradient id="dotg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="1" stopColor="#F5A524" /></linearGradient></defs>
      <rect x="2" y="2" width="20" height="20" rx="7" fill="url(#dotg)" /><rect x="4.5" y="4.5" width="15" height="15" rx="5" fill="#C77A0A" opacity=".35" />
      <path d="M9 8h3.2a4 4 0 0 1 0 8H9z" fill="#FFF6D8" /><rect x="15.4" y="14.2" width="2.4" height="2.4" rx=".8" fill="#7A4A05" />
    </svg>
  )
}

/** [받기] [열기] [300 D-ot] 알약 */
export function GetPill({ w, onRun, className = '' }: { w: Work; onRun: (w: Work) => void; className?: string }) {
  const me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), studios = useStore(s => s.studios)
  const own = owns(me, uid, isAdmin, w, studios.find(x => x.id === w.studio))
  return (
    <button type="button" onClick={e => { e.stopPropagation(); vib(6); onRun(w) }} className={cx('press h-[32px] shrink-0 rounded-ctl px-4 text-[14px] font-extrabold', own ? 'bg-accsoft text-acctx' : 'btn-acc text-white', className)}>
      {own ? '열기' : price(w) + ' D-ot'}
    </button>
  )
}

export function AppRow({ w, onOpen, onRun, rank, sub, i = 0 }: { w: Work; onOpen: (w: Work) => void; onRun: (w: Work) => void; rank?: number; sub?: string; i?: number }) {
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const n = nStars(w)
  return (
    <div className="rise flex items-center gap-3 px-5" style={{ '--d': Math.min(i, 10) * 35 + 'ms' } as CSSProperties}>
      <button type="button" onClick={() => onOpen(w)} className="press-soft flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left">
        {rank != null && <span className={cx('w-5 shrink-0 text-center text-[17px] font-black', rank <= 3 ? 'text-acctx' : 'text-tx3')}>{rank}</span>}
        <AppIcon w={w} size={58} />
        <span className="min-w-0 flex-1 border-b border-line pb-2.5 pt-0.5">
          <b className="block truncate text-[16px] font-bold text-tx">{w.title}</b>
          <span className="block truncate text-[13px] text-tx2">{sub || (w.desc || '').split('\n')[0]}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-tx3">
            <span className="truncate">{S ? S.name : '스튜디오'}</span>
            {n > 0 && <><span className="opacity-50">·</span><Ic n="star" s={10} fill className="text-gold" />{avg(w).toFixed(1)}</>}
            {(w.plays || 0) > 0 && <><span className="opacity-50">·</span>{fnum(w.plays || 0)}회</>}
          </span>
        </span>
      </button>
      <GetPill w={w} onRun={onRun} />
    </div>
  )
}

/** 지울 때 접히며 사라지는 카드 (arch: 보관함으로 빨려 들어가요) */
export function Leaving({ gone, arch, children, className = '' }: { gone: boolean; arch?: boolean; children: ReactNode; className?: string }) {
  return <div className={cx('lv-wrap', gone && 'gone', gone && arch && 'arch', className)}><div className="lv-in">{children}</div></div>
}

/** 미끄러지는 알이 있는 고르기 (탭 바 렌즈와 같은 움직임) */
export function Seg<T extends string>({ value, onChange, options, className = '', size = 'md' }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; n?: number }[]; className?: string; size?: 'sm' | 'md' }) {
  const row = useRef<HTMLDivElement>(null), pill = useRef<HTMLSpanElement>(null), last = useRef<{ x: number; w: number } | null>(null)
  useLayoutEffect(() => {
    const r = row.current, p = pill.current; if (!r || !p) return
    const el = r.querySelector<HTMLElement>('[aria-selected=true]'); if (!el) return
    const to = { x: el.offsetLeft, w: el.offsetWidth }, from = last.current
    p.style.width = to.w + 'px'; p.style.transform = `translate3d(${to.x}px,0,0)`
    if (from && from.x !== to.x && p.animate) {
      const L = Math.min(from.x, to.x), R = Math.max(from.x + from.w, to.x + to.w)
      p.animate([{ transform: `translate3d(${from.x}px,0,0)`, width: from.w + 'px' }, { transform: `translate3d(${L}px,0,0) scaleY(.92)`, width: (R - L) + 'px', offset: .45 }, { transform: `translate3d(${to.x}px,0,0)`, width: to.w + 'px' }], { duration: 460, easing: 'cubic-bezier(.3,1.15,.4,1)' })
    }
    last.current = to
  })
  const h = size === 'sm' ? 'h-8 text-[13px]' : 'h-10 text-[14px]'
  return (
    <div ref={row} role="tablist" className={cx('relative flex rounded-btn bg-fill p-1 ring-1 ring-line', className)}>
      <span ref={pill} aria-hidden className="tb-lens pointer-events-none absolute left-0 top-1 rounded-ctl bg-card" style={{ height: 'calc(100% - 8px)' }} />
      {options.map(o => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} onClick={() => { if (o.value !== value) { onChange(o.value); vib(5) } }}
          className={cx('relative z-[1] flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-ctl px-3 font-extrabold transition-colors duration-300', h, o.value === value ? 'text-tx' : 'text-tx3')}>
          {o.label}{o.n != null && <small className={cx('rounded-tag px-1.5 text-[11px] font-black tabular-nums', o.value === value ? 'bg-accsoft text-acctx' : 'bg-fill')}>{o.n}</small>}
        </button>
      ))}
    </div>
  )
}

/** 고르기: 유리 알약(은은한 색 테두리) → 누르면 그 자리에서 목록으로 늘어나요 */
export function Select<T extends string>({ value, onChange, options, className = '', label, wide }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: string }[]; className?: string; label?: string; wide?: boolean }) {
  const m = useMorph()
  const cur = options.find(o => o.value === value) || options[0]
  return (
    <>
      <button ref={m.ref} type="button" aria-haspopup="listbox" aria-label={label} onClick={() => m.open()}
        className={cx('rim-acc btn-glass flex h-10 items-center gap-2 rounded-btn pl-3.5 pr-2.5 text-[14px] font-bold text-tx', wide && 'w-full justify-between', className)}>
        {cur && cur.icon && <Ic n={cur.icon} s={16} className="text-acctx" />}<span className="truncate">{cur ? cur.label : ''}</span><Ic n="chevD" s={15} w={2.3} className="text-acctx" />
      </button>
      <Morph m={m} place="anchor" width={Math.max(200, wide ? 300 : 220)} dim={false} label={label}>
        <SelectList options={options} value={value} onPick={v => onChange(v as T)} />
      </Morph>
    </>
  )
}
function SelectList({ options, value, onPick }: { options: { value: string; label: string; icon?: string }[]; value: string; onPick: (v: string) => void }) {
  const close = useMorphClose()
  return <div role="listbox">{options.map((o, i) => (
    <button key={o.value} type="button" role="option" aria-selected={o.value === value} tabIndex={-1} style={{ ['--i' as string]: i }} onClick={() => { vib(5); close(); setTimeout(() => onPick(o.value), 120) }}
      className={cx('mi-row flex h-11 w-full items-center gap-3 rounded-btn px-3 text-left text-[15px] font-semibold outline-none hover:bg-fill focus-visible:bg-fill', o.value === value ? 'text-acctx' : 'text-tx')}>
      {o.icon && <Ic n={o.icon} s={18} />}<span className="flex-1 truncate">{o.label}</span>{o.value === value && <Ic n="check" s={17} w={2.4} className="ok-pop" />}
    </button>))}</div>
}

/** iOS 느낌 스위치 */
export function Switch({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; sub?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => { onChange(!checked); vib(6) }} className="flex w-full items-center gap-3 text-left">
      {(label || sub) && <span className="min-w-0 flex-1"><b className="block text-[15px] font-bold text-tx">{label}</b>{sub && <small className="block text-[12.5px] leading-snug text-tx2">{sub}</small>}</span>}
      <span className={cx('relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300', checked ? 'bg-acc' : 'bg-fill ring-1 ring-line')}>
        <span className="absolute top-[2px] size-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.25)] transition-[left] duration-300" style={{ left: checked ? 22 : 2, transitionTimingFunction: 'cubic-bezier(.3,1.4,.5,1)' }} />
      </span>
    </button>
  )
}

export function Range({ value, onChange, min = 0, max = 100, step = 1, label, show }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: ReactNode; show?: ReactNode }) {
  const p = ((value - min) / (max - min)) * 100
  return (
    <label className="block">
      {(label || show != null) && <span className="mb-1 flex items-center justify-between text-[13px] font-bold text-tx2"><span>{label}</span><b className="tabular-nums text-tx">{show}</b></span>}
      <input type="range" className="rng" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} style={{ ['--p' as string]: p + '%' }} />
    </label>
  )
}

/** 입력 칸 (모든 화면 같은 모양) */
export const FIELD = 'w-full rounded-btn bg-fill px-4 text-[16px] text-tx outline-none ring-1 ring-line transition-shadow placeholder:text-tx3 focus:ring-2 focus:ring-acctx/60'

/** 밀어서 확인 (유리 손잡이) */
export function SlideConfirm({ children, onConfirm, okLabel = '완료', busyLabel = '처리하는 중', disabled }: { children: ReactNode; onConfirm: () => Promise<void>; okLabel?: string; busyLabel?: string; disabled?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(0), [st, setSt] = useState<'idle' | 'drag' | 'busy' | 'ok'>('idle')
  const start = useRef(0), max = () => (box.current ? box.current.offsetWidth - 56 : 200)
  const go = async () => { setSt('busy'); setX(max()); vib(10); try { await onConfirm(); setSt('ok'); vib([10, 40, 16]) } catch { setSt('idle'); setX(0); vib([20, 40, 20]) } }
  return (
    <div ref={box} className={cx('relative h-14 select-none overflow-hidden rounded-[20px] bg-fill ring-1 ring-line', disabled && 'opacity-50')}>
      <span className="absolute inset-y-0 left-0 rounded-[20px] bg-accsoft" style={{ width: x + 56, transition: st === 'drag' ? 'none' : 'width .45s cubic-bezier(.3,1.3,.5,1)' }} />
      <span className={cx('pointer-events-none absolute inset-0 grid place-items-center pl-12 text-[15px] font-extrabold transition-opacity', st === 'ok' ? 'text-ok' : 'text-tx2')} style={{ opacity: st === 'drag' ? Math.max(.15, 1 - x / max()) : 1 }}>
        {st === 'busy' ? busyLabel : st === 'ok' ? okLabel : children}
      </span>
      <span role="slider" aria-valuenow={x} tabIndex={0} aria-label={typeof children === 'string' ? children : '밀어서 확인'}
        onKeyDown={e => { if (!disabled && st === 'idle' && (e.key === 'Enter' || e.key === ' ')) go() }}
        onPointerDown={e => { if (disabled || st === 'busy' || st === 'ok') return; (e.target as HTMLElement).setPointerCapture(e.pointerId); start.current = e.clientX - x; setSt('drag') }}
        onPointerMove={e => { if (st !== 'drag') return; setX(Math.max(0, Math.min(max(), e.clientX - start.current))) }}
        onPointerUp={() => { if (st !== 'drag') return; if (x > max() * 0.82) go(); else { setSt('idle'); setX(0) } }}
        className="btn-acc absolute left-1 top-1 grid h-12 w-12 place-items-center rounded-[16px] text-white" style={{ transform: `translateX(${x}px)`, transition: st === 'drag' ? 'none' : 'transform .45s cubic-bezier(.3,1.3,.5,1)', touchAction: 'none' }}>
        {st === 'busy' ? <Ic n="refresh" s={20} className="spin" /> : st === 'ok' ? <Ic n="check" s={22} w={2.6} className="ok-pop" /> : <Ic n="arrowR" s={21} w={2.3} />}
      </span>
    </div>
  )
}

/** 창 머리: 제목 · 설명 · 닫기 */
export function SheetHead({ title, sub, icon, right }: { title: ReactNode; sub?: ReactNode; icon?: ReactNode; right?: ReactNode }) {
  const close = useMorphClose()
  return (
    <div className="mb-4 flex items-start gap-3">
      {icon}
      <div className="min-w-0 flex-1 pt-0.5"><h2 className="text-[20px] font-black leading-tight tracking-[-0.02em] text-tx">{title}</h2>{sub && <p className="mt-1 text-[13.5px] leading-snug text-tx2">{sub}</p>}</div>
      {right}
      <button type="button" aria-label="닫기" onClick={close} className="ibtn sm bg-fill text-tx2"><Ic n="x" s={17} w={2.2} /></button>
    </div>
  )
}

/** 별점: 눌러도 되고 쓸어도 돼요. 별이 차례로 차오르고, 한 줄 말이 바뀌어요. */
const WORD = ['', '별로예요', '아쉬워요', '괜찮아요', '좋아요', '최고예요']
export function StarRate({ value, onRate, size = 30 }: { value: number; onRate: (n: number) => void; size?: number }) {
  const [hover, setHover] = useState(0), [said, setSaid] = useState(0)
  const box = useRef<HTMLDivElement>(null), drag = useRef(false)
  const at = (x: number) => { const b = box.current!.getBoundingClientRect(); return Math.max(1, Math.min(5, Math.ceil((x - b.left) / (b.width / 5)))) }
  const pick = (n: number) => {
    setHover(0); setSaid(n); onRate(n); vib(n >= 4 ? [6, 30, 10] : 8)
    const L = box.current?.querySelectorAll<HTMLElement>('.st-i') || []
    L.forEach((el, i) => { if (i < n && el.animate) el.animate([{ transform: 'scale(.55) rotate(-20deg)' }, { transform: 'scale(1.28) rotate(6deg)', offset: .55 }, { transform: 'none' }], { duration: 480, delay: i * 55, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }) })
    box.current?.querySelectorAll<HTMLElement>('.st-ring')[n - 1]?.animate?.([{ opacity: .9, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 600, delay: 200, easing: 'cubic-bezier(.16,1,.3,1)' })
  }
  const shown = hover || value
  return (
    <div className="flex items-center gap-2.5" onClick={e => e.stopPropagation()}>
      <div ref={box} role="radiogroup" aria-label="별점" className="flex shrink-0 touch-none select-none"
        onPointerDown={e => { e.stopPropagation(); drag.current = true; setHover(at(e.clientX)) }}
        onPointerMove={e => { if (!drag.current) return; const n = at(e.clientX); if (n !== hover) { setHover(n); vib(3) } }}
        onPointerUp={e => { e.stopPropagation(); if (!drag.current) return; drag.current = false; pick(at(e.clientX)) }}
        onPointerCancel={() => { drag.current = false; setHover(0) }}>
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} role="radio" aria-checked={value === n} aria-label={n + '점'} tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n) } }}
            className="relative grid shrink-0 place-items-center outline-none" style={{ width: size + 6, height: size + 6 }}>
            <span className="st-i grid place-items-center"><Ic n="star" s={size} w={1.6} fill={n <= shown} className={cx('transition-[color,transform] duration-200', n <= shown ? 'text-gold' : 'text-tx3', hover && n <= hover && 'scale-110')} /></span>
            <i aria-hidden className="st-ring" />
          </span>
        ))}
      </div>
      <span key={shown + ':' + said} className="st-word w-[4.6em] shrink-0 text-[14px] font-bold text-gold">{WORD[shown] || ''}</span>
    </div>
  )
}

export function UpVote({ on, n, disabled, onClick }: { on: boolean; n: number; disabled?: boolean; onClick: () => void }) {
  const [k, setK] = useState(0)
  return (
    <button type="button" aria-pressed={on} aria-label={'공감 ' + n} disabled={disabled} onClick={() => { if (!on) setK(Date.now()); vib(on ? 4 : 8); onClick() }}
      className={cx('press flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-btn py-1.5 text-[12px] font-black disabled:opacity-50', on ? 'btn-acc text-white' : 'bg-fill text-acctx')}>
      <Ic key={k} n="arrowUp" s={14} w={2.6} className={k ? 'uv-fly' : ''} />
      <span className="relative h-[16px] overflow-hidden tabular-nums"><span key={n} className="uv-n block">{n}</span></span>
    </button>
  )
}

/** 사진 고르기 (숨은 file input) */
export function pickFile(accept = 'image/*', multiple = false): Promise<File[]> {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => res([...(i.files || [])]); i.click() })
}

export function Toasts() {
  const t = useStore(s => s.toast)
  if (!t) return null
  return (
    <div key={t.id} role="status" className="toast pointer-events-none fixed inset-x-0 top-[calc(var(--sat)+10px)] z-[95] flex justify-center px-6">
      <div className={cx('glass flex max-w-[440px] items-center gap-2 rounded-btn px-4 py-3 text-[14px] font-bold', t.kind === 'err' ? 'text-bad' : 'text-tx')}>
        <Ic n={t.kind === 'err' ? 'info' : 'check'} s={17} w={2.3} className={t.kind === 'err' ? 'text-bad' : 'text-ok'} />{t.t}
      </div>
    </div>
  )
}
