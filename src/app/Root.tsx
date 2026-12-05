// E3 뼈대: 두 세계(STORE · SPACE)가 나란히 있고, 아래 탭 바 하나를 같이 써요.
//  - STORE의 [홈]을 누르면 STORE가 왼쪽으로 밀려나고 SPACE가 들어와요. 탭 바의 [홈]은 오른쪽 끝에서 왼쪽 끝으로 옮겨 가요.
//  - SPACE의 [스토어]를 누르거나, SPACE 첫 화면에서 왼쪽 끝을 오른쪽으로 밀면 STORE로 돌아가요.
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getState, setSid, setWorld, useStore, type World } from '@/lib/store'
import { owns, type Work } from '@/lib/core'
import { dragDko, inDko, listenDko, reportHash, toDko } from '@/lib/bridge'
import { NavCtx, PageBack, type Nav, type Page, type SpaceTab, type StoreTab } from './nav'
import { useEdgeSwipe } from './swipe'
import { Ic } from './icons'
import { Toasts, cx, vib } from './kit'
import Discover from './store/Discover'
import Browse from './store/Browse'
import Search from './store/Search'
import AppPage from './pages/AppPage'
import StudioPage from './pages/StudioPage'
import ListPage from './pages/ListPage'
import Player from './pages/Player'
import SpaceHome from './space/Home'
import Works from './space/Works'
import Roadmap from './space/Roadmap'
import Team from './space/Team'
import Editor from './space/Editor'
import NewsEditor from './space/NewsEditor'
import StudioEdit from './space/StudioEdit'
import { PhotoHost } from './PhotoEditor'

const STORE_TABS: StoreTab[] = ['today', 'apps', 'games', 'search']
const SPACE_TABS: SpaceTab[] = ['home', 'works', 'road', 'team']

function parseStore(): Page[] { const m = location.hash.match(/^#\/(app|studio)\/([\w-]+)/); return m ? [m[1] === 'app' ? { k: 'app', id: m[2] } : { k: 'dev', id: m[2] }] : [] }
function parseSpace(): { sid?: string; page?: Page } {
  const h = location.hash
  let m = h.match(/^#\/space\/(new|news|work\/([\w-]+))/)
  if (m) return { page: m[1] === 'new' ? { k: 'edit' } : m[1] === 'news' ? { k: 'news' } : { k: 'edit', id: m[2] } }
  // DKO의 /space/ 창이 보내는 옛 주소: #/studio/ID[/new|/work/WID|/live]
  m = h.match(/^#\/studio\/([\w-]+)(?:\/(new|work)(?:\/([\w-]+))?)?/)
  if (m && getState().world === 'space') return { sid: m[1], page: m[2] === 'new' ? { k: 'edit' } : m[2] === 'work' && m[3] ? { k: 'edit', id: m[3] } : undefined }
  return {}
}

export default function Root() {
  const world = useStore(s => s.world)
  const sp0 = useRef(parseSpace())
  const [tab, setTabS] = useState<StoreTab>(() => (sessionStorage.getItem('e3-tab') as StoreTab) || 'today')
  const [stab, setSTabS] = useState<SpaceTab>(() => (sessionStorage.getItem('e3-stab') as SpaceTab) || 'home')
  const [sStack, setSStack] = useState<Page[]>(() => getState().world === 'store' ? parseStore() : [])
  const [pStack, setPStack] = useState<Page[]>(() => sp0.current.page ? [sp0.current.page] : [])
  const [seen, setSeen] = useState<Record<World, boolean>>(() => ({ store: true, space: getState().world === 'space' }))
  const [player, setPlayer] = useState<(Work & { _code?: string }) | null>(null)
  const scrollers = useRef<Record<string, HTMLElement | null>>({})
  const storeEl = useRef<HTMLDivElement>(null), spaceEl = useRef<HTMLDivElement>(null)
  useEffect(() => { listenDko(); if (sp0.current.sid) setSid(sp0.current.sid) }, [])
  useEffect(() => { if (world === 'space' && !seen.space) setSeen(s => ({ ...s, space: true })) }, [world])
  useEffect(() => { try { sessionStorage.setItem('e3-tab', tab); sessionStorage.setItem('e3-stab', stab) } catch { } }, [tab, stab])

  const stack = world === 'store' ? sStack : pStack
  const setStack = world === 'store' ? setSStack : setPStack
  // 주소: STORE #/app/ID · #/studio/ID — SPACE #/space[/new|/news|/work/ID]
  useEffect(() => {
    const top = stack[stack.length - 1]
    let h = ''
    if (world === 'store') h = top ? (top.k === 'app' ? '#/app/' + top.id : top.k === 'dev' ? '#/studio/' + top.id : '') : ''
    else h = '#/space' + (top ? (top.k === 'edit' ? (top.id ? '/work/' + top.id : '/new') : top.k === 'news' ? '/news' : '') : '')
    if (location.hash !== h) history.replaceState(null, '', location.pathname + location.search + h)
    reportHash(h)
    document.documentElement.classList.toggle('in-page', world === 'space' && !!top && (top.k === 'edit' || top.k === 'news' || top.k === 'studio'))
  }, [stack, world])
  useEffect(() => {
    const f = () => { if (getState().world === 'store') { const p = parseStore(); if (p.length) setSStack(p) } else { const p = parseSpace(); if (p.sid) setSid(p.sid); if (p.page) setPStack([p.page]) } }
    const g = (e: Event) => { const h = (e as CustomEvent).detail as string; history.replaceState(null, '', location.pathname + location.search + h); f() }
    window.addEventListener('hashchange', f); window.addEventListener('e3-go', g)
    return () => { window.removeEventListener('hashchange', f); window.removeEventListener('e3-go', g) }
  }, [])

  const nav: Nav = useMemo(() => ({
    tab, stab, stack,
    setTab: t => { if (getState().world !== 'store') setWorld('store'); if (t === tab) { scrollers.current['s-' + t]?.scrollTo({ top: 0, behavior: 'smooth' }); setSStack([]); return } setSStack([]); setTabS(t) },
    setSTab: t => { if (getState().world !== 'space') setWorld('space'); if (t === stab) { scrollers.current['p-' + t]?.scrollTo({ top: 0, behavior: 'smooth' }); setPStack([]); return } setPStack([]); setSTabS(t) },
    push: p => setStack(s => [...s, p]),
    pop: () => setStack(s => s.slice(0, -1)),
    openApp: (w, o) => { if (getState().world !== 'store') { setWorld('store'); setSStack(s => [...s, { k: 'app', id: w.id, buy: o && o.buy }]) } else setSStack(s => [...s, { k: 'app', id: w.id, buy: o && o.buy }]) },
    openDev: (S, o) => { const id = typeof S === 'string' ? S : S.id; if (getState().world !== 'store') setWorld('store'); setSStack(s => [...s, { k: 'dev', id, sec: o && o.sec }]) },
    run: w => { const st = getState(); const S = st.studios.find(x => x.id === w.studio); if (owns(st.me, st.uid, st.isAdmin, w, S)) { recent(w.id); setPlayer(w) } else setSStack(s => [...s, { k: 'app', id: w.id, buy: true }]) },
    preview: w => setPlayer(w),
    list: (title, L, rank) => setSStack(s => [...s, { k: 'list', title, ids: L.map(w => w.id), rank }]),
    edit: (id, step) => { if (getState().world !== 'space') setWorld('space'); setPStack(s => [...s, { k: 'edit', id, step }]) },
    goSpace: t => { if (t) setSTabS(t); setPStack([]); setWorld('space') },
    goStore: () => setWorld('store'),
  }), [tab, stab, stack, world])

  // 첫 화면에서 왼쪽 끝을 밀면: STORE는 DKO로(안에 열렸을 때), SPACE는 STORE로
  const moveWorlds = (x: number, anim: boolean) => {
    const sp = spaceEl.current, st = storeEl.current; if (!sp || !st) return
    const W = window.innerWidth, k = Math.min(1, x / W)
    for (const e of [sp, st]) e.style.transition = anim ? 'transform .42s var(--swift), filter .42s var(--swift), border-radius .42s' : 'none'
    if (x === 0 && anim) { sp.style.transform = ''; st.style.transform = ''; st.style.filter = ''; st.style.borderRadius = ''; setTimeout(clearInline, 460); return }
    sp.style.transform = `translate3d(${x}px,0,0)`
    st.style.transform = `translate3d(${-28 * (1 - k)}%,0,0) scale(${0.96 + 0.04 * k})`; st.style.filter = `brightness(${0.55 + 0.45 * k})`; st.style.borderRadius = 32 * (1 - k) + 'px'
  }
  const clearInline = () => { for (const e of [spaceEl.current, storeEl.current]) if (e) { e.style.transition = ''; e.style.transform = ''; e.style.filter = ''; e.style.borderRadius = '' } }
  useEdgeSwipe(storeEl, toDko, { enabled: world === 'store' && inDko() && sStack.length === 0 && !player, move: dragDko })
  useEdgeSwipe(spaceEl, () => { setWorld('store'); setTimeout(clearInline, 480) }, { enabled: world === 'space' && pStack.length === 0 && !player, move: moveWorlds })

  return (
    <NavCtx.Provider value={nav}>
      <div className="fixed inset-0 overflow-hidden bg-[#020814]">
        <div ref={storeEl} data-w="store" className={cx('world z-[1]', world !== 'store' && 'off-l')} aria-hidden={world !== 'store'}>
          {STORE_TABS.map(k => (
            <section key={k} ref={el => { scrollers.current['s-' + k] = el }} className={cx('tab-scroll absolute inset-0 overflow-y-auto overscroll-contain', k === tab && 'on', k === 'today' ? 'deep-sky' : 'bg-bg')} hidden={k !== tab}>
              {k === 'today' ? <Discover /> : k === 'apps' ? <Browse kind="app" /> : k === 'games' ? <Browse kind="game" /> : <Search />}
              <div className="h-[calc(var(--sab)+120px)]" />
            </section>
          ))}
          <Stack pages={sStack} onBack={() => setSStack(s => s.slice(0, -1))} world="store" />
        </div>
        {seen.space && <div ref={spaceEl} data-w="space" className={cx('world z-[2]', world !== 'space' && 'off-r')} aria-hidden={world !== 'space'}>
          {SPACE_TABS.map(k => (
            <section key={k} ref={el => { scrollers.current['p-' + k] = el }} className={cx('tab-scroll space-sky absolute inset-0 overflow-y-auto overscroll-contain', k === stab && 'on')} hidden={k !== stab}>
              {k === 'home' ? <SpaceHome /> : k === 'works' ? <Works /> : k === 'road' ? <Roadmap /> : <Team />}
              <div className="h-[calc(var(--sab)+120px)]" />
            </section>
          ))}
          <Stack pages={pStack} onBack={() => setPStack(s => s.slice(0, -1))} world="space" />
        </div>}
        <TabBar world={world} tab={tab} stab={stab} />
        {player && <div data-w={world} className="contents"><Player w={player} onClose={() => setPlayer(null)} /></div>}
        <div data-w={world} className="contents"><Toasts /></div>
        <PhotoHost />
      </div>
    </NavCtx.Provider>
  )
}

function recent(id: string) { try { const L = JSON.parse(localStorage.getItem('t3-recent') || '[]').filter((x: string) => x !== id); localStorage.setItem('t3-recent', JSON.stringify([id, ...L].slice(0, 12))) } catch { } }

function Stack({ pages, onBack, world }: { pages: Page[]; onBack: () => void; world: World }) {
  return <>{pages.map((p, i) => (
    <PageFrame key={i + p.k + ((p as any).id || '')} depth={pages.length - 1 - i} onBack={onBack} world={world}>
      {p.k === 'app' ? <AppPage id={p.id} buy={p.buy} /> : p.k === 'dev' ? <StudioPage id={p.id} sec={p.sec} /> : p.k === 'list' ? <ListPage title={p.title} ids={p.ids} rank={p.rank} />
        : p.k === 'edit' ? <Editor id={p.id} step={p.step} /> : p.k === 'news' ? <NewsEditor /> : <StudioEdit fresh={p.fresh} />}
    </PageFrame>
  ))}</>
}

/** 쌓이는 페이지: 오른쪽에서 밀려 들어오고, 왼쪽 가장자리에서 밀면 손가락을 따라오며 닫혀요 */
function PageFrame({ children, depth, onBack, world }: { children: ReactNode; depth: number; onBack: () => void; world: World }) {
  const R = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  const back = () => { if (leaving) return; setLeaving(true); setTimeout(onBack, 300) }
  useEdgeSwipe(R, onBack, { enabled: depth === 0, under: () => { const all = R.current?.parentElement?.querySelectorAll<HTMLElement>(':scope > [data-page]'); return all && all.length > 1 ? all[all.length - 2] : R.current?.parentElement?.querySelector<HTMLElement>('.tab-scroll.on') || null } })
  return (
    <div ref={R} data-page="" className={cx('page absolute inset-0 z-30', (leaving) && 'leave', depth > 0 && 'under', world === 'space' ? 'space-sky' : '')}>
      <PageBack.Provider value={back}>{children}</PageBack.Provider>
    </div>
  )
}

/* ── 탭 바 ── 고른 칸 뒤로 유리 렌즈가 미끄러지고, 세계가 바뀌면 [홈]이 반대쪽 끝으로 날아가요 */
type TI = { k: string; l: string; ic: string; on: boolean; go: () => void }
function TabBar({ world, tab, stab }: { world: World; tab: StoreTab; stab: SpaceTab }) {
  const nav = useContext(NavCtx)
  const items: TI[] = world === 'store'
    ? [{ k: 'today', l: '발견', ic: 'compass', on: tab === 'today', go: () => nav.setTab('today') }, { k: 'apps', l: '앱', ic: 'grid', on: tab === 'apps', go: () => nav.setTab('apps') }, { k: 'games', l: '게임', ic: 'game', on: tab === 'games', go: () => nav.setTab('games') }, { k: 'search', l: '검색', ic: 'search', on: tab === 'search', go: () => nav.setTab('search') }, { k: 'home', l: '홈', ic: 'home', on: false, go: () => nav.goSpace('home') }]
    : [{ k: 'home', l: '홈', ic: 'home', on: stab === 'home', go: () => nav.setSTab('home') }, { k: 'works', l: '작품', ic: 'box', on: stab === 'works', go: () => nav.setSTab('works') }, { k: 'road', l: '로드맵', ic: 'road', on: stab === 'road', go: () => nav.setSTab('road') }, { k: 'team', l: '팀', ic: 'team', on: stab === 'team', go: () => nav.setSTab('team') }, { k: 'store', l: '스토어', ic: 'bag', on: false, go: () => nav.goStore() }]
  const bar = useRef<HTMLDivElement>(null), lens = useRef<HTMLSpanElement>(null)
  const rects = useRef<Record<string, DOMRect>>({}), lensAt = useRef<{ x: number; w: number } | null>(null), lastWorld = useRef(world)
  useLayoutEffect(() => {
    const b = bar.current, L = lens.current; if (!b || !L) return
    const els = [...b.querySelectorAll<HTMLElement>('[data-k]')]
    const changed = lastWorld.current !== world
    // 세계가 바뀌었으면: 두 세계에 다 있는 [홈]은 예전 자리에서 새 자리로 날아가요 (FLIP)
    if (changed) for (const el of els) { const o = rects.current[el.dataset.k!]; if (!o) continue; const n = el.getBoundingClientRect(); const dx = o.left - n.left; if (Math.abs(dx) > 2) el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,1.2,.4,1)' }) }
    const act = els.find(e => e.getAttribute('aria-selected') === 'true')
    if (act) {
      const to = { x: act.offsetLeft, w: act.offsetWidth }, from = lensAt.current
      L.style.opacity = '1'; L.style.width = to.w + 'px'; L.style.transform = `translate3d(${to.x}px,0,0)`
      if (from && from.x !== to.x && L.animate) { const a = Math.min(from.x, to.x), z = Math.max(from.x + from.w, to.x + to.w); L.animate([{ transform: `translate3d(${from.x}px,0,0)`, width: from.w + 'px' }, { transform: `translate3d(${a}px,0,0) scaleY(.88)`, width: (z - a) + 'px', offset: .42 }, { transform: `translate3d(${to.x}px,0,0)`, width: to.w + 'px' }], { duration: changed ? 620 : 480, easing: 'cubic-bezier(.3,1.15,.4,1)' }) }
      lensAt.current = to
    } else { L.style.opacity = '0'; lensAt.current = null }
    rects.current = {}; for (const el of els) rects.current[el.dataset.k!] = el.getBoundingClientRect()
    lastWorld.current = world
  })
  return (
    <nav data-w={world} className="tabbar pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(var(--sab)+8px)]">
      <div ref={bar} role="tablist" aria-label={world === 'store' ? 'E3 STORE' : 'E3 SPACE'} className="tb rim pointer-events-auto relative mx-auto flex max-w-[480px] rounded-hero p-[6px]">
        <span ref={lens} aria-hidden className="tb-lens pointer-events-none absolute left-0 top-[6px] h-[54px] rounded-[26px]" />
        {items.map((it, i) => (
          <button key={world + it.k} data-k={it.k} type="button" role="tab" aria-selected={it.on} aria-label={it.l} onClick={() => { vib(5); it.go() }}
            className={cx('tb-i relative flex h-[54px] flex-1 flex-col items-center justify-center gap-[3px] rounded-[26px] outline-none', it.on ? 'text-acctx' : 'text-tx2', it.k !== 'home' && 'tb-new')} style={{ ['--d' as string]: i * 40 + 'ms' }}>
            <span className="tb-ic relative flex"><Ic n={it.ic} s={24} fill={it.on} className={it.on ? 'ti on' : 'ti'} /></span>
            <span className="relative text-[10.5px] font-bold tracking-[-0.01em]">{it.l}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
