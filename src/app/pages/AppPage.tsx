// 앱 화면: 받기/열기 · 평점 · 새 소식 · 로드맵 · 리뷰 · 피드백 · 정보
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Ellipsis, Heart, Share2, Link2, Plus, Minus, Flag, Trash2, Star, ChevronRight, Play } from 'lucide-react'
import { GlassButton, GlassSlideToConfirm } from '@/components/liquid-glass'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { act, toast, useStore } from '@/lib/store'
import { ago, avg, bytes, catL, fnum, nLikes, nStars, owns, price, roadPub, type Comment, type Work } from '@/lib/core'
import { AppIcon, AppRow, Dot, Empty, SectionHead, Stars, StudioLogo, cx } from '../ui'
import { RoadCard } from '../Road'
import { useNav } from '../nav'
import PageHead from './PageHead'

const FB: Record<string, { l: string; c: string }> = { idea: { l: '제안', c: '#FFC46B' }, bug: { l: '버그', c: '#FF8A9A' }, love: { l: '칭찬', c: '#FF9BC8' } }
export const shareUrl = (w: Work) => location.origin + location.pathname.replace(/[^/]*$/, '') + '#/app/' + w.id

export default function AppPage({ id, buy }: { id: string; buy?: boolean }) {
  const works = useStore(s => s.works), studios = useStore(s => s.studios), me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), cms = useStore(s => s.cms), members = useStore(s => s.members)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const w = works.find(x => x.id === id)
  const [buyOpen, setBuyOpen] = useState(!!buy)
  const [rv, setRv] = useState<null | 'review' | 'fb'>(null)
  const [more, setMore] = useState(false)
  const [notesAll, setNotesAll] = useState(false)
  if (!w) return <div ref={sc} className="h-full overflow-y-auto"><PageHead scroller={sc} /><Empty t="앱을 찾지 못했어요" sub="내려갔거나 주소가 바뀌었을 수 있어요." /></div>
  const S = studios.find(x => x.id === w.studio)
  const own = owns(me, uid, isAdmin, w, S)
  const p = price(w)
  const inMine = ((me && me.stApps) || []).includes(w.id)
  const liked = !!(w.likes || {})[uid || '']
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  const reviews = cms.filter(x => x.w === w.id && !x.fb && !x.re).sort((a, b) => b.at - a.at)
  const fbs = cms.filter(x => x.w === w.id && x.fb).sort((a, b) => Object.keys(b.ups || {}).length - Object.keys(a.ups || {}).length || b.at - a.at)
  const road = roadPub(S).filter(x => x.w === w.id)
  const myStar = (w.stars || {})[uid || ''] || 0
  const dist = [5, 4, 3, 2, 1].map(n => Object.values(w.stars || {}).filter(v => v === n).length)
  const same = S ? works.filter(x => x.studio === S.id && x.id !== w.id).slice(0, 6) : []
  const share = async () => { const u = shareUrl(w); try { if (navigator.share) await navigator.share({ title: w.title, text: w.title + ' · THRE3RIC STORE', url: u }); else { await navigator.clipboard.writeText(u); toast('링크를 복사했어요', 'ok') } } catch { } }
  const action = () => own ? nav.run(w) : setBuyOpen(true)
  return (
    <div ref={sc} className="h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={w.title} at={170}
        right={<GlassDropdownMenu over="edge">
          <GlassDropdownMenuTrigger aria-label="더 보기" className="!h-10 !w-[54px] !px-0"><Ellipsis /></GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="end">
            <GlassDropdownMenuItem onSelect={share}><Share2 size={16} />공유하기</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => { navigator.clipboard?.writeText(shareUrl(w)).then(() => toast('링크를 복사했어요', 'ok'), () => toast(shareUrl(w))) }}><Link2 size={16} />링크 복사</GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem onSelect={() => act.toggleApp(w.id)}>{inMine ? <Minus size={16} /> : <Plus size={16} />}{inMine ? '내 앱에서 빼기' : '내 앱에 추가'}</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => act.like(w)}><Heart size={16} />{liked ? '좋아요 취소' : '좋아요'}</GlassDropdownMenuItem>
            {S && <GlassDropdownMenuItem onSelect={() => nav.openDev(S, { road: roadPub(S).length > 0 })}><ChevronRight size={16} />{S.name} 페이지</GlassDropdownMenuItem>}
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem onSelect={() => setRv('fb')}><Flag size={16} />피드백 · 버그 알리기</GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>} />

      {/* 위: 평평한 색면 배경 (유리 막대가 굴절해요) */}
      <div className="relative overflow-hidden pb-6 pt-[calc(env(safe-area-inset-top)+64px)]" style={{ background: C[1] }}>
        <span aria-hidden className="absolute -right-24 -top-24 size-[320px] rounded-full" style={{ background: C[0], opacity: 0.85 }} />
        <span aria-hidden className="absolute -left-16 bottom-6 h-20 w-[280px] rounded-full bg-[#021024]/45" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-abyss" style={{ borderRadius: '40px 40px 0 0' }} />
        <div className="relative flex items-end gap-4 px-5">
          <AppIcon w={w} size={118} className="app-pop shadow-[0_20px_40px_-14px_rgba(2,16,36,.8)]" />
          <div className="min-w-0 flex-1 pb-1">
            <h1 className="text-[24px] font-black leading-tight tracking-[-0.02em] text-white">{w.title}</h1>
            <button type="button" onClick={() => S && nav.openDev(S)} className="press mt-1 block truncate text-[14px] font-semibold text-ice/90">{S ? S.name : '스튜디오'}</button>
            <p className="mt-0.5 truncate text-[12.5px] text-white/60">{catL(w.cat)}{w.tags && w.tags.length ? ' · ' + w.tags.slice(0, 3).map(t => '#' + t).join(' ') : ''}</p>
          </div>
        </div>
      </div>
      <div className="relative -mt-2 flex items-center gap-3 px-5">
        <GlassButton material="tinted" size="lg" className={cx('min-w-[132px] flex-1', own ? 'bg-ice text-deep' : 'bg-[#7DA0CA] text-deep')} icon={own ? <Play className="fill-deep" /> : <Dot size={18} />} iconPosition="start" onClick={action}>{own ? '열기' : p + ' D-ot 받기'}</GlassButton>
        <button type="button" aria-pressed={liked} aria-label="좋아요" onClick={() => { act.like(w); if (!liked) navigator.vibrate?.(8) }} className={cx('press grid size-12 place-items-center rounded-[16px] ring-1 transition-colors', liked ? 'bg-[#FF7AA8]/20 text-[#FF9BC0] ring-[#FF9BC0]/30' : 'bg-deep text-ice ring-ice/10')}><Heart className={liked ? 'fill-current' : ''} size={21} /></button>
        <button type="button" aria-label="공유" onClick={share} className="press grid size-12 place-items-center rounded-[16px] bg-deep text-ice ring-1 ring-ice/10"><Share2 size={20} /></button>
      </div>

      {/* 숫자 띠 */}
      <div className="no-bar mt-6 flex overflow-x-auto px-3">
        {[[nStars(w) ? avg(w).toFixed(1) : '-', nStars(w) ? <Stars v={avg(w)} size={10} /> : '평가 없음', '평가 ' + nStars(w)], [fnum(w.plays || 0), '번', '실행'], [fnum(nLikes(w)), '명', '좋아요'], ['v' + (w.ver || 1), ago(w.updatedAt), '버전'], [catL(w.cat), w.kind === 'code' ? '코드' : '링크', '분류']].map(([a, b, c], i) => (
          <div key={i} className={cx('flex min-w-[96px] flex-col items-center gap-1 px-2 text-center', i && 'border-l border-white/10')}>
            <span className="text-[11.5px] font-semibold uppercase text-mist/80">{c}</span><b className="text-[20px] font-black text-white">{a}</b><span className="text-[11.5px] text-mist">{b}</span>
          </div>
        ))}
      </div>

      {(w.notes || []).length > 0 && (
        <section className="mt-9 px-5">
          <div className="mb-2 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">새로운 소식</h2>{(w.notes || []).length > 1 && <button type="button" onClick={() => setNotesAll(!notesAll)} className="press text-[14px] font-semibold text-ice">{notesAll ? '접기' : '버전 기록'}</button>}</div>
          {(notesAll ? w.notes! : w.notes!.slice(0, 1)).map((n, i) => (
            <div key={i} className="rise border-b border-white/[0.07] py-2.5 last:border-0" style={{ '--d': i * 30 + 'ms' } as CSSProperties}>
              <div className="flex justify-between text-[13px] text-mist"><b className="text-white/90">버전 {n.v}</b><span>{ago(n.at)}</span></div>
              <p className="mt-1 text-[15px] leading-relaxed text-white/85">{n.t}</p>
            </div>
          ))}
        </section>
      )}

      {(w.shots || []).length > 0 && (
        <section className="mt-9">
          <h2 className="mb-3 px-5 text-[21px] font-extrabold text-white">미리 보기</h2>
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5">{w.shots!.map((s, i) => <img key={i} src={s} alt={w.title + ' 화면 ' + (i + 1)} className="h-[360px] shrink-0 snap-start rounded-[22px] object-cover ring-1 ring-white/10" />)}</div>
        </section>
      )}

      {w.desc && (
        <section className="mt-9 px-5">
          <p className={cx('whitespace-pre-wrap text-[15.5px] leading-[1.7] text-white/85', !more && 'line-clamp-4')}>{w.desc}</p>
          {!more && w.desc.split('\n').length + w.desc.length / 60 > 4 && <button type="button" onClick={() => setMore(true)} className="press mt-1 text-[15px] font-semibold text-ice">더 보기</button>}
        </section>
      )}

      {road.length > 0 && S && (
        <section className="mt-9">
          <SectionHead t="다음 업데이트 계획" sub={S.name + '의 개발 로드맵에서'} onMore={() => nav.openDev(S, { road: true })} />
          <div className="flex flex-col gap-3 px-5">{road.slice(0, 3).map((x, i) => <RoadCard key={x.id} S={S} x={x} i={i} />)}</div>
        </section>
      )}

      {/* 평가 및 리뷰 */}
      <section className="mt-10 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">평가 및 리뷰</h2><button type="button" onClick={() => setRv('review')} className="press text-[15px] font-semibold text-ice">리뷰 쓰기</button></div>
        <div className="flex items-center gap-5">
          <div className="text-center"><b className="block text-[54px] font-black leading-none text-white">{nStars(w) ? avg(w).toFixed(1) : '–'}</b><span className="text-[12.5px] font-semibold text-mist">5점 만점 · {nStars(w)}명</span></div>
          <div className="flex flex-1 flex-col gap-1">{dist.map((n, i) => (
            <div key={i} className="flex items-center gap-2"><span className="w-3 text-right text-[11px] text-mist">{5 - i}</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="bar block h-full rounded-full bg-ice" style={{ width: (nStars(w) ? n / nStars(w) * 100 : 0) + '%' }} /></span></div>
          ))}</div>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-[18px] bg-deep/70 px-4 py-3 ring-1 ring-ice/[0.07]">
          <span className="text-[14px] font-semibold text-white">{myStar ? '내 별점' : '눌러서 평가하기'}</span>
          <span className="flex gap-1">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" aria-label={n + '점'} onClick={() => act.star(w, n)} className="press grid size-9 place-items-center"><Star size={26} className={n <= myStar ? 'fill-ice text-ice' : 'text-mist/50'} /></button>)}</span>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          {reviews.length ? reviews.slice(0, 6).map((x, i) => <Review key={x.id} x={x} nick={(members[x.uid] || {}).nick || '크루원'} star={(w.stars || {})[x.uid]} mine={x.uid === uid} i={i} />) : <p className="py-4 text-center text-[14px] text-mist">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>}
        </div>
      </section>

      {/* 피드백 */}
      <section className="mt-10 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">피드백 <small className="text-[14px] font-bold text-mist">{fbs.filter(x => x.st !== 'done').length}개 열림</small></h2><button type="button" onClick={() => setRv('fb')} className="press text-[15px] font-semibold text-ice">남기기</button></div>
        <div className="flex flex-col gap-2">
          {fbs.length ? fbs.slice(0, 5).map((x, i) => {
            const up = !!(x.ups || {})[uid || '']; const T = FB[x.fb || 'idea'] || FB.idea
            return (
              <div key={x.id} className="rise flex items-start gap-3 rounded-[18px] bg-deep/60 p-3.5 ring-1 ring-ice/[0.06]" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
                <span className="mt-0.5 shrink-0 rounded-[7px] px-1.5 py-0.5 text-[11px] font-black" style={{ color: T.c, background: T.c + '22' }}>{T.l}</span>
                <span className="min-w-0 flex-1"><p className="text-[14.5px] leading-relaxed text-white/90">{x.t}</p><span className="text-[12px] text-mist">{(members[x.uid] || {}).nick || '크루원'} · {ago(x.at)}{x.st === 'done' ? ' · 반영 완료' : ''}</span></span>
                <button type="button" aria-pressed={up} disabled={x.uid === uid} onClick={() => act.fbUp(x)} className={cx('press flex shrink-0 flex-col items-center rounded-[12px] px-2.5 py-1.5 text-[12px] font-black', up ? 'bg-ice text-deep' : 'bg-white/[0.07] text-ice')}>▲<span>{Object.keys(x.ups || {}).length}</span></button>
              </div>
            )
          }) : <p className="py-4 text-center text-[14px] text-mist">버그나 바라는 점을 알려 주면 제작자가 바로 봐요.</p>}
        </div>
      </section>

      {/* 정보 */}
      <section className="mt-10 px-5">
        <h2 className="mb-2 text-[21px] font-extrabold text-white">정보</h2>
        {[['제공', S ? S.name : '-'], ['분류', catL(w.cat)], ['종류', w.kind === 'code' ? '코드로 올린 앱 · 이 기기에 저장돼요' : '링크로 연결된 앱'], ['크기', bytes(w.size) || '-'], ['버전', 'v' + (w.ver || 1)], ['처음 공개', w.createdAt ? new Date(w.createdAt).toLocaleDateString('ko-KR') : '-'], ['가격', p ? p + ' D-ot' : '무료'], ['리믹스', w.remix === false ? '허용 안 함' : '허용']].map(([a, b]) => (
          <div key={a} className="flex justify-between gap-4 border-b border-white/[0.07] py-3 text-[14.5px]"><span className="text-mist">{a}</span><span className="text-right font-semibold text-white">{b}</span></div>
        ))}
      </section>

      {same.length > 0 && S && (
        <section className="mt-10">
          <SectionHead t={S.name + '의 다른 작품'} onMore={() => nav.openDev(S)} />
          {same.map((x, i) => <AppRow key={x.id} w={x} i={i} onOpen={nav.openApp} onRun={nav.run} />)}
        </section>
      )}
      <div className="h-[calc(env(safe-area-inset-bottom)+120px)]" />

      <BuyDialog w={w} open={buyOpen} onOpenChange={setBuyOpen} />
      <WriteDialog w={w} kind={rv} onClose={() => setRv(null)} />
    </div>
  )
}

function Review({ x, nick, star, mine, i }: { x: Comment; nick: string; star?: number; mine: boolean; i: number }) {
  return (
    <div className="rise rounded-[20px] bg-deep/70 p-4 ring-1 ring-ice/[0.07]" style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
      <div className="flex items-center justify-between gap-2"><b className="text-[14.5px] font-bold text-white">{nick}</b><span className="text-[12px] text-mist">{ago(x.at)}</span></div>
      {star ? <Stars v={star} size={11} className="mt-1" /> : null}
      <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-white/85">{x.t}</p>
      {mine && <button type="button" onClick={() => act.uncomment(x.id)} className="press mt-2 flex items-center gap-1 text-[12.5px] font-semibold text-[#FF9AA8]"><Trash2 size={13} />지우기</button>}
    </div>
  )
}

/** 사기: 밀어서 결제 (GlassSlideToConfirm) */
function BuyDialog({ w, open, onOpenChange }: { w: Work; open: boolean; onOpenChange: (o: boolean) => void }) {
  const me = useStore(s => s.me)
  const nav = useNav()
  const [done, setDone] = useState(false)
  const p = price(w), now = (me && me.coins) || 0
  // 연 순간의 잔액을 기억해요: 결제 뒤에 숫자가 한 번 더 빠져 보이지 않게
  const [have, setHave] = useState(now)
  useEffect(() => { if (open) setHave(now); else setDone(false) }, [open])
  return (
    <GlassDialog open={open} onOpenChange={o => onOpenChange(o)}>
      <GlassDialogContent className="!w-[min(25rem,calc(100%-2rem))]">
        <div className="flex items-center gap-3"><AppIcon w={w} size={56} /><div className="min-w-0"><GlassDialogTitle>{w.title}</GlassDialogTitle><GlassDialogDescription className="!mt-0.5">{done ? '내 앱에 들어왔어요. 언제든 바로 열 수 있어요.' : p + ' D-ot으로 사면 언제든 바로 열 수 있어요.'}</GlassDialogDescription></div></div>
        <div className="flex items-center justify-between rounded-[16px] bg-black/20 px-4 py-3 text-[14px]"><span className="opacity-75">내 D-ot</span><b className={cx('flex items-center gap-1.5', have < p && 'text-[#FF9AA8]')}><Dot size={16} />{have.toLocaleString()} → {Math.max(0, have - p).toLocaleString()}</b></div>
        {have < p && !done ? <p className="text-[13.5px] font-semibold text-[#FF9AA8]">D-ot이 {p - have} 모자라요. DKO에서 모으거나 충전해 주세요.</p> : (
          <GlassSlideToConfirm className="w-full" size="lg" fillClassName="bg-[#7DA0CA] text-[#021024]" pendingLabel="결제하는 중" successLabel="구매 완료" errorLabel="결제하지 못했어요 · 다시 밀어 주세요"
            onConfirm={async () => { await act.buy(w); setDone(true); navigator.vibrate?.([16, 40, 20]) }}>{'밀어서 ' + p + ' D-ot 결제'}</GlassSlideToConfirm>
        )}
        <GlassDialogFooter>
          <GlassDialogClose>{done ? '닫기' : '취소'}</GlassDialogClose>
          {done && <GlassDialogClose variant="solid" onClick={() => setTimeout(() => nav.run(w), 260)}>바로 열기</GlassDialogClose>}
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

/** 리뷰 · 피드백 쓰기 */
function WriteDialog({ w, kind, onClose }: { w: Work; kind: null | 'review' | 'fb'; onClose: () => void }) {
  const [t, setT] = useState(''); const [fb, setFb] = useState<string | null>('idea')
  useEffect(() => { if (kind) setT('') }, [kind])
  return (
    <GlassDialog open={!!kind} onOpenChange={o => { if (!o) onClose() }}>
      <GlassDialogContent>
        <GlassDialogTitle>{kind === 'fb' ? '피드백 남기기' : '리뷰 쓰기'}</GlassDialogTitle>
        <GlassDialogDescription>{kind === 'fb' ? '제작자에게 바로 전달돼요. 버그라면 어떻게 하면 생기는지 적어 주세요.' : w.title + '을(를) 써 본 느낌을 크루에게 알려 주세요.'}</GlassDialogDescription>
        {kind === 'fb' && <GlassSelect label="종류" value={fb} onValueChange={setFb} options={Object.entries(FB).map(([k, v]) => ({ value: k, label: v.l }))} className="!w-full" />}
        <textarea value={t} onChange={e => setT(e.target.value)} maxLength={300} rows={4} placeholder={kind === 'fb' ? '예: 소리를 끄는 버튼이 있으면 좋겠어요' : '좋았던 점, 아쉬운 점'} className="w-full resize-none rounded-[16px] bg-black/25 p-3.5 text-[16px] leading-relaxed text-current outline-none ring-1 ring-white/10 placeholder:opacity-40 focus:ring-2 focus:ring-[#C1E8FF]/50" />
        <GlassDialogFooter>
          <GlassDialogClose>취소</GlassDialogClose>
          <GlassDialogClose variant="solid" disabled={!t.trim()} action={async () => { const ok = await act.comment(w, t, kind === 'fb' ? { fb: fb || 'idea' } : {}); if (ok) toast(kind === 'fb' ? '피드백을 보냈어요. 고마워요!' : '리뷰를 남겼어요', 'ok') }}>{kind === 'fb' ? '보내기' : '올리기'}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
