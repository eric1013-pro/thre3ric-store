// 아래 탭 바 아이콘: 전부 스쿼클(둥근 사각) 바탕으로 직접 그렸어요.
// 꺼져 있으면 선만, 켜지면 안이 차오르고(두 톤) 아이콘마다 작은 동작이 하나씩 있어요.
import type { Tab } from './nav'

const SQ = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`

export function TabIcon({ k, on }: { k: Tab; on: boolean }) {
  const f = on ? 'currentColor' : 'none'
  const common = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, className: 'ti ti-' + k + (on ? ' on' : '') }
  if (k === 'today') return ( // 발견: 카드 위 반짝이는 별
    <svg {...common}>
      <path d={SQ(3, 3, 18, 18, 6)} fill={f} fillOpacity={on ? 0.22 : 0} />
      <path className="ti-star" d="M12 6.6l1.35 3.3 3.3 1.35-3.3 1.35L12 15.9l-1.35-3.3-3.3-1.35 3.3-1.35z" fill="currentColor" stroke="none" />
      <path d="M8 18h3.5" opacity={on ? 1 : 0.7} />
    </svg>
  )
  if (k === 'apps') return ( // 앱: 네 칸, 켜지면 한 칸이 마름모로 돌아요
    <svg {...common}>
      <path d={SQ(3.5, 3.5, 7, 7, 2.4)} fill={f} fillOpacity={on ? 0.9 : 0} />
      <path d={SQ(3.5, 13.5, 7, 7, 2.4)} />
      <path d={SQ(13.5, 13.5, 7, 7, 2.4)} />
      <path className="ti-turn" d={SQ(13.5, 3.5, 7, 7, 2.4)} fill={f} fillOpacity={on ? 0.35 : 0} />
    </svg>
  )
  if (k === 'games') return ( // 게임: 스쿼클 패드 · 십자키 · 버튼 두 개
    <svg {...common}>
      <path d="M7.6 6.5h8.8c2.6 0 4.2 1.9 4.6 4.6l.6 4.2c.3 2.2-1.9 3.6-3.6 2.2l-2.5-2h-7l-2.5 2c-1.7 1.4-3.9 0-3.6-2.2l.6-4.2c.4-2.7 2-4.6 4.6-4.6z" fill={f} fillOpacity={on ? 0.22 : 0} />
      <path d="M8 9.6v3.6M6.2 11.4h3.6" />
      <path className="ti-btn" d={SQ(14.6, 9.2, 2.2, 2.2, 0.8)} fill="currentColor" stroke="none" />
      <path className="ti-btn2" d={SQ(16.6, 11.6, 2.2, 2.2, 0.8)} fill="currentColor" stroke="none" />
    </svg>
  )
  if (k === 'search') return ( // 검색: 스쿼클 렌즈
    <svg {...common}>
      <g className="ti-lens">
        <path d={SQ(3.5, 3.5, 13, 13, 4.6)} fill={f} fillOpacity={on ? 0.22 : 0} />
        <path d="M15.2 15.2l5.3 5.3" strokeWidth={2.3} />
        {on && <path d="M7.2 8.6c.4-1 1.2-1.6 2.2-1.8" opacity={0.9} />}
      </g>
    </svg>
  )
  return ( // 내 앱: 스쿼클 액자 속 사람 + 스튜디오 반짝
    <svg {...common}>
      <path d={SQ(3, 3, 18, 18, 6)} fill={f} fillOpacity={on ? 0.22 : 0} />
      <path d={SQ(9.2, 6.6, 5.6, 5.6, 2)} fill={f} fillOpacity={on ? 0.9 : 0} />
      <path d="M6.8 18.6c.9-2.4 2.9-3.7 5.2-3.7s4.3 1.3 5.2 3.7" />
    </svg>
  )
}
