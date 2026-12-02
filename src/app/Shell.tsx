// 스토어 뼈대: 아래 탭 바(유리 렌즈) · 쌓이는 페이지 · 실행기 · 발표
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Gamepad2, LayoutGrid, Search, Sparkles, UserRound } from 'lucide-react'
import { GlassLens } from '@/components/liquid-glass'
import { getState, useStore } from '@/lib/store'
import { owns, type Studio, type Work } from '@/lib/core'
import { NavCtx, type Nav, type Page, type Tab } from './nav'
import Today from './screens/Today'
import Browse from './screens/Browse'
import SearchTab from './screens/SearchTab'
import Library from './screens/Library'
import AppPage from './pages/AppPage'
import DevPage from './pages/DevPage'
import ListPage from './pages/ListPage'
import Player from './pages/Player'
import Present from './pages/Present'

const TABS: [Tab, string, ReactNode][] = [
  ['today', '투데이', <Sparkles key="t" />], ['apps', '앱', <LayoutGrid key="a" />], ['games', '게임', <Gamepad2 key="g" />],
  ['search', '검색', <Search key="s" />], ['me', '내 앱', <UserRound key="m" />],
]

function parseHash(): Page[] {
  const m = location.hash.match(/#\/(app|studio)\/([\w-]+)/)
  if (!m) return []
  return [m[1] === 'app' ? { k: 'app', id: m[2] } : { k: 'dev', id: m[2] }]
}

export default function Shell() {
  const [tab, setTabS] = useState<Tab>(() => (sessionStorage.getItem('t3-tab') as Tab) || 'today')
  const [stack, setStack] = useState<Page[]>(parseHash)
  const [closing, setClosing] = useState(false)
  const [player, setPlayer] = useState<Work | null>(null)
  const [pres, setPres] = useState<Studio | null>(null)
  const scrollers = useRef<Record<string, HTMLElement | null>>({})

  useEffect(() => { try { sessionStorage.setItem('t3-tab', tab) } catch { } }, [tab])
  useEffect(() => {
    const top = stack[stack.length - 1]
    const h = top ? (top.k === 'app' ? '#/app/' + top.id : top.k === 'dev' ? '#/studio/' + top.id : '') : ''
    const base = location.pathname + location.search
    if (location.hash !== h) history.replaceState(null, '', base + h)
  }, [stack])
  useEffect(() => { const f = () => { const p = parseHash(); if (p.length) setStack(p) }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }, [])

  const nav: Nav = useMemo(() => ({
    tab, stack,
    setTab: t => { if (t === tab) { const el = scrollers.current[t]; el && el.scrollTo({ top: 0, behavior: 'smooth' }); setStack([]); return } setTab(t) },
    push: p => setStack(s => [...s, p]),
    pop: () => setStack(s => s.slice(0, -1)),
    openApp: (w, o) => setStack(s => [...s, { k: 'app', id: w.id, buy: o && o.buy }]),
    openDev: (S, o) => setStack(s => [...s, { k: 'dev', id: typeof S === 'string' ? S : S.id, road: o && o.road }]),
    run: w => { const st = getState(); const S = st.studios.find(x => x.id === w.studio); if (owns(st.me, st.uid, st.isAdmin, w, S)) { recent(w.id); setPlayer(w) } else setStack(s => [...s, { k: 'app', id: w.id, buy: true }]) },
    present: S => setPres(S),
    list: (title, L, rank) => setStack(s => [...s, { k: 'list', title, ids: L.map(w => w.id), rank }]),
  }), [tab, stack])
  function setTab(t: Tab) { setStack([]); setTabS(t) }

  return (
    <NavCtx.Provider value={nav}>
      <div className="fixed inset-0 overflow-hidden bg-abyss">
        {TABS.map(([k]) => (
          <section key={k} ref={el => { scrollers.current[k] = el }} className={'tab-scroll absolute inset-0 overflow-y-auto overscroll-contain' + (k === tab ? ' on' : '')} hidden={k !== tab} aria-hidden={k !== tab}>
            {k === 'today' ? <Today /> : k === 'apps' ? <Browse kind="app" /> : k === 'games' ? <Browse kind="game" /> : k === 'search' ? <SearchTab /> : <Library />}
            <div className="h-[calc(env(safe-area-inset-bottom)+120px)]" />
          </section>
        ))}
        {stack.map((p, i) => (
          <PageFrame key={i + p.k + ((p as any).id || '')} depth={stack.length - 1 - i} onBack={nav.pop} closing={closing && i === stack.length - 1}>
            {p.k === 'app' ? <AppPage id={p.id} buy={p.buy} /> : p.k === 'dev' ? <DevPage id={p.id} road={p.road} /> : <ListPage title={p.title} ids={p.ids} rank={p.rank} />}
          </PageFrame>
        ))}
        <TabBar tab={tab} setTab={nav.setTab} />
        {player && <Player w={player} onClose={() => setPlayer(null)} />}
        {pres && <Present S0={pres} onClose={() => setPres(null)} />}
        <Toast />
      </div>
    </NavCtx.Provider>
  )
}

function recent(id: string) { try { const L = JSON.parse(localStorage.getItem('t3-recent') || '[]').filter((x: string) => x !== id); localStorage.setItem('t3-recent', JSON.stringify([id, ...L].slice(0, 12))) } catch { } }

/** 쌓이는 페이지: 오른쪽에서 밀려 들어오고, 왼쪽 가장자리에서 손가락으로 밀면 따라오며 닫혀요 */
function PageFrame({ children, depth, onBack, closing }: { children: ReactNode; depth: number; onBack: () => void; closing: boolean }) {
  const R = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; on: boolean; id: number } | null>(null)
  const [leaving, setLeaving] = useState(false)
  const back = () => { if (leaving) return; setLeaving(true); setTimeout(onBack, 300) }
  useEffect(() => { const el = R.current; if (!el) return; (el as any).__back = back })
  const pd = (e: React.PointerEvent) => { if (e.clientX > 26 || e.pointerType === 'mouse') return; drag.current = { x: e.clientX, y: e.clientY, on: false, id: e.pointerId } }
  const pm = (e: React.PointerEvent) => { const d = drag.current; const el = R.current; if (!d || !el) return; const dx = e.clientX - d.x; if (!d.on) { if (Math.abs(e.clientY - d.y) > 12) { drag.current = null; return } if (dx < 8) return; d.on = true; try { el.setPointerCapture(d.id) } catch { } el.style.transition = 'none' } el.style.transform = `translate3d(${Math.max(0, dx)}px,0,0)` }
  const pu = (e: React.PointerEvent) => { const d = drag.current; drag.current = null; const el = R.current; if (!d || !d.on || !el) return; const dx = e.clientX - d.x; el.style.transition = ''; if (dx > window.innerWidth * 0.3) { el.style.transform = 'translate3d(100%,0,0)'; setTimeout(onBack, 280) } else el.style.transform = '' }
  return (
    <div ref={R} data-page="" className={'page fixed inset-0 z-30 bg-abyss' + (leaving || closing ? ' leave' : '') + (depth > 0 ? ' under' : '')} onPointerDown={pd} onPointerMove={pm} onPointerUp={pu} onPointerCancel={pu}>
      <PageBack.Provider value={back}>{children}</PageBack.Provider>
    </div>
  )
}
import { createContext, useContext } from 'react'
export const PageBack = createContext<() => void>(() => {})
export const usePageBack = () => useContext(PageBack)

/** 아래 탭 바: 고른 탭으로 유리 렌즈가 미끄러지며 아이콘을 크게 비춰요 (트릭이님이 보내 준 Liquid Glass 키트의 GlassLens 그대로) */
function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="tabbar pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+8px)]">
      <div role="tablist" aria-label="THRE3RIC STORE" data-glass-host="" className="pointer-events-auto relative isolate mx-auto flex max-w-[480px] rounded-[30px] bg-[#052659]/70 p-[5px] shadow-[0_18px_40px_-12px_rgba(0,0,0,.7)] ring-1 ring-[#C1E8FF]/12 backdrop-blur-2xl backdrop-saturate-150">
        <GlassLens value={tab} />
        {TABS.map(([k, l, ic]) => (
          <button key={k} type="button" role="tab" aria-selected={k === tab} aria-label={l} onClick={() => setTab(k)}
            className={'relative flex h-[54px] flex-1 cursor-pointer flex-col items-center justify-center gap-[3px] rounded-[25px] outline-none transition-colors duration-200 [&_svg]:size-[21px] ' + (k === tab ? 'text-ice [[data-glass-traveling]_&]:text-mist' : 'text-mist/75')}>
            {k === tab && <span data-glass-highlight="" className="absolute inset-0 rounded-[25px] bg-[#2B5C9A] [[data-glass-moving]_&]:opacity-0" />}
            <span className="relative z-20 flex">{ic}</span>
            <span className="relative z-20 text-[10.5px] font-bold tracking-[-0.01em]">{l}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

function Toast() {
  const t = useStore(s => s.toast)
  if (!t) return null
  return (
    <div key={t.id} role="status" className="toast fixed inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-[90] flex justify-center px-6">
      <div className={'max-w-[440px] rounded-[18px] px-4 py-3 text-center text-[14px] font-semibold shadow-[0_14px_40px_-10px_rgba(0,0,0,.7)] ring-1 backdrop-blur-2xl ' + (t.kind === 'err' ? 'bg-[#3a0f1c]/85 text-[#FFC2CC] ring-[#FF8FA3]/20' : 'bg-[#052659]/85 text-ice ring-ice/15')}>{t.t}</div>
    </div>
  )
}
