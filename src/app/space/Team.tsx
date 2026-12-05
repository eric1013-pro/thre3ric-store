// SPACE 팀: 채팅(아이디어 · 사진 · 반응 · 답장) / 피드백(답글 · 반영 완료) / 멤버(역할 · 초대)
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { act, space, useStore } from '@/lib/store'
import { ago, hhmm, roadOf, type Comment, type Studio } from '@/lib/core'
import { AppIcon, Avatar, FIELD, Img, Select, cx, nickOf, pickFile, vib } from '../kit'
import { Ic } from '../icons'
import { editPhoto } from '../PhotoEditor'
import { useNav } from '../nav'
import Head from '../shared/Head'
import { NoStudio, StudioSwitch, useCur } from './common'
import { Seg } from '../kit'

const RX: [string, string][] = [['up', '👍'], ['love', '❤️'], ['fire', '🔥'], ['lol', '😂'], ['wow', '😮']]

export default function Team() {
  const { S } = useCur()
  const cms = useStore(s => s.cms), works = useStore(s => s.works), uid = useStore(s => s.uid)
  const [v, setV] = useState<'chat' | 'fb' | 'crew'>('chat')
  useEffect(() => { const f = (e: Event) => setV((e as CustomEvent).detail); window.addEventListener('e3-team', f); return () => window.removeEventListener('e3-team', f) }, [])
  if (!S) return <><Head title="팀" sub="E3 SPACE" /><NoStudio what="팀 채팅과 피드백" /></>
  const ids = new Set(works.filter(w => w.studio === S.id).map(w => w.id))
  const nOpen = cms.filter(c => ids.has(c.w) && c.fb && c.st !== 'done' && c.uid !== uid).length
  const nMsg = cms.filter(c => c.w === 'team:' + S.id).length
  return (
    <>
      <Head title="팀" sub={S.name} right={<StudioSwitch S={S} />} />
      <div className="px-5"><Seg value={v} onChange={setV} options={[{ value: 'chat', label: <><Ic n="chat" s={15} />채팅</>, n: nMsg || undefined }, { value: 'fb', label: <><Ic n="inbox" s={15} />피드백</>, n: nOpen || undefined }, { value: 'crew', label: <><Ic n="users" s={15} />멤버</>, n: (S.members || []).length || undefined }]} /></div>
      <div key={v} className="swap-in">{v === 'chat' ? <Chat S={S} /> : v === 'fb' ? <Feedback S={S} /> : <Crew S={S} />}</div>
    </>
  )
}

/* ── 채팅 ── */
function Chat({ S }: { S: Studio }) {
  const cms = useStore(s => s.cms), uid = useStore(s => s.uid), members = useStore(s => s.members), me = useStore(s => s.me)
  const L = useMemo(() => cms.filter(c => c.w === 'team:' + S.id).sort((a, b) => a.at - b.at), [cms, S.id])
  const roadFrom = new Set(roadOf(S).map(r => r.from).filter(Boolean))
  const [t, setT] = useState(''), [idea, setIdea] = useState(false), [re, setRe] = useState<Comment | null>(null), [open, setOpen] = useState<string | null>(null), [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null), born = useRef(Date.now()), first = useRef(true)
  const nav = useNav()
  useLayoutEffect(() => { if (nav.stab !== 'team') return; end.current?.scrollIntoView({ behavior: first.current ? 'auto' : 'smooth', block: 'end' }); first.current = false }, [L.length, nav.stab])
  const send = async () => { if (busy || !t.trim()) return; setBusy(true); const ok = await space.say(S.id, { t, idea, re: re && re.id }); setBusy(false); if (ok) { setT(''); setIdea(false); setRe(null); vib(6) } }
  const photo = async () => { const [f] = await pickFile('image/*'); if (!f) return; const r = await editPhoto(f, { max: 1280, title: '팀에 보낼 사진' }); if (!r) return; setBusy(true); await space.say(S.id, { img: r.url, iw: r.w, ih: r.h, t: t.trim() || '', re: re && re.id }); setBusy(false); setT(''); setRe(null) }
  let lastDay = ''
  return (
    <div className="relative mt-4">
      <div className="flex min-h-[46vh] flex-col gap-1 px-4 pb-4">
        {!L.length && <div className="mx-1 mt-6 flex flex-col items-center rounded-hero card p-6 text-center"><span className="grid size-14 place-items-center rounded-card bg-accsoft text-acctx"><Ic n="idea" s={28} /></span><b className="mt-3 text-[17px] text-tx">팀과 아이디어를 나눠요</b><p className="mt-1.5 text-[13.5px] leading-relaxed text-tx2">💡를 켜고 보내면 아이디어 카드가 돼요.<br />좋은 아이디어는 바로 로드맵 계획으로 올릴 수 있어요.</p></div>}
        {L.map((c, i) => {
          const mine = c.uid === uid, prev = L[i - 1], next = L[i + 1]
          const d = new Date(c.at).toDateString(); const sep = d !== lastDay; lastDay = d
          const head = sep || !prev || prev.uid !== c.uid || c.at - prev.at > 300000
          const tail = !next || next.uid !== c.uid || next.at - c.at > 300000
          const rq = c.rq ? L.find(x => x.id === c.rq) : null
          const rx = Object.entries(c.ups || {}).reduce((m: Record<string, string[]>, [u, k]) => { if (typeof k === 'string') (m[k] = m[k] || []).push(u); return m }, {})
          const votes = Object.values(c.ups || {}).filter(k => k === 'up').length
          return (
            <div key={c.id}>
              {sep && <p className="my-3 text-center text-[11.5px] font-bold text-tx3"><span className="rounded-full bg-fill px-3 py-1">{new Date(c.at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</span></p>}
              <div className={cx('flex items-end gap-2', mine ? 'flex-row-reverse' : '', head ? 'mt-2' : '')}>
                {!mine && <span className="w-8 shrink-0">{tail && <Avatar uid={c.uid} size={32} />}</span>}
                <div className={cx('flex max-w-[78%] flex-col', mine ? 'items-end' : 'items-start')}>
                  {head && !mine && <small className="mb-1 ml-1 text-[11.5px] font-bold text-tx2">{nickOf(members, c.uid, me)}</small>}
                  <button type="button" onClick={() => setOpen(open === c.id ? null : c.id)} className={cx('bub-in text-left', c.at > born.current && '')} style={{ ['--o' as string]: mine ? 'right' : 'left' }}>
                    {c.idea ? (
                      <span className={cx('block overflow-hidden rounded-[20px] p-3.5', mine ? 'bg-accsoft ring-1 ring-acctx/30' : 'card')}>
                        <span className="flex items-center gap-1.5 text-[11.5px] font-black text-gold"><Ic n="idea" s={14} fill />아이디어{votes > 0 && <span className="ml-1 rounded-tag bg-gold/15 px-1.5 text-gold">👍 {votes}</span>}</span>
                        <span className="mt-1.5 block whitespace-pre-wrap text-[15px] font-semibold leading-snug text-tx">{c.t}</span>
                        {roadFrom.has(c.id) ? <span className="mt-2.5 flex items-center gap-1 text-[12px] font-bold text-ok"><Ic n="check" s={13} w={2.6} />로드맵에 올라갔어요</span>
                          : <span role="button" tabIndex={0} onClick={e => { e.stopPropagation(); space.ideaToRoad(S.id, c); vib([6, 24, 10]) }} className="press mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-ctl bg-fill px-3 text-[12.5px] font-bold text-acctx"><Ic n="road" s={14} />로드맵에 올리기</span>}
                      </span>
                    ) : (
                      <span className={cx('block overflow-hidden', c.img ? 'rounded-[20px]' : 'px-3.5 py-2.5', mine ? 'btn-acc text-white' : 'card text-tx', !c.img && (mine ? (tail ? 'rounded-[20px] rounded-br-[6px]' : 'rounded-[20px]') : (tail ? 'rounded-[20px] rounded-bl-[6px]' : 'rounded-[20px]')))}>
                        {rq && <span className={cx('mb-1.5 block border-l-2 pl-2 text-[12px] leading-snug', mine ? 'border-white/60 text-white/80' : 'border-acctx text-tx2', c.img && 'mx-3 mt-2.5')}><b>{nickOf(members, rq.uid, me)}</b> · {rq.img ? '사진' : rq.t.slice(0, 40)}</span>}
                        {c.img && <Img src={c.img} className="block w-[240px] max-w-full object-cover" style={{ aspectRatio: (c.iw && c.ih ? c.iw / c.ih : 4 / 3) + '' }} />}
                        {c.t && c.t !== '[사진]' && <span className={cx('block whitespace-pre-wrap text-[15px] leading-snug', c.img && 'px-3.5 py-2.5')}>{c.t}</span>}
                      </span>
                    )}
                  </button>
                  {Object.keys(rx).length > 0 && <span className={cx('-mt-1.5 flex gap-1', mine ? 'mr-2' : 'ml-2')}>{Object.entries(rx).map(([k, us]) => <span key={k} className={cx('glass flex h-6 items-center gap-0.5 rounded-full px-1.5 text-[12px] font-bold', us.includes(uid || '') ? 'text-acctx' : 'text-tx2')}>{(RX.find(r => r[0] === k) || ['', '👍'])[1]}{us.length > 1 && us.length}</span>)}</span>}
                  {open === c.id && (
                    <span className={cx('swap-in mt-1.5 flex items-center gap-1 rounded-full p-1 glass', mine ? 'flex-row-reverse' : '')}>
                      {RX.map(([k, e]) => <button key={k} type="button" aria-label={'반응 ' + e} onClick={() => { act.up(c, k); setOpen(null); vib(6) }} className={cx('press grid size-9 place-items-center rounded-full text-[19px]', (c.ups || {})[uid || ''] === k && 'bg-accsoft')}>{e}</button>)}
                      <i className="mx-0.5 h-5 w-px bg-line" />
                      <button type="button" aria-label="답장" onClick={() => { setRe(c); setOpen(null) }} className="press grid size-9 place-items-center rounded-full text-tx2"><Ic n="reply" s={18} /></button>
                      {mine && <button type="button" aria-label="지우기" onClick={() => { act.uncomment(c.id); setOpen(null) }} className="press grid size-9 place-items-center rounded-full text-bad"><Ic n="trash" s={17} /></button>}
                    </span>
                  )}
                  {tail && <small className={cx('mt-0.5 text-[10.5px] text-tx3', mine ? 'mr-1' : 'ml-1')}>{hhmm(c.at)}</small>}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={end} />
      </div>
      {/* 입력 줄 */}
      <div className="sticky bottom-[calc(var(--sab)+82px)] z-10 px-3">
        <div className="glass rounded-[26px] p-1.5">
          {re && <div className="swap-in mb-1 flex items-center gap-2 rounded-[20px] bg-fill px-3 py-2 text-[12.5px] text-tx2"><Ic n="reply" s={14} className="text-acctx" /><span className="min-w-0 flex-1 truncate"><b className="text-tx">{nickOf(members, re.uid, me)}</b>에게 답장 · {re.img ? '사진' : re.t}</span><button type="button" aria-label="답장 취소" onClick={() => setRe(null)}><Ic n="x" s={15} /></button></div>}
          <form onSubmit={e => { e.preventDefault(); send() }} className="flex items-end gap-1.5">
            <button type="button" aria-label="사진 보내기" onClick={photo} className="ibtn bg-fill text-tx2"><Ic n="image" s={20} /></button>
            <button type="button" aria-pressed={idea} aria-label="아이디어로 보내기" onClick={() => { setIdea(!idea); vib(5) }} className={cx('ibtn transition-colors', idea ? 'bg-gold/20 text-gold' : 'bg-fill text-tx2')}><Ic n="idea" s={20} fill={idea} /></button>
            <textarea value={t} onChange={e => setT(e.target.value.slice(0, 600))} rows={1} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} placeholder={idea ? '아이디어를 적어요 💡' : '팀에게 메시지'} className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15.5px] leading-snug text-tx outline-none placeholder:text-tx3" />
            <button type="submit" aria-label="보내기" disabled={!t.trim() || busy} className="ibtn btn-acc text-white disabled:opacity-40">{busy ? <Ic n="refresh" s={18} className="spin" /> : <Ic n="send" s={18} fill />}</button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── 피드백 ── */
const T: Record<string, [string, string, string]> = { idea: ['제안', '#FFC46B', 'idea'], bug: ['버그', '#FF8A9A', 'flag'], love: ['칭찬', '#F9A8D4', 'heart'], rv: ['리뷰', '#22D3EE', 'star'] }
const VIEW = [{ value: 'open', label: '처리할 것', icon: 'inbox' }, { value: 'all', label: '전체', icon: 'layers' }, { value: 'bug', label: '버그', icon: 'flag' }, { value: 'idea', label: '제안', icon: 'idea' }, { value: 'love', label: '칭찬', icon: 'heart' }, { value: 'rv', label: '리뷰', icon: 'star' }, { value: 'done', label: '반영 완료', icon: 'check' }]
function Feedback({ S }: { S: Studio }) {
  const works = useStore(s => s.works), cms = useStore(s => s.cms), uid = useStore(s => s.uid)
  const [v, setV] = useState('open')
  const W = works.filter(w => w.studio === S.id); const ids = new Set(W.map(w => w.id))
  const all = cms.filter(c => ids.has(c.w) && !c.re)
  const kind = (c: Comment) => c.fb || 'rv'
  const L = all.filter(c => v === 'all' ? true : v === 'open' ? (c.fb ? c.st !== 'done' : !cms.some(r => r.re === c.id && r.uid === uid)) && c.uid !== uid : v === 'done' ? c.st === 'done' : kind(c) === v)
    .sort((a, b) => Object.keys(b.ups || {}).length - Object.keys(a.ups || {}).length || b.at - a.at)
  const n = (k: string) => all.filter(c => kind(c) === k).length
  return (
    <div className="mt-4">
      <div className="no-bar flex gap-2 overflow-x-auto px-5">{(['bug', 'idea', 'love', 'rv'] as const).map((k, i) => (
        <button key={k} type="button" onClick={() => setV(k)} className={cx('press rise flex shrink-0 items-center gap-2.5 rounded-card px-3.5 py-3 text-left transition-shadow', v === k ? 'card rim-acc' : 'card')} style={{ '--d': i * 40 + 'ms' } as CSSProperties}>
          <span className="grid size-9 place-items-center rounded-ctl" style={{ color: T[k][1], background: T[k][1] + '22' }}><Ic n={T[k][2]} s={18} /></span>
          <span><b className="block text-[19px] font-black leading-none tabular-nums text-tx">{n(k)}</b><small className="text-[12px] font-bold text-tx2">{T[k][0]}</small></span>
        </button>))}</div>
      <div className="mt-4 flex items-center justify-between px-5"><span className="text-[14px] font-bold text-tx2">{L.length}개</span><Select label="피드백 보기" value={v} onChange={setV} options={VIEW} /></div>
      <div className="mt-3 flex flex-col gap-2.5 px-5">
        {L.map((c, i) => <FbItem key={c.id} c={c} i={i} w={W.find(x => x.id === c.w)!} replies={cms.filter(r => r.re === c.id).sort((a, b) => a.at - b.at)} star={(W.find(x => x.id === c.w)?.stars || {})[c.uid]} />)}
        {!L.length && <p className="rounded-card bg-fill py-10 text-center text-[14px] leading-relaxed text-tx2">{v === 'open' ? '처리할 피드백이 없어요. 깔끔해요!' : '여기엔 아직 없어요.'}</p>}
      </div>
    </div>
  )
}
function FbItem({ c, w, replies, star, i }: { c: Comment; w: any; replies: Comment[]; star?: number; i: number }) {
  const members = useStore(s => s.members), me = useStore(s => s.me)
  const [open, setOpen] = useState(false), [t, setT] = useState(''), [busy, setBusy] = useState(false)
  const k = c.fb || 'rv', done = c.st === 'done'
  return (
    <div className={cx('card rise rounded-card p-3.5 transition-opacity', done && 'opacity-75')} style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
      <div className="flex items-center gap-2">
        <Avatar uid={c.uid} size={28} />
        <span className="flex items-center gap-1 rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: T[k][1], background: T[k][1] + '22' }}><Ic n={T[k][2]} s={11} w={2.4} />{T[k][0]}</span>
        {star ? <span className="flex items-center gap-0.5 text-[11.5px] font-bold text-gold"><Ic n="star" s={11} fill />{star}</span> : null}
        <small className="min-w-0 flex-1 truncate text-[12px] text-tx3">{nickOf(members, c.uid, me)} · {ago(c.at)}</small>
        {Object.keys(c.ups || {}).length > 0 && <small className="text-[11.5px] font-bold text-acctx">▲ {Object.keys(c.ups || {}).length}</small>}
      </div>
      <p className={cx('mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed', done ? 'text-tx3 line-through' : 'text-tx')}>{c.t}</p>
      {w && <span className="mt-2 flex items-center gap-2"><AppIcon w={w} size={20} /><small className="truncate text-[12px] font-semibold text-tx2">{w.title}</small></span>}
      {replies.map(r => <p key={r.id} className="mt-2 flex gap-1.5 rounded-btn bg-fill px-3 py-2 text-[13.5px] leading-snug text-tx"><Ic n="reply" s={14} className="mt-0.5 shrink-0 -scale-x-100 text-acctx" /><span><b className="mr-1 text-[12px] text-acctx">{nickOf(members, r.uid, me)}</b>{r.t}</span></p>)}
      {open && <form onSubmit={async e => { e.preventDefault(); if (busy) return; setBusy(true); const ok = await space.reply(c, t); setBusy(false); if (ok) { setT(''); setOpen(false) } }} className="swap-in mt-2.5 flex gap-2">
        <input autoFocus value={t} onChange={e => setT(e.target.value.slice(0, 300))} placeholder="고마워요! 다음 버전에 넣을게요" className={FIELD + ' h-11 text-[15px]'} />
        <button type="submit" disabled={!t.trim() || busy} aria-label="보내기" className="ibtn btn-acc !size-11 text-white disabled:opacity-40"><Ic n="send" s={17} fill /></button>
      </form>}
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={() => setOpen(o => !o)} className="btn sm btn-fill"><Ic n="reply" s={14} />답글</button>
        {c.fb && <button type="button" onClick={() => { space.fbDone(c, !done); vib(done ? 6 : [6, 24, 10]) }} className={cx('btn sm', done ? 'btn-fill' : 'bg-ok/15 text-ok')}>{done ? <><Ic n="refresh" s={14} />다시 열기</> : <><Ic n="check" s={14} w={2.6} />반영 완료</>}</button>}
      </div>
    </div>
  )
}

/* ── 멤버 ── */
function Crew({ S }: { S: Studio }) {
  const members = useStore(s => s.members), uid = useStore(s => s.uid), me = useStore(s => s.me), cms = useStore(s => s.cms)
  const nav = useNav()
  const owner = S.by === uid
  const team = [S.by, ...(S.members || [])].filter((x, i, a) => x && a.indexOf(x) === i) as string[]
  const [q, setQ] = useState(''), [roleEd, setRoleEd] = useState<string | null>(null), [role, setRole] = useState('')
  const found = q.trim() ? Object.values(members).filter(m => m.nick && String(m.nick).toLowerCase().includes(q.trim().toLowerCase()) && !team.includes(m.id)).slice(0, 5) : []
  const msgs = (u: string) => cms.filter(c => c.w === 'team:' + S.id && c.uid === u).length
  const add = async (id: string) => { if (await space.team(S.id, [...(S.members || []), id])) { setQ(''); vib([6, 24, 10]) } }
  const remove = (id: string) => space.team(S.id, (S.members || []).filter(x => x !== id))
  const saveRole = async (id: string) => { await space.team(S.id, S.members || [], { ...(S.roles || {}), [id]: role.trim().slice(0, 16) }); setRoleEd(null) }
  return (
    <div className="mt-4 px-5">
      <div className="flex flex-col gap-2">{team.map((u, i) => (
        <div key={u} className="card rise flex items-center gap-3 rounded-card p-3" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
          <Avatar uid={u} size={46} />
          <span className="min-w-0 flex-1">
            <b className="flex items-center gap-1.5 truncate text-[15.5px] font-bold text-tx">{nickOf(members, u, me)}{u === uid && <em className="rounded-tag bg-fill px-1.5 text-[10.5px] font-black not-italic text-tx2">나</em>}</b>
            {roleEd === u ? <form onSubmit={e => { e.preventDefault(); saveRole(u) }} className="mt-1 flex gap-1.5"><input autoFocus value={role} onChange={e => setRole(e.target.value)} placeholder="예: 디자인 · 사운드" className={FIELD + ' h-9 px-3 text-[14px]'} /><button type="submit" className="btn sm btn-acc !h-9">저장</button></form>
              : <small className="flex items-center gap-1 text-[12.5px] text-tx2">{(S.roles || {})[u] || (u === S.by ? '만든 사람' : '멤버')} · 메시지 {msgs(u)}{owner && <button type="button" onClick={() => { setRoleEd(u); setRole((S.roles || {})[u] || '') }} className="ml-1 text-acctx"><Ic n="edit" s={13} /></button>}</small>}
          </span>
          {u === S.by ? <span className="rounded-tag bg-accsoft px-2 py-1 text-[11px] font-black text-acctx">리더</span> : (owner || u === uid) && <button type="button" onClick={() => remove(u)} className="btn sm btn-fill text-bad">{u === uid ? '나가기' : '빼기'}</button>}
        </div>))}</div>
      <div className="card mt-4 rounded-card p-4">
        <b className="block text-[15px] font-extrabold text-tx">크루 초대</b>
        <p className="mt-0.5 text-[12.5px] text-tx2">최대 12명 · 같이 작품을 올리고, 로드맵을 고치고, 소식을 써요</p>
        <label className="relative mt-3 block"><Ic n="search" s={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tx3" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="닉네임으로 찾기" className={FIELD + ' h-11 pl-10 text-[15px]'} /></label>
        {found.map(m => <button key={m.id} type="button" onClick={() => add(m.id)} className="press-soft swap-in mt-1 flex w-full items-center gap-3 rounded-btn px-2 py-2 text-left"><Avatar m={m} size={32} /><b className="flex-1 text-[14.5px] text-tx">{m.nick}</b><span className="btn sm btn-soft !h-8"><Ic n="plus" s={14} w={2.4} />초대</span></button>)}
        {q.trim() && !found.length && <p className="mt-2 text-[13px] text-tx3">찾는 크루가 없어요</p>}
      </div>
      <button type="button" onClick={() => nav.push({ k: 'studio' })} className="btn btn-glass mt-3 w-full"><Ic n="sliders" s={18} />스튜디오 꾸미기 · 설정</button>
    </div>
  )
}
