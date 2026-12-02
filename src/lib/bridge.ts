// DKO 안에서 열렸을 때의 다리: DKO가 이 스토어를 같은 주소(…/store/) 안에 띄우면
// 로그인은 DKO와 그대로 이어지고, 여기서 보내는 말(postMessage)로 DKO가 닫기 · 스튜디오 · 공식 게임 · 충전을 처리해요.

export const DKO_URL = 'https://overwatche3-6508d.web.app'
export const SPACE_URL = '' // THRE3RIC SPACE가 열리면 주소를 넣어요 (그 전엔 DKO 스튜디오로 이어져요)

let embedded: boolean | null = null
export function inDko() {
  if (embedded != null) return embedded
  let q = false
  try { q = new URLSearchParams(location.search).get('embed') === 'dko' || sessionStorage.getItem('t3-embed') === 'dko' } catch { }
  embedded = q && window.parent !== window
  try { if (embedded) sessionStorage.setItem('t3-embed', 'dko') } catch { }
  if (embedded) {
    const R = document.documentElement; R.classList.add('in-dko')
    // 안에 띄운 창(iframe)은 노치 · 홈 바 여백(env)을 0으로 받아요 → DKO가 재서 넘겨준 값을 써요
    try { const P = new URLSearchParams(location.search); const t = P.get('sat'), b = P.get('sab'); if (t) sessionStorage.setItem('t3-sat', t); if (b) sessionStorage.setItem('t3-sab', b)
      const T = sessionStorage.getItem('t3-sat'), B = sessionStorage.getItem('t3-sab'); if (T) R.style.setProperty('--sat', T + 'px'); if (B) R.style.setProperty('--sab', B + 'px') } catch { }
  }
  return embedded
}

type Msg = { t3: 'close' } | { t3: 'studio'; id?: string; edit?: string } | { t3: 'mode'; k: string } | { t3: 'shop' } | { t3: 'ready' } | { t3: 'hash'; h: string } | { t3: 'drag'; x: number; anim: boolean }
const send = (m: Msg) => { try { window.parent.postMessage(m, location.origin === 'null' ? '*' : location.origin) } catch { window.parent.postMessage(m, '*') } }

/** DKO로 돌아가요: DKO 안이면 창을 닫고, 따로 열었으면 DKO로 가요. */
export function toDko() { if (inDko()) send({ t3: 'close' }); else location.href = DKO_URL }
/** 스튜디오(SPACE): SPACE가 있으면 거기로, 없으면 DKO 스튜디오로 */
export function openSpace(id?: string, edit?: string) {
  if (SPACE_URL) { location.href = SPACE_URL + (id ? '#/studio/' + id : ''); return }
  if (inDko()) send({ t3: 'studio', id, edit }); else window.open(DKO_URL + '#studio', '_blank')
}
export function openMode(k: string) { if (inDko()) send({ t3: 'mode', k }); else window.open(DKO_URL, '_blank') }
export function openShop() { if (inDko()) send({ t3: 'shop' }); else window.open(DKO_URL, '_blank') }

/** DKO가 보내는 "이 화면으로 가 줘"(#/app/ID · #/studio/ID)를 받아요. */
export function listenDko() {
  if (!inDko()) return
  window.addEventListener('message', e => {
    if (e.source !== window.parent || !e.data || typeof e.data !== 'object') return
    if (e.data.t3 === 'go' && typeof e.data.hash === 'string') { if (location.hash === e.data.hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = e.data.hash }
  })
  send({ t3: 'ready' })
}
export const reportHash = (h: string) => { if (inDko()) send({ t3: 'hash', h }) }
/** 첫 화면에서 밀 때: DKO가 이 창 전체를 손가락 따라 옮겨요 */
export const dragDko = (x: number, anim: boolean) => send({ t3: 'drag', x, anim })
