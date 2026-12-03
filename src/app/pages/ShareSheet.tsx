// 공유: 한마디를 붙여 DKO 채팅방 · 커뮤니티로 보내거나, 다른 앱 · 링크로
// DKO 안에서 열었으면 내 채팅방 목록이 그대로 나오고, DKO가 대신 보내요(카드 모양 같음 · 누르면 이 화면이 열려요).
// DKO 밖이면 메인 채팅으로 바로 보내요.
import { useEffect, useRef, useState } from 'react'
import { Check, Copy, MessageCircle, PenLine, Share2, Send } from 'lucide-react'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { act, toast } from '@/lib/store'
import { dkoRooms, dkoShare, dkoWrite, inDko, type Room, type ShareIt } from '@/lib/bridge'
import { cx, sinkDialog } from '../ui'

const MAIN: Room = { id: 'all', name: 'DKO 메인 채팅', sub: '크루 모두' }

export default function ShareSheet({ open, onClose, it, url, head }: { open: boolean; onClose: () => void; it: ShareIt; url: string; head: React.ReactNode }) {
  const [note, setNote] = useState('')
  const [rooms, setRooms] = useState<Room[] | null>(null)
  const [st, setSt] = useState<Record<string, 'go' | 'ok'>>({})
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!open) return; setNote(''); setSt({}); if (inDko()) { setRooms(null); dkoRooms().then(L => setRooms(L && L.length ? L : [MAIN])) } else setRooms([MAIN]) }, [open])
  const send = async (r: Room) => {
    if (st[r.id]) return
    setSt(s => ({ ...s, [r.id]: 'go' })); navigator.vibrate?.(8)
    const ok = inDko() ? await dkoShare(r.id, it, note) : await act.shareChat(it, note, r.id)
    setSt(s => { const n = { ...s }; if (ok) n[r.id] = 'ok'; else delete n[r.id]; return n })
    if (ok) { navigator.vibrate?.([6, 30, 10]); toast(r.name + '에 보냈어요', 'ok') }
  }
  const text = it.t + (it.s ? ' · ' + it.s : '') + '\n' + url
  const other = async () => { try { if (navigator.share) { await navigator.share({ title: it.t, text: (note ? note + '\n' : '') + it.t, url }); return } await navigator.clipboard.writeText((note ? note + '\n' : '') + text); toast('내용을 복사했어요', 'ok') } catch { } }
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('링크를 복사했어요', 'ok') } catch { toast(url) } }
  return (
    <GlassDialog open={open} onOpenChange={o => { if (!o) onClose() }}>
      <GlassDialogContent className="!w-[min(26rem,calc(100%-1.5rem))]">
        <div ref={box} className="flex items-center gap-3">{head}<div className="min-w-0"><GlassDialogTitle>공유하기</GlassDialogTitle><GlassDialogDescription className="!mt-0.5 truncate">{it.t}</GlassDialogDescription></div></div>
        <div className="relative">
          <input value={note} onChange={e => setNote(e.target.value.slice(0, 200))} placeholder="같이 보낼 한마디 (선택)" enterKeyHint="send"
            className="h-12 w-full rounded-btn bg-black/25 pl-4 pr-12 text-[16px] text-current outline-none ring-1 ring-white/10 placeholder:opacity-45 focus:ring-2 focus:ring-[#C1E8FF]/50" />
          {note && <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold tabular-nums opacity-45">{note.length}/200</span>}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {inDko() && <Quick ic={<PenLine size={18} />} t="커뮤니티에 글로" onClick={async () => { await sinkDialog(260); onClose(); dkoWrite(it, note) }} />}
          <Quick ic={<Share2 size={18} />} t="다른 앱으로" onClick={other} />
          <Quick ic={<Copy size={18} />} t="링크 복사" onClick={copy} />
        </div>
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-extrabold opacity-70"><MessageCircle size={14} />DKO 채팅방으로 보내기</p>
          <div className="no-bar -mx-1 flex max-h-[min(38vh,300px)] flex-col overflow-y-auto px-1">
            {!rooms ? [0, 1, 2].map(i => <div key={i} className="my-1 h-12 animate-pulse rounded-btn bg-white/[0.06]" />) : rooms.map((r, i) => (
              <div key={r.id} className="rise flex items-center gap-3 py-1.5" style={{ ['--d' as string]: i * 30 + 'ms' }}>
                <span className={cx('grid size-10 shrink-0 place-items-center rounded-btn text-[12px] font-black', r.id === 'all' ? 'bg-azure text-white' : 'bg-white/10')}>{r.id === 'all' ? 'DKO' : <MessageCircle size={18} />}</span>
                <span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-bold">{r.name}</b>{r.sub && <small className="block truncate text-[12px] opacity-60">{r.sub}</small>}</span>
                <button type="button" disabled={!!st[r.id]} onClick={() => send(r)}
                  className={cx('press flex h-9 shrink-0 items-center gap-1.5 rounded-ctl px-3.5 text-[13px] font-extrabold transition-colors duration-300', st[r.id] === 'ok' ? 'bg-[#2E8B57]/30 text-[#9BF0B9]' : 'bg-azure text-white', st[r.id] === 'go' && 'opacity-70')}>
                  {st[r.id] === 'ok' ? <><Check size={14} strokeWidth={3} className="sh-ok" />보냄</> : st[r.id] === 'go' ? '보내는 중' : <><Send size={13} />보내기</>}
                </button>
              </div>
            ))}
          </div>
        </div>
        <GlassDialogClose action={() => sinkDialog()}>닫기</GlassDialogClose>
      </GlassDialogContent>
    </GlassDialog>
  )
}

function Quick({ ic, t, onClick }: { ic: React.ReactNode; t: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="press flex flex-col items-center gap-1.5 rounded-btn bg-white/[0.07] py-3 text-[12.5px] font-bold ring-1 ring-white/[0.06]">{ic}{t}</button>
}
