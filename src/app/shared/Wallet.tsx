// THRE3RIC 트릭 코인(TC) 지갑: 잔액 · 충전(D-ot으로 바꾸기) · 쓴 기록
// TC는 THRE3RIC의 모든 작품에서 같이 쓰는 코인이에요. 앱을 사거나, 게임 안에서 아이템을 살 때 써요.
import { useState, type CSSProperties } from 'react'
import { act, getState, useStore } from '@/lib/store'
import { TC_PACKS, TC_RATE, ago, tcOf, type Work } from '@/lib/core'
import { openShop } from '@/lib/bridge'
import { Btn, Coin, Dot, SheetHead, SlideConfirm, cx, vib } from '../kit'
import { Ic } from '../icons'
import { Morph, useMorph, useMorphClose } from '../morph'
import { Count } from '../space/Stats'

/** 머리 옆 작은 잔액 칩 → 누르면 그 자리에서 지갑이 열려요 */
export function TcChip() {
  const me = useStore(s => s.me)
  const m = useMorph()
  return (
    <>
      <Btn v="navy" size="lg" label="트릭 코인 지갑" mref={m.ref} className="!h-11 gap-1.5 !pl-2.5 !pr-3 text-[14px] font-black" onClick={() => { vib(5); m.open() }} icon={<Coin size={20} />}><Count n={tcOf(me)} /></Btn>
      <Morph m={m} place="anchor" width={330} dim={false} label="트릭 코인 지갑"><Wallet /></Morph>
    </>
  )
}

export function Wallet({ need, onDone }: { need?: number; onDone?: () => void }) {
  const me = useStore(s => s.me)
  const close = useMorphClose()
  const tc = tcOf(me), dot = (me && me.coins) || 0
  const [busy, setBusy] = useState<number | null>(null), [pop, setPop] = useState(0)
  const log = (me && me.tcLog) || []
  const buy = async (i: number) => {
    if (busy != null) return; setBusy(i); const ok = await act.charge(TC_PACKS[i]); setBusy(null)
    if (ok) { setPop(Date.now()); vib([6, 30, 10]); if (onDone && need != null && tcOf(getState().me) >= need) onDone() }
  }
  return (
    <div className="p-1">
      {!need && <div className="tc-hero relative overflow-hidden rounded-[18px] p-4">
        <span className="relative flex items-center gap-1.5 text-[12px] font-extrabold tracking-[0.08em] text-white/80">THRE3RIC TRICK COIN</span>
        <b key={pop} className={cx('relative mt-1 flex items-center gap-2 text-[34px] font-black leading-none tracking-[-0.03em] text-white', pop && 'tc-bump')}><Coin size={30} /><Count n={tc} /></b>
        <small className="relative mt-2 block text-[12px] font-semibold text-white/75">THRE3RIC 작품 어디서나 · 앱 구매 · 게임 안 아이템</small>
      </div>}
      <div className="mt-3 flex items-center justify-between px-1 text-[12.5px] font-bold text-tx2">
        <span>D-ot으로 충전 · {TC_RATE} D-ot = 1 TC</span>
        <span className="flex items-center gap-1 text-tx"><Dot size={14} />{dot.toLocaleString()}</span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {TC_PACKS.map((p, i) => {
          const can = dot >= p.dot
          return (
            <button key={i} type="button" disabled={!can || busy != null} onClick={() => buy(i)} className={cx('press rise relative flex flex-col items-start rounded-[14px] p-3 text-left ring-1 transition-opacity', can ? 'bg-fill ring-line' : 'bg-fill opacity-45 ring-transparent')} style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
              {p.bonus && <span className="absolute right-2 top-2 rounded-[6px] bg-acc px-1.5 py-px text-[10px] font-black text-white">+{p.bonus} 덤</span>}
              <b className="flex items-center gap-1 text-[18px] font-black text-tx"><Coin size={18} />{p.tc}</b>
              <small className="mt-0.5 flex items-center gap-1 text-[12px] font-bold text-tx2">{busy === i ? '바꾸는 중…' : <><Dot size={12} />{p.dot.toLocaleString()}</>}</small>
            </button>
          )
        })}
      </div>
      {dot < TC_PACKS[0].dot && <Btn v="soft" size="md" className="mt-2 w-full" icon={<Dot size={15} />} onClick={openShop}>DKO에서 D-ot 충전하기</Btn>}
      {!need && log.length > 0 && (
        <div className="mt-3">
          <b className="px-1 text-[12.5px] font-extrabold text-tx2">최근 기록</b>
          <div className="mt-1.5 max-h-[168px] overflow-y-auto rounded-[14px] bg-fill">
            {log.slice(0, 12).map((x, i) => (
              <div key={i} className="flex items-center gap-2.5 border-b border-line px-3 py-2 last:border-0">
                <span className={cx('grid size-7 shrink-0 place-items-center rounded-[8px]', x.n > 0 ? 'bg-ok/15 text-ok' : 'bg-accsoft text-acctx')}><Ic n={x.n > 0 ? 'plus' : 'bag'} s={14} w={2.4} /></span>
                <span className="min-w-0 flex-1"><b className="block truncate text-[13px] font-bold text-tx">{x.t}</b><small className="text-[11px] text-tx3">{ago(x.at)}</small></span>
                <b className={cx('text-[13.5px] font-black tabular-nums', x.n > 0 ? 'text-ok' : 'text-tx')}>{x.n > 0 ? '+' : ''}{x.n}</b>
              </div>
            ))}
          </div>
        </div>
      )}
      {!need && <Btn v="fill" size="md" className="mt-3 w-full" onClick={close}>닫기</Btn>}
    </div>
  )
}

/** 게임 안 결제 확인: 게임이 보낸 요청(아이템 · 값)을 보여 주고, 밀어서 결제해요 */
export function PaySheet({ w, item, n, onResult }: { w: Work; item: string; n: number; onResult: (ok: boolean) => void }) {
  const me = useStore(s => s.me)
  const close = useMorphClose()
  const tc = tcOf(me), short = tc < n
  const [charge, setCharge] = useState(false)
  return (
    <div>
      <SheetHead title={item || '아이템'} sub={w.title + '에서 트릭 코인 결제를 요청했어요.'} icon={<span className="grid size-[52px] place-items-center rounded-[16px] bg-accsoft"><Coin size={32} /></span>} />
      <div className="flex items-center justify-between rounded-[14px] bg-fill px-4 py-3 text-[14px]"><span className="text-tx2">내 트릭 코인</span><b className={cx('flex items-center gap-1.5 tabular-nums', short ? 'text-bad' : 'text-tx')}><Coin size={16} />{tc.toLocaleString()} → {Math.max(0, tc - n).toLocaleString()}</b></div>
      {short && !charge && <Btn v="soft" className="mt-3 w-full" icon={<Coin size={16} />} onClick={() => setCharge(true)}>{n - tc} TC 모자라요 · 충전하기</Btn>}
      {short && charge && <div className="swap-in"><Wallet need={n} onDone={() => setCharge(false)} /></div>}
      {!short && <div className="mt-4"><SlidePay n={n} onPay={async () => { const ok = await act.pay(w, n, item); onResult(!!ok); if (ok) setTimeout(close, 650) }} /></div>}
      <Btn v="fill" size="md" className="mt-3 w-full" onClick={() => { onResult(false); close() }}>취소</Btn>
    </div>
  )
}
function SlidePay({ n, onPay }: { n: number; onPay: () => Promise<void> }) {
  return <SlideConfirm okLabel="결제 완료" busyLabel="결제하는 중" onConfirm={onPay}>{'밀어서 ' + n + ' TC 결제'}</SlideConfirm>
}
