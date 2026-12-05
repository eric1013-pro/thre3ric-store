// DKO와 같은 규칙 · 계산 (DKO 앱의 st99.js / store.js와 같은 문서를 같은 방식으로 읽어요)
export type Work = {
  id: string; studio: string; title: string; desc?: string; cat?: string; tags?: string[]; kind: 'code' | 'link'; url?: string
  cover?: { e?: string; c?: [string, string]; img?: string | null }; shots?: string[]; price?: number; likes?: Record<string, number>
  stars?: Record<string, number>; plays?: number; pd?: Record<string, number>; ver?: number; notes?: { v: number; t: string; at: number }[]; createdAt?: number
  updatedAt?: number; pick?: boolean; sales?: Record<string, { at: number; p: number }>; by?: string; remix?: boolean; parts?: number; size?: number
  [k: string]: any
}
export type Phase = 'alpha' | 'beta' | 'rc'
export type Road = {
  id: string; t: string; d?: string; st: 'plan' | 'doing' | 'test' | 'done'; ph?: Phase | null; due?: string; p?: number; w?: string | null; pub?: boolean
  fans?: Record<string, number>; at?: number; up?: number; doneAt?: number; who?: string[]; ck?: { t: string; ok: boolean }[]; from?: string | null; by?: string
}
export type Studio = {
  id: string; name: string; emoji?: string; logo?: string | null; col?: [string, string]; bio?: string; members?: string[]; site?: string
  by?: string; followers?: Record<string, number>; verified?: boolean; createdAt?: number; at?: number; road?: Road[]; roles?: Record<string, string>
  [k: string]: any
}
/** workcm 한 줄: 리뷰 · 피드백 · 답글 · (w가 'news:스튜디오') 소식 · (w가 'team:스튜디오') 팀 채팅 */
export type Comment = { id: string; w: string; uid: string; t: string; at: number; re?: string; fb?: string; st?: string; ups?: Record<string, any>; img?: string | null; iw?: number; ih?: number; ti?: string; idea?: boolean; lk?: string | null; [k: string]: any }
export type Member = { id: string; uid?: string; nick?: string; coins?: number; owned?: Record<string, boolean>; stApps?: string[]; auth?: string; banned?: boolean; banUntil?: number; e3pic?: string | null; [k: string]: any }

export const ST_CAT: [string, string][] = [['all', '전체'], ['game', '게임'], ['tool', '도구'], ['art', '아트'], ['web', '웹사이트'], ['lab', '실험']]
export const catL = (k?: string) => (ST_CAT.find(x => x[0] === k) || ST_CAT[1])[1]
export const isGame = (w: Work) => w.cat === 'game'
export const avg = (w: Work) => { const S = Object.values(w.stars || {}); return S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0 }
export const nStars = (w: Work) => Object.keys(w.stars || {}).length
export const nLikes = (w: Work) => Object.keys(w.likes || {}).length
/** 함께 연 크루 수 (한 사람은 하루 한 번만 세요) */
export const nPlayers = (w: Work) => Object.keys(w.pd || {}).length
export const score = (w: Work) => { const L = nLikes(w), P = +(w.plays || 0), S = Object.values(w.stars || {}); const sa = S.length ? S.reduce((a, b) => a + b, 0) / S.length : 0; const age = (Date.now() - (w.createdAt || 0)) / 86400000; return (L * 3 + P * 0.5 + nPlayers(w) * 2 + sa * S.length * 2 + (w.pick ? 40 : 0)) / Math.pow(age + 2, 0.6) }
export const rank = (L: Work[]) => [...L].sort((a, b) => score(b) - score(a))
/** 한국 시간 기준 날짜 번호 (자정에 바뀌어요) */
export const day = () => Math.floor((Date.now() + 9 * 3600000) / 86400000)
export const pick = <T,>(L: T[], n: number, seed = day()) => { const A = [...L]; let s = seed + 7; for (let i = A.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [A[i], A[j]] = [A[j], A[i]] } return A.slice(0, n) }
const hash = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296 }
export const price = (w?: Work) => Math.max(0, +((w && w.price) || 0))
export const canEdit = (uid: string | null, isAdmin: boolean, S?: Studio) => !!S && (S.by === uid || (S.members || []).includes(uid || '') || isAdmin)
export const owns = (me: Member | null, uid: string | null, isAdmin: boolean, w: Work, S?: Studio) => {
  if (!price(w)) return true; if (!me) return false; if (w.by === uid || isAdmin) return true; if (S && canEdit(uid, isAdmin, S)) return true
  return !!(me.owned || {})['app:' + w.id] || !!(w.sales || {})[uid || '']
}
export const fnum = (n: number) => n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '만' : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + '천' : String(n)
export const ago = (t?: number) => { if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전'; if (s < 86400 * 30) return Math.floor(s / 86400) + '일 전'; const d = new Date(t); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일' }
export const hhmm = (t: number) => { const d = new Date(t); const h = d.getHours(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') }
export const bytes = (n?: number) => !n ? '' : n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB'

/* ── 스튜디오 알고리즘: 오늘 뜨는 스튜디오 ──
   최근 활동(작품 업데이트 · 소식 · 로드맵) + 팔로워 + 작품 반응을 모으고, 날마다 다른 순서가 되게 살짝 섞어요.
   내가 아직 팔로우하지 않은 곳에 조금 더 기회를 줘요. */
export function studioScore(S: Studio, works: Work[], news: Comment[], uid: string | null) {
  const W = works.filter(w => w.studio === S.id)
  if (!W.length && !(S.bio || '').trim()) return 0
  const now = Date.now(), D = 86400000
  const fresh = (t?: number) => t ? Math.max(0, 1 - (now - t) / (14 * D)) : 0
  const act = W.reduce((a, w) => a + fresh(w.updatedAt || w.createdAt) * 6, 0) + news.filter(n => n.w === 'news:' + S.id).reduce((a, n) => a + fresh(n.at) * 5, 0) + (S.road || []).reduce((a, r) => a + fresh(r.up || r.at) * 2, 0)
  const love = W.reduce((a, w) => a + nLikes(w) * 1.5 + nPlayers(w) + avg(w) * nStars(w) * 0.6, 0)
  const fol = Object.keys(S.followers || {}).length
  const base = act + Math.sqrt(love) * 3 + fol * 1.4 + (S.verified ? 4 : 0) + W.length * 1.2
  const fresh2 = uid && !(S.followers || {})[uid] ? 1.25 : 1
  return (base + 2) * fresh2 * (0.7 + 0.6 * hash(S.id + ':' + day()))
}

/* ── 로드맵 ── 계획 → 진행 중 → 테스트(알파 · 베타 · 출시 후보) → 완료(보관함) */
export const RD_ST: Record<string, { l: string; c: string }> = { plan: { l: '계획', c: '#9DB4FF' }, doing: { l: '진행 중', c: '#5BAFF9' }, test: { l: '테스트', c: '#C4A6FF' }, done: { l: '완료', c: '#34D399' } }
export const PHASE: Record<Phase, { l: string; s: string; c: string }> = { alpha: { l: '알파', s: '내부 테스트', c: '#C4A6FF' }, beta: { l: '베타', s: '크루 테스트', c: '#F0A6FF' }, rc: { l: '출시 후보', s: '마지막 점검', c: '#FFB4D6' } }
export const stLabel = (x: Road) => x.st === 'test' && x.ph ? PHASE[x.ph].l + ' 테스트' : (RD_ST[x.st] || RD_ST.plan).l
export const stColor = (x: Road) => x.st === 'test' && x.ph ? PHASE[x.ph].c : (RD_ST[x.st] || RD_ST.plan).c
export const roadOf = (S?: Studio) => Array.isArray(S && S.road) ? S!.road! : []
export const roadPub = (S?: Studio) => roadOf(S).filter(x => x.pub !== false)
export const roadFans = (x: Road) => Object.keys(x.fans || {}).length
export const roadProg = (L: Road[]) => L.length ? Math.round(L.reduce((a, x) => a + (x.st === 'done' ? 100 : +(x.p || 0)), 0) / L.length) : 0
export const dueL = (v?: string) => { if (!v) return '시기 미정'; const [y, m] = String(v).split('-').map(Number); const d = new Date(); return (y !== d.getFullYear() ? y + '년 ' : '') + m + '월' }

/* ── 로그인: DKO와 같은 계정 ── */
const ADMINS = [{ id: 'LKH', alias: ['lkh', '야건'] }, { id: 'Thre3ric', alias: ['thre3ric', 'threr3ic', '트릭이'] }]
export const normKey = (s: string) => (s || '').normalize('NFC').trim().toLowerCase()
export const accountKey = (s: string) => { const a = ADMINS.find(a => a.alias.includes(normKey(s))); return a ? normKey(a.id) : normKey(s) }
function b32(str: string) { const A = 'abcdefghijklmnopqrstuvwxyz234567'; const bs = new TextEncoder().encode(str); let bits = 0, val = 0, out = ''; for (const b of bs) { val = ((val << 8) | b) & 0xffff; bits += 8; while (bits >= 5) { out += A[(val >>> (bits - 5)) & 31]; bits -= 5 } } if (bits > 0) out += A[(val << (5 - bits)) & 31]; return out }
export const emailOf = (key: string) => 'u' + b32(key) + '@dko-crew.app'
export const padPw = (pw: string) => 'dko:' + pw + ':crew'
export const isBanned = (m?: Member | null) => !!(m && m.banned && (!m.banUntil || Date.now() < m.banUntil))
