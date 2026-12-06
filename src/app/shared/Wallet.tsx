// THRE3RIC WALLET: 재화 셋을 한곳에서 — THRE3RIC COIN(가장 위) · DKO D-ot · TRICK 포인트
//  - THRE3RIC COIN: 입금 충전 요청(운영진 확인) · D-ot으로 바꾸기(한쪽으로만)
//  - D-ot: THRE3RIC COIN에서 바꿔 받아요 (D-ot으로 THRE3RIC COIN을 살 수는 없어요)
//  - TRICK 포인트: 작품을 하며 쌓여요 → TRICK REWARD 상점에서 상품으로
// 위에 큰 카드 하나, 아래 작은 카드 둘. 작은 카드를 누르면 그 카드가 위로 올라와요.
import { useRef, useState, type ReactNode } from 'react'
import { act, useStore } from '@/lib/store'
import { ago, day, dotOf, rwOf, tcOf, tierOf, won, type Order, type TcPack, type Work } from '@/lib/core'
import { Btn, Coin, Dot, FIELD, Pt, SheetHead, SlideConfirm, cx, vib } from '../kit'
import { Ic } from '../icons'
import { useMorphClose } from '../morph'
import { rectOf, useNav } from '../nav'
import PageHead from '../pages/PageHead'
import { Count } from '../space/Stats'

export type WTab = 'tc' | 'dot' | 'pt'

/** 머리의 지갑 칩: 누르면 그 자리에서 THRE3RIC WALLET이 펼쳐져요 */
export function TcChip() {
  const me = useStore(s => s.me)
  const nav = useNav()
  return (
    <Btn v="navy" size="lg" label="THRE3RIC WALLET" className="!h-11 gap-1.5 !pl-2.5 !pr-3 text-[14px] font-black" onClick={(e: any) => { vib(5); nav.push({ k: 'wallet', fr: rectOf(e.currentTarget) } as any) }} icon={<Coin size={20} />}><Count n={tcOf(me)} /></Btn>
  )
}

const CARD: Record<WTab, { l: string; s: string; bg: string; ink: string; glyph: (n: number) => ReactNode }> = {
  tc: { l: 'THRE3RIC COIN', s: '가장 위 재화 · 모든 THRE3RIC 작품에서', bg: 'linear-gradient(135deg,#1F8BFF 0%,#0D3E7C 52%,#071A3A 100%)', ink: '#B9DEFF', glyph: n => <Coin size={n} /> },
  dot: { l: 'DKO D-ot', s: 'DKO에서 쓰는 재화', bg: 'linear-gradient(135deg,#FFB547 0%,#E0631A 50%,#5A2108 100%)', ink: '#FFE3B8', glyph: n => <Dot size={n} /> },
  pt: { l: 'TRICK 포인트', s: '작품을 하며 쌓여요 · 상품으로 교환', bg: 'linear-gradient(135deg,#7FB8FF 0%,#3D63F0 48%,#16207A 100%)', ink: '#D6E6FF', glyph: n => <Pt size={n} /> },
}

export default function WalletPage({ tab = 'tc' }: { tab?: WTab }) {
  const me = useStore(s => s.me)
  const sc = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<WTab>(tab)
  const val = (k: WTab) => k === 'tc' ? tcOf(me) : k === 'dot' ? dotOf(me) : rwOf(me).pts
  const others = (['tc', 'dot', 'pt'] as WTab[]).filter(k => k !== sel)
  return (
    <div ref={sc} className="pg wallet-bg h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title="THRE3RIC WALLET" at={70} />
      <div className="px-5 pt-[calc(var(--sat)+60px)]">
        <p className="text-[11.5px] font-black tracking-[0.22em] text-tx3">THRE3RIC</p>
        <h1 className="-mt-0.5 text-[30px] font-black tracking-[-0.03em] text-tx">WALLET</h1>
        <BigCard key={sel} k={sel} n={val(sel)} />
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {others.map(k => (
            <button key={k} type="button" onClick={() => { setSel(k); vib(6) }} className="w-mini press relative h-[78px] overflow-hidden rounded-[22px] p-3 text-left" style={{ background: CARD[k].bg }}>
              <span className="absolute -right-3 -top-3 opacity-25">{CARD[k].glyph(64)}</span>
              <small className="relative block text-[11px] font-black tracking-[0.06em]" style={{ color: CARD[k].ink }}>{CARD[k].l}</small>
              <b className="relative mt-1 flex items-center gap-1.5 text-[20px] font-black tabular-nums text-white">{CARD[k].glyph(18)}<Count n={val(k)} /></b>
            </button>
          ))}
        </div>
        <div key={'p' + sel} className="swap-in mt-5">{sel === 'tc' ? <TcPanel /> : sel === 'dot' ? <DotPanel go={() => setSel('tc')} /> : <PtPanel />}</div>
      </div>
      <div className="h-[calc(var(--sab)+110px)]" />
    </div>
  )
}

function BigCard({ k, n }: { k: WTab; n: number }) {
  const me = useStore(s => s.me)
  const C = CARD[k]
  const T = tierOf(rwOf(me).all)
  return (
    <div className="w-big relative mt-4 h-[200px] overflow-hidden rounded-[28px] p-5" style={{ background: C.bg }}>
      <span aria-hidden className="w-drift absolute inset-0" />
      <span aria-hidden className="absolute -right-8 -top-10 rotate-[14deg] opacity-[.22]">{C.glyph(190)}</span>
      <span aria-hidden className="absolute -bottom-16 -left-10 size-44 rounded-[48px] border border-white/15" />
      <div className="relative flex items-center justify-between"><span className="text-[12.5px] font-black tracking-[0.14em]" style={{ color: C.ink }}>{C.l}</span>{k === 'pt' && <span className="rounded-[8px] px-2 py-0.5 text-[11px] font-black text-[#14161C]" style={{ background: T.cur.c }}>{T.cur.l}</span>}{k === 'tc' && <span className="rounded-[8px] bg-white/15 px-2 py-0.5 text-[10.5px] font-black text-white">TOP</span>}</div>
      <b className="relative mt-5 flex items-center gap-2.5 text-[44px] font-black leading-none tracking-[-0.04em] text-white">{C.glyph(40)}<Count n={n} />{k === 'pt' && <small className="text-[18px] font-extrabold text-white/70">P</small>}</b>
      <p className="relative mt-3 text-[12.5px] font-semibold" style={{ color: C.ink }}>{C.s}</p>
      {k === 'pt' && T.next && <div className="relative mt-2 h-[5px] overflow-hidden rounded-[3px] bg-white/15"><i className="bar block h-full rounded-[3px]" style={{ width: Math.round(T.k * 100) + '%', background: T.cur.c }} /></div>}
    </div>
  )
}

/* ── THRE3RIC COIN: 충전 요청 · D-ot으로 바꾸기 · 기록 ── */
function TcPanel() {
  const me = useStore(s => s.me), orders = useStore(s => s.orders), uid = useStore(s => s.uid), rate = useStore(s => s.cfg.tc.dotRate)
  const [v, setV] = useState<'none' | 'charge' | 'dot'>('none')
  const mine = orders.filter(o => o.kind === 't3tc' && o.uid === uid)
  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <Tile on={v === 'charge'} ic={<Ic n="plus" s={20} w={2.4} />} t="충전 요청" s="입금 → 운영진 확인" onClick={() => setV(v === 'charge' ? 'none' : 'charge')} />
        <Tile on={v === 'dot'} ic={<Dot size={20} />} t="D-ot으로 바꾸기" s={'1 TC = ' + rate + ' D-ot'} onClick={() => setV(v === 'dot' ? 'none' : 'dot')} />
      </div>
      {v === 'charge' && <div className="swap-in mt-3"><ChargeFlow /></div>}
      {v === 'dot' && <div className="swap-in mt-3"><ToDot /></div>}
      {mine.length > 0 && <Section t="충전 요청">{mine.slice(0, 6).map(o => <ChargeRow key={o.id} o={o} />)}</Section>}
      <History L={(me && me.tcLog) || []} glyph={<Coin size={14} />} />
    </>
  )
}
function Tile({ on, ic, t, s, onClick }: { on: boolean; ic: ReactNode; t: string; s: string; onClick: () => void }) {
  return (
    <button type="button" onClick={() => { vib(5); onClick() }} className={cx('press card flex items-center gap-3 rounded-[20px] p-3.5 text-left transition-shadow duration-300', on && 'ring-2 ring-acc')}>
      <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-accsoft text-acctx">{ic}</span>
      <span className="min-w-0"><b className="block text-[14.5px] font-extrabold text-tx">{t}</b><small className="block truncate text-[11.5px] text-tx2">{s}</small></span>
    </button>
  )
}
/** 충전 요청: 묶음 고르기 → 입금자명 → 요청 → 입금 안내 */
export function ChargeFlow() {
  const cfg = useStore(s => s.cfg), me = useStore(s => s.me)
  const [i, setI] = useState(1), [dep, setDep] = useState((me && me.nick) || ''), [busy, setBusy] = useState(false), [done, setDone] = useState<{ code: string; p: TcPack } | null>(null)
  const P = cfg.tc.packs
  if (done) return (
    <div className="card swap-in rounded-[22px] p-4">
      <p className="flex items-center gap-2 text-[15px] font-black text-ok"><Ic n="check" s={18} w={2.8} />충전 요청을 보냈어요</p>
      <p className="mt-1 text-[13px] leading-relaxed text-tx2">아래로 입금하면 운영진이 확인하고 넣어 드려요. 입금자명을 꼭 맞춰 주세요.</p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 rounded-[14px] bg-fill p-3 text-[13.5px]">
        <dt className="text-tx2">입금 계좌</dt><dd className="font-bold text-tx">{cfg.tc.bank || '운영진에게 물어봐 주세요'}</dd>
        <dt className="text-tx2">금액</dt><dd className="font-bold text-tx">{won(done.p.won)}</dd>
        <dt className="text-tx2">입금자명</dt><dd className="font-bold text-tx">{dep}</dd>
        <dt className="text-tx2">주문번호</dt><dd className="font-mono font-bold text-tx">{done.code}</dd>
      </dl>
      <Btn v="fill" size="md" className="mt-3 w-full" icon={<Ic n="copy" s={15} />} onClick={() => { navigator.clipboard?.writeText((cfg.tc.bank || '') + ' ' + done.p.won + '원 ' + dep).catch(() => {}); vib(6) }}>계좌 · 금액 복사</Btn>
    </div>
  )
  return (
    <div className="card rounded-[22px] p-3.5">
      <div className="grid grid-cols-2 gap-2">
        {P.map((p, k) => (
          <button key={k} type="button" onClick={() => { setI(k); vib(4) }} className={cx('press relative flex flex-col items-start rounded-[16px] p-3 text-left ring-1 transition-colors duration-200', i === k ? 'bg-accsoft ring-acc' : 'bg-fill ring-line')}>
            {p.bonus ? <span className="absolute right-2 top-2 rounded-[6px] bg-acc px-1.5 py-px text-[10px] font-black text-white">+{p.bonus}</span> : null}
            <b className="flex items-center gap-1.5 text-[18px] font-black text-tx"><Coin size={18} />{(p.tc + (p.bonus || 0)).toLocaleString()}</b>
            <small className="mt-0.5 text-[12.5px] font-bold text-tx2">{won(p.won)}</small>
          </button>
        ))}
      </div>
      <label className="mt-3 flex items-center gap-2 text-[13px] font-bold text-tx2">입금자명<input value={dep} onChange={e => setDep(e.target.value.slice(0, 20))} className={FIELD + ' h-10 flex-1 px-3 text-[14.5px]'} /></label>
      <Btn v="acc" className="mt-3 w-full" disabled={busy || !dep.trim()} icon={<Coin size={17} />} onClick={async () => { const p = P[Math.min(i, P.length - 1)]; setBusy(true); const code = await act.chargeReq(p, dep.trim()); setBusy(false); if (code) { setDone({ code, p }); vib([6, 24, 10]) } }}>{busy ? '보내는 중' : won(P[Math.min(i, P.length - 1)].won) + ' 충전 요청'}</Btn>
      <p className="mt-2 text-[11.5px] leading-relaxed text-tx3">D-ot으로는 THRE3RIC COIN을 살 수 없어요. 입금이 확인되면 알림으로 알려 드려요.</p>
    </div>
  )
}
function ChargeRow({ o }: { o: Order }) {
  const [busy, setBusy] = useState(false)
  const st = o.status === 'done' ? ['넣었어요', 'text-ok bg-ok/12'] : o.status === 'reject' ? ['거절됐어요', 'text-bad bg-bad/12'] : ['입금 확인 중', 'text-[#F5C04A] bg-[#F5C04A]/14']
  return (
    <div className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
      <Coin size={28} />
      <span className="min-w-0 flex-1"><b className="block text-[14px] font-bold text-tx">{(o.tc || 0).toLocaleString()} TC · {won(o.won || 0)}</b><small className="text-[11.5px] text-tx3">{o.code} · {ago(o.createdAt)}{o.why ? ' · ' + o.why : ''}</small></span>
      <span className={cx('rounded-[8px] px-2 py-0.5 text-[11px] font-black', st[1])}>{st[0]}</span>
      {o.status === 'pending' && <button type="button" disabled={busy} onClick={async () => { setBusy(true); await act.cancelOrder(o); setBusy(false) }} className="press text-[12px] font-bold text-tx3">취소</button>}
    </div>
  )
}
/** THRE3RIC COIN → D-ot */
function ToDot() {
  const me = useStore(s => s.me), r = useStore(s => s.cfg.tc.dotRate) || 10
  const have = tcOf(me)
  const [n, setN] = useState(Math.min(10, have))
  const set = (x: number) => { setN(Math.max(0, Math.min(have, Math.round(x)))); vib(3) }
  return (
    <div className="card rounded-[22px] p-4">
      <div className="flex items-center justify-between gap-3">
        <button type="button" aria-label="줄이기" onClick={() => set(n - 10)} className="press grid size-11 place-items-center rounded-[14px] bg-fill text-tx"><Ic n="minus" s={18} w={2.6} /></button>
        <span className="text-center"><b className="flex items-center justify-center gap-1.5 text-[30px] font-black tabular-nums text-tx"><Coin size={26} />{n.toLocaleString()}</b><small className="flex items-center justify-center gap-1 text-[13px] font-bold text-tx2"><Ic n="arrowDown" s={13} />D-ot <Dot size={14} />{(n * r).toLocaleString()}</small></span>
        <button type="button" aria-label="늘리기" onClick={() => set(n + 10)} className="press grid size-11 place-items-center rounded-[14px] bg-fill text-tx"><Ic n="plus" s={18} w={2.6} /></button>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">{[10, 50, 100].map(x => <button key={x} type="button" onClick={() => set(x)} className="press h-9 rounded-[11px] bg-fill text-[13px] font-bold text-tx2">{x}</button>)}<button type="button" onClick={() => set(have)} className="press h-9 rounded-[11px] bg-fill text-[13px] font-bold text-tx2">전부</button></div>
      <div className="mt-3">{n > 0 ? <SlideConfirm okLabel="바꿨어요" busyLabel="바꾸는 중" onConfirm={async () => { await act.toDot(n) }}>{'밀어서 D-ot ' + (n * r).toLocaleString() + '개로'}</SlideConfirm> : <p className="py-2 text-center text-[13px] text-tx3">바꿀 THRE3RIC COIN이 없어요</p>}</div>
      <p className="mt-2 text-[11.5px] text-tx3">한쪽으로만 바뀌어요. D-ot은 THRE3RIC COIN으로 되돌릴 수 없어요.</p>
    </div>
  )
}

function DotPanel({ go }: { go: () => void }) {
  const me = useStore(s => s.me), r = useStore(s => s.cfg.tc.dotRate) || 10
  const L = ((me && me.tcLog) || []).filter(x => /D-ot/.test(x.t))
  return (
    <>
      <div className="card rounded-[22px] p-4 text-[13.5px] leading-relaxed text-tx2">
        <b className="block text-[15px] text-tx">DKO의 재화예요</b>
        THRE3RIC COIN 1개를 D-ot {r}개로 바꿔 받아요. D-ot은 DKO 앱에서 써요.
        <Btn v="acc" size="md" className="mt-3 w-full" icon={<Coin size={16} />} onClick={go}>THRE3RIC COIN에서 바꾸기</Btn>
      </div>
      {L.length > 0 && <Section t="바꾼 기록">{L.slice(0, 10).map((x, i) => <LogRow key={i} x={{ ...x, n: Math.abs(x.n) * r }} glyph={<Dot size={14} />} plus />)}</Section>}
    </>
  )
}

function PtPanel() {
  const me = useStore(s => s.me), rate = useStore(s => s.cfg.rw.rate)
  const nav = useNav()
  const T = tierOf(rwOf(me).all)
  const d = me && me.rwDay && me.rwDay.d === day() ? me.rwDay.n : 0
  return (
    <>
      <button type="button" onClick={e => nav.push({ k: 'reward', fr: rectOf(e.currentTarget) } as any)} className="rw-entry press relative w-full overflow-hidden rounded-[22px] p-4 text-left">
        <span className="relative block text-[11px] font-black tracking-[0.18em] text-white/75">PLAY · EARN · REDEEM</span>
        <b className="relative mt-0.5 block text-[22px] font-black italic tracking-[-0.02em] text-white">TRICK REWARD 상점</b>
        <small className="relative text-[12.5px] font-semibold text-white/80">모은 포인트로 상품을 받아요</small>
        <Ic n="chevR" s={22} w={2.6} className="absolute right-4 top-1/2 -translate-y-1/2 text-white" />
      </button>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <div className="card rounded-[20px] p-3.5"><small className="text-[11.5px] font-bold text-tx2">오늘 모은 포인트</small><b className="mt-1 block text-[20px] font-black tabular-nums text-tx">{d.toLocaleString()}<small className="text-[12px] text-tx3"> / {rate.day.toLocaleString()}</small></b></div>
        <div className="card rounded-[20px] p-3.5"><small className="text-[11.5px] font-bold text-tx2">지금까지 · {T.cur.l}</small><b className="mt-1 block text-[20px] font-black tabular-nums text-tx">{rwOf(me).all.toLocaleString()}</b>{T.next && <small className="text-[11px] text-tx3">{T.next.l}까지 {(T.next.at - rwOf(me).all).toLocaleString()}P</small>}</div>
      </div>
      <p className="mt-2 px-1 text-[12px] leading-relaxed text-tx3">남의 작품을 하루 처음 열면 +{rate.first}P, 작품이 주는 업적 보상은 작품 하나에서 하루 {rate.work.toLocaleString()}P까지 쌓여요.</p>
      <History L={(me && me.rwLog) || []} glyph={<Pt size={14} />} />
    </>
  )
}

function Section({ t, children }: { t: string; children: ReactNode }) {
  return <section className="mt-5"><h3 className="mb-1.5 px-1 text-[13px] font-extrabold text-tx2">{t}</h3><div className="card rounded-[20px] px-3.5">{children}</div></section>
}
function History({ L, glyph }: { L: { at: number; n: number; t: string }[]; glyph: ReactNode }) {
  if (!L.length) return null
  return <Section t="최근 기록">{L.slice(0, 14).map((x, i) => <LogRow key={i} x={x} glyph={glyph} />)}</Section>
}
function LogRow({ x, glyph, plus }: { x: { at: number; n: number; t: string }; glyph: ReactNode; plus?: boolean }) {
  const up = plus || x.n > 0
  return (
    <div className="flex items-center gap-2.5 border-b border-line py-2.5 last:border-0">
      <span className={cx('grid size-8 shrink-0 place-items-center rounded-[10px]', up ? 'bg-ok/12 text-ok' : 'bg-accsoft text-acctx')}>{up ? <Ic n="plus" s={14} w={2.6} /> : <Ic n="bag" s={14} />}</span>
      <span className="min-w-0 flex-1"><b className="block truncate text-[13.5px] font-bold text-tx">{x.t}</b><small className="text-[11px] text-tx3">{ago(x.at)}</small></span>
      <b className={cx('flex items-center gap-1 text-[14px] font-black tabular-nums', up ? 'text-ok' : 'text-tx')}>{glyph}{up ? '+' : ''}{(plus ? Math.abs(x.n) : x.n).toLocaleString()}</b>
    </div>
  )
}

/** 코인이 모자랄 때: 지갑에서 충전 요청하러 가기 (창 안에서) */
export function ShortTc({ need }: { need: number }) {
  const me = useStore(s => s.me)
  const nav = useNav(), close = useMorphClose()
  const n = need - tcOf(me)
  return <Btn v="soft" className="w-full" icon={<Coin size={16} />} onClick={() => { close(); setTimeout(() => nav.push({ k: 'wallet', tab: 'tc' } as any), 380) }}>{n.toLocaleString()} TC 모자라요 · 지갑에서 충전 요청</Btn>
}

/** 게임 안 결제 확인: 게임이 보낸 요청(아이템 · 값)을 보여 주고, 밀어서 결제해요 */
export function PaySheet({ w, item, n, onResult }: { w: Work; item: string; n: number; onResult: (ok: boolean) => void }) {
  const me = useStore(s => s.me)
  const close = useMorphClose()
  const tc = tcOf(me), short = tc < n
  return (
    <div>
      <SheetHead title={item || '아이템'} sub={w.title + '에서 THRE3RIC COIN 결제를 요청했어요.'} icon={<span className="grid size-[52px] place-items-center rounded-[16px] bg-accsoft"><Coin size={32} /></span>} />
      <div className="flex items-center justify-between rounded-[14px] bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 THRE3RIC COIN</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Coin size={16} />{tc.toLocaleString()} → {Math.max(0, tc - n).toLocaleString()}</b></div>
      <div className="mt-4">{short ? <ShortTc need={n} /> : <SlideConfirm okLabel="결제 완료" busyLabel="결제하는 중" onConfirm={async () => { const ok = await act.pay(w, n, item); onResult(!!ok); if (ok) setTimeout(close, 650) }}>{'밀어서 ' + n + ' TC 결제'}</SlideConfirm>}</div>
      <Btn v="fill" size="md" className="mt-3 w-full" onClick={() => { onResult(false); close() }}>취소</Btn>
    </div>
  )
}
