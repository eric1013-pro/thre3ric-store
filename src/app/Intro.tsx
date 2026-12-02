// 인트로: 한 줄의 빛 → 거울처럼 마주 보는 두 E가 그 빛에서 짜여 E3가 되고 → 빛이 한 번 훑고 → THRE3RIC STORE
// 색은 팔레트(#021024 · #052659 · #5483B3 · #7DA0CA · #C1E8FF)만 써요. 누르면 건너뛰어요.
import { useEffect, useRef, useState } from 'react'
import { E3, STORE_ACCENT as A } from '@/brand/Wordmark'

// E3 조각: [모양, 자라나는 방향, 순서]
const PART: [string, number][] = [
  ['stem', 0], ['barL', 0], ['barL', 1], ['barL', 2],
  ['barR', 0], ['barR', 1], ['barR', 2], ['stem', 0],
]

export default function Intro({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false)
  const done = useRef(false)
  const finish = () => { if (done.current) return; done.current = true; setOut(true); setTimeout(onDone, 640) }
  useEffect(() => { const t = setTimeout(finish, 3000); return () => clearTimeout(t) }, [])
  return (
    <div className={'i3 fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-abyss' + (out ? ' out' : '')} onClick={finish} role="presentation">
      <span aria-hidden className="i3-halo absolute left-1/2 top-[44%] size-[120vmax] -translate-x-1/2 -translate-y-1/2 rounded-full" />
      <div className="i3-core relative flex w-[min(78vw,340px)] flex-col items-center" aria-hidden="true">
        <span className="i3-line absolute left-0 right-0 top-[calc(50%-0.5px)] h-px" />
        <svg className="i3-mark relative w-full overflow-visible" viewBox="-16 -16 228 132">
          <defs>
            <linearGradient id="i3f" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={A.hi} /><stop offset=".42" stopColor={A.mid} /><stop offset=".72" stopColor={A.lo} /><stop offset="1" stopColor={A.deep} />
            </linearGradient>
            <linearGradient id="i3s" x1="0" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse" gradientTransform="translate(-120 0) skewX(-18)">
              <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
              <animateTransform attributeName="gradientTransform" type="translate" from="-120 0" to="300 0" begin="1.25s" dur="1s" fill="freeze" calcMode="spline" keySplines=".45 0 .2 1" keyTimes="0;1" />
            </linearGradient>
            <filter id="i3g" x="-30%" y="-60%" width="160%" height="220%">
              <feGaussianBlur stdDeviation="9" result="b" /><feFlood floodColor={A.glow} floodOpacity=".85" /><feComposite in2="b" operator="in" result="gl" />
              <feMerge><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g className="i3-glow" filter="url(#i3g)">
            {E3.d.map((d, k) => <path key={k} d={d} fill="url(#i3f)" className={'i3-p i3-' + PART[k][0]} style={{ ['--k' as string]: PART[k][1] }} />)}
          </g>
          <g className="i3-shine">{E3.d.map((d, k) => <path key={k} d={d} fill="url(#i3s)" />)}</g>
        </svg>
        <p className="i3-word mt-[9%] whitespace-nowrap text-[clamp(15px,4.6vw,20px)] font-light uppercase text-white/85">
          THR<b className="i3-e3 font-semibold">E3</b>RIC
        </p>
        <p className="i3-sub mt-2 flex items-center gap-3 text-[11px] font-semibold uppercase text-mist">
          <i className="i3-rule h-px w-6" />STORE<i className="i3-rule h-px w-6" />
        </p>
      </div>
      <p className="i3-skip absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+22px)] text-center text-[12px] text-mist/50">눌러서 건너뛰기</p>
    </div>
  )
}
