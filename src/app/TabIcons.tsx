// 아래 탭 바 아이콘 (직접 그림)
// 꺼짐: 가는 선 / 켜짐: 꽉 찬 모양 + 안쪽 무늬는 렌즈 색으로 파냄(SF Symbols의 .fill 느낌)
// 켜질 때 아이콘마다 작은 동작이 하나씩 있어요: 나침반 바늘이 돌고, 칸이 마름모로 돌고, 버튼이 눌리고, 렌즈가 기울고, 사람이 고개를 까딱해요.
import type { Tab } from './nav'

const CUT = '#2B5C9A' // 탭 바 렌즈(고른 칸) 색 — 켜진 아이콘의 안쪽 무늬
const SQ = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`

export function TabIcon({ k, on }: { k: Tab; on: boolean }) {
  const common = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'ti ti-' + k + (on ? ' on' : '') }
  if (k === 'today') return ( // 발견: 스쿼클 나침반
    <svg {...common}>
      <path d={SQ(2.8, 2.8, 18.4, 18.4, 6.4)} fill={on ? 'currentColor' : 'none'} />
      <g className="ti-needle">
        <path d="M15.6 8.4 13.2 13.2 10.8 10.8Z" fill={on ? CUT : 'currentColor'} stroke={on ? CUT : 'currentColor'} strokeWidth={1.2} />
        <path d="M8.4 15.6 10.8 10.8 13.2 13.2Z" fill={on ? CUT : 'none'} fillOpacity={on ? 0.45 : 0} stroke={on ? CUT : 'currentColor'} strokeWidth={1.2} />
      </g>
    </svg>
  )
  if (k === 'apps') return ( // 앱: 네 칸 · 켜지면 한 칸이 마름모로
    <svg {...common}>
      {[[3.4, 3.4], [3.4, 13.6], [13.6, 13.6]].map(([x, y]) => <path key={x + '' + y} d={SQ(x, y, 7, 7, 2.3)} fill={on ? 'currentColor' : 'none'} />)}
      <path className="ti-turn" d={SQ(13.6, 3.4, 7, 7, 2.3)} fill={on ? 'currentColor' : 'none'} />
    </svg>
  )
  if (k === 'games') return ( // 게임: 패드
    <svg {...common}>
      <path d="M7.7 6.4h8.6c2.7 0 4.3 2 4.7 4.7l.6 4.1c.35 2.3-2 3.7-3.7 2.3l-2.6-2.1H8.7l-2.6 2.1c-1.7 1.4-4.05 0-3.7-2.3l.6-4.1c.4-2.7 2-4.7 4.7-4.7z" fill={on ? 'currentColor' : 'none'} />
      <path d="M8.1 9.4v3.8M6.2 11.3H10" stroke={on ? CUT : 'currentColor'} strokeWidth={1.9} />
      <path className="ti-btn" d={SQ(14.5, 9, 2.3, 2.3, 0.8)} fill={on ? CUT : 'currentColor'} stroke="none" />
      <path className="ti-btn2" d={SQ(16.7, 11.5, 2.3, 2.3, 0.8)} fill={on ? CUT : 'currentColor'} stroke="none" />
    </svg>
  )
  if (k === 'search') return ( // 검색: 렌즈 + 손잡이, 켜지면 렌즈에 빛
    <svg {...common}>
      <g className="ti-lens">
        <circle cx="10.6" cy="10.6" r="6.6" fill={on ? 'currentColor' : 'none'} />
        <path d="M15.6 15.6l4.6 4.6" strokeWidth={2.4} />
        {on && <path d="M7.6 9.8a3.3 3.3 0 0 1 2.4-2.5" stroke={CUT} strokeWidth={1.7} />}
      </g>
    </svg>
  )
  return ( // 마이페이지: 사람
    <svg {...common}>
      <g className="ti-me">
        <circle cx="12" cy="8.2" r="4" fill={on ? 'currentColor' : 'none'} />
        <path d="M4.6 20c.9-3.6 3.9-5.8 7.4-5.8s6.5 2.2 7.4 5.8c.15.6-.3 1.1-.9 1.1H5.5c-.6 0-1.05-.5-.9-1.1z" fill={on ? 'currentColor' : 'none'} />
      </g>
    </svg>
  )
}
