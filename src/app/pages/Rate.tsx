// 별점 · 피드백 손맛
//  StarRate: 눌러도 되고 손가락으로 쓸어도 돼요. 별이 차례로 차오르고, 한 줄 말이 바뀌어요.
//  UpVote: ▲가 위로 튀고 숫자가 굴러 올라가요.
//  Leaving: 지울 때 카드가 접히며 사라져요.
import { useRef, useState, type ReactNode } from 'react'
import { Star } from 'lucide-react'
import { cx } from '../ui'

const WORD = ['', '별로예요', '아쉬워요', '괜찮아요', '좋아요', '최고예요']

export function StarRate({ value, onRate, size = 30 }: { value: number; onRate: (n: number) => void; size?: number }) {
  const [hover, setHover] = useState(0)
  const [burst, setBurst] = useState<{ n: number; id: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const at = (x: number) => { const b = box.current!.getBoundingClientRect(); return Math.max(1, Math.min(5, Math.ceil((x - b.left) / (b.width / 5)))) }
  const pick = (n: number) => { onRate(n); setBurst({ n, id: Date.now() }); setHover(0); navigator.vibrate?.(n >= 4 ? [6, 30, 10] : 8) }
  const shown = hover || value
  return (
    <div className="flex items-center gap-3">
      <div ref={box} role="radiogroup" aria-label="별점" className="flex touch-none select-none"
        onPointerDown={e => { (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); setHover(at(e.clientX)) }}
        onPointerMove={e => { if (e.buttons || e.pointerType === 'touch') { const n = at(e.clientX); if (n !== hover) { setHover(n); navigator.vibrate?.(3) } } }}
        onPointerUp={e => pick(at(e.clientX))} onPointerLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} role="radio" aria-checked={value === n} aria-label={n + '점'} tabIndex={0}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n) } }}
            className="relative grid place-items-center px-[3px] outline-none" style={{ width: size + 8, height: size + 8 }}>
            <span key={burst && n <= burst.n ? burst.id : 0} className={cx('st-i grid place-items-center', burst && n <= burst.n && 'st-pop')} style={{ ['--n' as string]: n }}>
              <Star size={size} strokeWidth={1.8} className={cx('transition-[color,fill,transform] duration-200', n <= shown ? 'fill-[#FFD36B] text-[#FFD36B]' : 'text-mist/45', hover && n <= hover && 'scale-110')} />
            </span>
            {burst && n === burst.n && <i key={burst.id} aria-hidden className="st-ring" />}
          </span>
        ))}
      </div>
      <span key={shown} className="st-word min-w-[4.5em] text-[14px] font-bold text-[#FFD36B]">{WORD[shown] || ''}</span>
    </div>
  )
}

export function UpVote({ on, n, disabled, onClick }: { on: boolean; n: number; disabled?: boolean; onClick: () => void }) {
  const [k, setK] = useState(0)
  return (
    <button type="button" aria-pressed={on} aria-label={'공감 ' + n} disabled={disabled} onClick={() => { if (!on) setK(Date.now()); navigator.vibrate?.(on ? 4 : 8); onClick() }}
      className={cx('press flex w-11 shrink-0 flex-col items-center overflow-hidden rounded-btn py-1.5 text-[12px] font-black transition-colors duration-300 disabled:opacity-50', on ? 'bg-ice text-deep' : 'bg-white/[0.07] text-ice')}>
      <svg key={k} width="14" height="12" viewBox="0 0 14 12" className={k ? 'uv-fly' : ''} aria-hidden><path d="M7 1.2 12.6 10.6H1.4Z" fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth="1.6" /></svg>
      <span className="relative h-[16px] overflow-hidden tabular-nums"><span key={n} className="uv-n block">{n}</span></span>
    </button>
  )
}

/** 지울 때 접히며 사라지는 카드 */
export function Leaving({ gone, children, className = '' }: { gone: boolean; children: ReactNode; className?: string }) {
  return <div className={cx('lv-wrap', gone && 'gone')}><div className={cx('lv-in', className)}>{children}</div></div>
}
