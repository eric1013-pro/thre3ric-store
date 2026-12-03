// 앱 전체 상태 · 동작 (DKO와 같은 문서를 같은 방식으로 고쳐요)
import { useSyncExternalStore } from 'react'
import type { Backend } from './backend'
import { createFirebase, createDemo } from './backend'
import { price, type Comment, type Member, type Road, type Studio, type Work } from './core'
import { demoSeed, DEMO_ME } from './demo'

export type State = {
  boot: 'loading' | 'out' | 'in'
  mode: 'firebase' | 'demo' | null
  uid: string | null
  me: Member | null
  isAdmin: boolean
  works: Work[]
  studios: Studio[]
  cms: Comment[]
  members: Record<string, Member>
  toast: { id: number; t: string; kind?: 'ok' | 'err' | 'gold' } | null
}
let S: State = { boot: 'loading', mode: null, uid: null, me: null, isAdmin: false, works: [], studios: [], cms: [], members: {}, toast: null }
const L = new Set<() => void>()
const set = (p: Partial<State>) => { S = { ...S, ...p }; L.forEach(f => f()) }
export const getState = () => S
export function useStore<T>(sel: (s: State) => T): T { return useSyncExternalStore(f => { L.add(f); return () => L.delete(f) }, () => sel(S)) }

let B: Backend | null = null
let offs: (() => void)[] = []
export const isDemo = () => /[?&]demo\b/.test(location.search) || location.hash.includes('demo')

export async function boot() {
  try { B = isDemo() ? createDemo(demoSeed, DEMO_ME) : await createFirebase() }
  catch { B = createDemo(demoSeed, DEMO_ME) }
  set({ mode: B.mode })
  const m = await B.restore()
  if (m) start(m); else set({ boot: 'out' })
}
function start(m: Member) {
  offs.forEach(f => f()); offs = []
  set({ boot: 'in', uid: m.id, me: m, isAdmin: m.auth === 'admin' })
  offs.push(B!.sub('works', r => set({ works: r })))
  offs.push(B!.sub('studios', r => set({ studios: r })))
  offs.push(B!.sub('workcm', r => set({ cms: r })))
  offs.push(B!.sub('members', r => { const o: Record<string, Member> = {}; r.forEach(x => (o[x.id] = x)); set({ members: o }) }))
  offs.push(B!.subDoc('members', m.id, x => x && set({ me: x })))
}
export async function login(id: string, pw: string) { const m = await B!.login(id, pw); start(m) }
export async function logout() { offs.forEach(f => f()); offs = []; await B!.logout(); set({ boot: 'out', uid: null, me: null, works: [], studios: [], cms: [] }) }

let tid = 0
export const toast = (t: string, kind?: 'ok' | 'err' | 'gold') => { const id = ++tid; set({ toast: { id, t, kind } }); setTimeout(() => { if (S.toast && S.toast.id === id) set({ toast: null }) }, 2600) }
const now = () => Date.now()
const meMut = async (fn: (m: Member) => Partial<Member> | null) => { const m = S.me; if (!m) return false; const p = fn(m); if (!p) return false; set({ me: { ...m, ...p } }); try { await B!.update('members', m.id, p); return true } catch { toast('저장하지 못했어요. 연결을 확인해 주세요.', 'err'); return false } }

/* ── 작품 ── */
export const act = {
  async like(w: Work) { const L = { ...(w.likes || {}) }; if (L[S.uid!]) delete L[S.uid!]; else L[S.uid!] = now(); await B!.update('works', w.id, { likes: L }).catch(() => toast('반영하지 못했어요.', 'err')) },
  async star(w: Work, n: number) { await B!.update('works', w.id, { stars: { ...(w.stars || {}), [S.uid!]: n } }).catch(() => {}); },
  async play(w: Work) { const k = 'dko-st-p-' + w.id; try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1') } catch { } await B!.inc('works', w.id, 'plays', 1).catch(() => {}) },
  async code(id: string): Promise<string> { try { const d = await B!.get('workcode', id); if (!d) return ''; const n = +d.n || 1; if (n <= 1) return d.code || ''; const P = await Promise.all(Array.from({ length: n - 1 }, (_, i) => B!.get('workcode', id + '_p' + (i + 1)).catch(() => null))); return (d.code || '') + P.map(x => (x && x.code) || '').join('') } catch { return '' } },
  async comment(w: Work, t: string, x: { re?: string; fb?: string } = {}) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.add('workcm', { w: w.id, uid: S.uid, t, at: now(), ...(x.re ? { re: x.re } : {}), ...(x.fb ? { fb: x.fb, st: 'open', ups: {} } : {}) }); return true },
  async editComment(id: string, t: string) { t = String(t || '').trim().slice(0, 300); if (!t) return false; await B!.update('workcm', id, { t, ed: now() }); return true },
  /** DKO 밖에서 열었을 때: DKO 메인 채팅에 공유 카드를 직접 보내요 (DKO와 같은 모양) */
  async shareChat(it: { k: string; lab: string; t: string; s?: string; link: any }, note: string, room = 'all') {
    const m = S.me || {} as any; const n = String(note || '').trim().slice(0, 200)
    try { await B!.add('messages', { uid: S.uid, nick: m.nick || '크루', pos: m.pos || null, tier: m.tier || null, div: m.div || 3, admin: false, room, text: (n ? n + ' · ' : '') + '[' + (it.lab || '공유') + '] ' + (it.t || ''), shr: { k: it.k, lab: it.lab, t: String(it.t || '').slice(0, 60), s: String(it.s || '').slice(0, 90), link: it.link || null }, ...(n ? { note: n } : {}), createdAt: Date.now() }); return true } catch { toast('보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'err'); return false }
  },
  async uncomment(id: string) { await B!.remove('workcm', id).catch(() => toast('지우지 못했어요.', 'err')) },
  async fbUp(x: Comment) { if (x.uid === S.uid) return; const U = { ...(x.ups || {}) }; if (U[S.uid!]) delete U[S.uid!]; else U[S.uid!] = 1; await B!.update('workcm', x.id, { ups: U }).catch(() => {}) },
  async toggleApp(id: string, on?: boolean) { let was = false; const ok = await meMut(m => { const L = Array.isArray(m.stApps) ? m.stApps : []; was = L.includes(id); const want = on == null ? !was : on; if (want === was) return null; return { stApps: want ? [id, ...L].slice(0, 24) : L.filter(x => x !== id) } }); if (ok && on == null) toast(was ? '내 앱에서 뺐어요' : '내 앱에 추가했어요 · DKO에서도 바로 열려요', 'ok'); return ok },
  async buy(w: Work) { const p = price(w); if (!p) return true; const ok = await meMut(m => { if ((m.owned || {})['app:' + w.id]) return null; if ((m.coins || 0) < p) return null; return { coins: (m.coins || 0) - p, owned: { ...(m.owned || {}), ['app:' + w.id]: true } } }); if (!ok) { toast('D-ot이 모자라요. DKO 상점에서 충전해 주세요.', 'err'); throw new Error('coins') } try { await B!.update('works', w.id, { sales: { ...(w.sales || {}), [S.uid!]: { at: now(), p } } }) } catch { } return true },
  /* ── 스튜디오 ── */
  async follow(s: Studio) { const f = { ...(s.followers || {}) }; const on = !!f[S.uid!]; if (on) delete f[S.uid!]; else f[S.uid!] = now(); await B!.update('studios', s.id, { followers: f }).catch(() => {}); toast(on ? '팔로우를 풀었어요' : s.name + '을(를) 팔로우해요 · 새 소식을 받아요', 'ok') },
  async fan(s: Studio, id: string) { const cur = S.studios.find(x => x.id === s.id) || s; const road = (cur.road || []).map((y: Road) => { if (y.id !== id) return y; const f = { ...(y.fans || {}) }; if (f[S.uid!]) delete f[S.uid!]; else f[S.uid!] = now(); return { ...y, fans: f } }); await B!.update('studios', s.id, { road }).catch(() => {}) },
  react(s: Studio, k: string) { const cur = S.studios.find(x => x.id === s.id) || s; if (!cur.live) return; const rx = { ...(cur.live.rx || {}) }; rx[k] = (+rx[k] || 0) + 1; B!.update('studios', s.id, { live: { ...cur.live, rx } }).catch(() => {}) },
}
export const studioOf = (w?: Work) => w ? S.studios.find(x => x.id === w.studio) : undefined
