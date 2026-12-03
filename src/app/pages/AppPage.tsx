// 앱 화면: 받기/열기 · 평점 · 새 소식 · 로드맵 · 리뷰 · 피드백 · 정보
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Ellipsis, Heart, Share2, Link2, Plus, Minus, Flag, Trash2, Star, ChevronRight, Play } from 'lucide-react'
import { GlassButton, GlassSlideToConfirm } from '@/components/liquid-glass'
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { act, toast, useStore } from '@/lib/store'
import { ago, avg, bytes, catL, fnum, nLikes, nStars, owns, price, roadPub, type Comment, type Work } from '@/lib/core'
import { AppIcon, AppRow, Dot, Empty, SectionHead, Stars, StudioLogo, cx, SELECT_AZURE, BlueBack, sinkDialog } from '../ui'
import { RoadCard } from '../Road'
import { useNav } from '../nav'
import PageHead from './PageHead'
import { SqItem, SqMenu, SqSep } from '../SqMenu'
import ActionRow from './ActionRow'
import ShareSheet from './ShareSheet'
import { Leaving, StarRate, UpVote } from './Rate'

const FB: Record<string, { l: string; c: string }> = { idea: { l: '제안', c: '#FFC46B' }, bug: { l: '버그', c: '#FF8A9A' }, love: { l: '칭찬', c: '#FF9BC8' } }
export const STORE_URL = 'https://eric1013-pro.github.io/thre3ric-store/'
export const shareUrl = (w: Work) => STORE_URL + '#/app/' + w.id

export default function AppPage({ id, buy }: { id: string; buy?: boolean }) {
  const works = useStore(s => s.works), studios = useStore(s => s.studios), me = useStore(s => s.me), uid = useStore(s => s.uid), isAdmin = useStore(s => s.isAdmin), cms = useStore(s => s.cms), members = useStore(s => s.members)
  const nav = useNav()
  const sc = useRef<HTMLDivElement>(null)
  const w = works.find(x => x.id === id)
  const [buyOpen, setBuyOpen] = useState(!!buy)
  const [rv, setRv] = useState<null | 'review' | 'fb'>(null)
  const [more, setMore] = useState(false)
  const [notesAll, setNotesAll] = useState(false)
  const [rvSort, setRvSort] = useState<string | null>('new')
  const [fbView, setFbView] = useState<string | null>('top')
  const [gone, setGone] = useState<Record<string, 1>>({})
  const [asked, setAsked] = useState(0)
  const [shareOpen, setShareOpen] = useState(false)
  const born = useRef(Date.now())
  if (!w) return <div ref={sc} className="h-full overflow-y-auto"><PageHead scroller={sc} /><Empty t="앱을 찾지 못했어요" sub="내려갔거나 주소가 바뀌었을 수 있어요." /></div>
  const S = studios.find(x => x.id === w.studio)
  const own = owns(me, uid, isAdmin, w, S)
  const p = price(w)
  const inMine = ((me && me.stApps) || []).includes(w.id)
  const liked = !!(w.likes || {})[uid || '']
  const C = (w.cover && w.cover.c) || ['#7DA0CA', '#052659']
  const myReview = cms.find(x => x.w === w.id && !x.fb && !x.re && x.uid === uid)
  const stOf = (x: Comment) => (w.stars || {})[x.uid] || 0
  const reviews = cms.filter(x => x.w === w.id && !x.fb && !x.re).sort((a, b) => rvSort === 'hi' ? stOf(b) - stOf(a) || b.at - a.at : rvSort === 'lo' ? (stOf(a) || 9) - (stOf(b) || 9) || b.at - a.at : b.at - a.at)
  const nUp = (x: Comment) => Object.keys(x.ups || {}).length
  const fbs = cms.filter(x => x.w === w.id && x.fb && (fbView === 'top' || fbView === 'new' || x.fb === fbView)).sort((a, b) => fbView === 'new' ? b.at - a.at : nUp(b) - nUp(a) || b.at - a.at)
  const nFbOpen = cms.filter(x => x.w === w.id && x.fb && x.st !== 'done').length
  const remove = (id: string) => { setGone(g => ({ ...g, [id]: 1 })); navigator.vibrate?.(8); setTimeout(() => act.uncomment(id), 420) }
  const road = roadPub(S).filter(x => x.w === w.id)
  const myStar = (w.stars || {})[uid || ''] || 0
  const dist = [5, 4, 3, 2, 1].map(n => Object.values(w.stars || {}).filter(v => v === n).length)
  const same = S ? works.filter(x => x.studio === S.id && x.id !== w.id).slice(0, 6) : []
  const share = async () => { setShareOpen(true); return false }
  const action = () => own ? nav.run(w) : setBuyOpen(true)
  return (
    <div ref={sc} className="h-full overflow-y-auto overscroll-contain">
      <PageHead scroller={sc} title={w.title} at={170}
        right={<SqMenu label="더 보기" icon={<Ellipsis />}>
          <SqItem i={0} onSelect={share}><Share2 size={16} />공유하기</SqItem>
          <SqItem i={1} onSelect={() => { navigator.clipboard?.writeText(shareUrl(w)).then(() => toast('링크를 복사했어요', 'ok'), () => toast(shareUrl(w))) }}><Link2 size={16} />링크 복사</SqItem>
          <SqSep />
          <SqItem i={2} onSelect={() => act.toggleApp(w.id)}>{inMine ? <Minus size={16} /> : <Plus size={16} />}{inMine ? '내 앱에서 빼기' : '내 앱에 추가'}</SqItem>
          <SqItem i={3} onSelect={() => act.like(w)}><Heart size={16} />{liked ? '좋아요 취소' : '좋아요'}</SqItem>
          {S && <SqItem i={4} onSelect={() => nav.openDev(S, { road: roadPub(S).length > 0 })}><ChevronRight size={16} />{S.name} 페이지</SqItem>}
          <SqSep />
          <SqItem i={5} onSelect={() => setRv('fb')}><Flag size={16} />피드백 · 버그 알리기</SqItem>
        </SqMenu>} />

      {/* 위: 평평한 색면 배경 (유리 막대가 굴절해요) */}
      <div className="relative overflow-hidden pb-6 pt-[calc(var(--sat)+64px)]" style={{ background: C[1] }}>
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
      <ActionRow own={own} price={p} liked={liked} likes={nLikes(w)} onAction={action} onLike={() => act.like(w)} onShare={share} />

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
          <div className="no-bar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5">{w.shots!.map((s, i) => <img key={i} src={s} alt={w.title + ' 화면 ' + (i + 1)} className="h-[360px] shrink-0 snap-start rounded-card object-cover ring-1 ring-white/10" />)}</div>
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
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">평가 및 리뷰</h2><button type="button" onClick={() => setRv('review')} className="press rounded-ctl bg-ice/10 px-3 py-1.5 text-[14px] font-bold text-ice">{myReview ? '내 리뷰 고치기' : '리뷰 쓰기'}</button></div>
        <div className="flex items-center gap-5">
          <div className="text-center"><b className="block text-[54px] font-black leading-none text-white">{nStars(w) ? avg(w).toFixed(1) : '–'}</b><span className="text-[12.5px] font-semibold text-mist">5점 만점 · {nStars(w)}명</span></div>
          <div className="flex flex-1 flex-col gap-1">{dist.map((n, i) => (
            <div key={i} className="flex items-center gap-2"><span className="w-3 text-right text-[11px] text-mist">{5 - i}</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><span className="bar block h-full rounded-full bg-ice" style={{ width: (nStars(w) ? n / nStars(w) * 100 : 0) + '%' }} /></span></div>
          ))}</div>
        </div>
        <div className="mt-4 rounded-card bg-deep/70 px-4 py-3 ring-1 ring-ice/[0.07]">
          <div className="flex items-center justify-between gap-3"><span className="text-[14px] font-semibold text-white">{myStar ? '내 별점' : '눌러서 평가하기'}</span><StarRate value={myStar} onRate={n => { act.star(w, n); if (!reviews.some(r => r.uid === uid)) setAsked(Date.now()) }} size={26} /></div>
          {asked > 0 && <button type="button" key={asked} onClick={() => { setAsked(0); setRv('review') }} className="ask-in press mt-2.5 flex w-full items-center justify-between rounded-btn bg-ice/10 px-3.5 py-2.5 text-[13.5px] font-bold text-ice">고마워요! 한 줄 리뷰도 남길까요?<ChevronRight size={16} /></button>}
        </div>
        {reviews.length > 1 && <div className="mt-5 flex items-center justify-between"><span className="text-[14px] font-bold text-mist">리뷰 {reviews.length}</span><BlueBack><GlassSelect label="" value={rvSort} onValueChange={setRvSort} options={[{ value: 'new', label: '최신순' }, { value: 'hi', label: '별점 높은 순' }, { value: 'lo', label: '별점 낮은 순' }]} className={SELECT_AZURE + ' !w-[10rem]'} /></BlueBack></div>}
        <div className="mt-3 flex flex-col gap-3">
          {reviews.length ? reviews.slice(0, 6).map((x, i) => <Leaving key={x.id} gone={!!gone[x.id]}><Review x={x} nick={(members[x.uid] || {}).nick || '크루원'} star={(w.stars || {})[x.uid]} mine={x.uid === uid} i={i} fresh={x.at > born.current} onRemove={() => remove(x.id)} /></Leaving>) : <p className="py-4 text-center text-[14px] text-mist">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>}
        </div>
      </section>

      {/* 피드백 */}
      <section className="mt-10 px-5">
        <div className="mb-3 flex items-end justify-between"><h2 className="text-[21px] font-extrabold text-white">피드백 <small className="text-[14px] font-bold text-mist">{nFbOpen}개 열림</small></h2><button type="button" onClick={() => setRv('fb')} className="press rounded-ctl bg-ice/10 px-3 py-1.5 text-[14px] font-bold text-ice">남기기</button></div>
        {cms.some(x => x.w === w.id && x.fb) && <div className="mb-3 flex justify-end"><BlueBack><GlassSelect label="" value={fbView} onValueChange={setFbView} options={[{ value: 'top', label: '공감 많은 순' }, { value: 'new', label: '최신순' }, { value: 'bug', label: '버그만' }, { value: 'idea', label: '제안만' }, { value: 'love', label: '칭찬만' }]} className={SELECT_AZURE + ' !w-[10rem]'} /></BlueBack></div>}
        <div className="flex flex-col gap-2">
          {fbs.length ? fbs.slice(0, 5).map((x, i) => {
            const up = !!(x.ups || {})[uid || '']; const T = FB[x.fb || 'idea'] || FB.idea
            return (
              <Leaving key={x.id} gone={!!gone[x.id]}><div className={cx('rise flex items-start gap-3 rounded-card bg-deep/60 p-3.5 ring-1 ring-ice/[0.06]', x.at > born.current && 'cm-new')} style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
                <span className="mt-0.5 shrink-0 rounded-tag px-1.5 py-0.5 text-[11px] font-black" style={{ color: T.c, background: T.c + '22' }}>{T.l}</span>
                <span className="min-w-0 flex-1"><p className="text-[14.5px] leading-relaxed text-white/90">{x.t}</p><span className="text-[12px] text-mist">{(members[x.uid] || {}).nick || '크루원'} · {ago(x.at)}{x.st === 'done' ? ' · 반영 완료' : ''}</span></span>
                {x.uid === uid ? <button type="button" aria-label="지우기" onClick={() => remove(x.id)} className="press grid size-9 shrink-0 place-items-center rounded-ctl bg-white/[0.06] text-[#FF9AA8]"><Trash2 size={15} /></button>
                  : <UpVote on={up} n={nUp(x)} onClick={() => act.fbUp(x)} />}
              </div></Leaving>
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
      <div className="h-[calc(var(--sab)+120px)]" />

      <BuyDialog w={w} open={buyOpen} onOpenChange={setBuyOpen} />
      <WriteDialog w={w} kind={rv} mine={myReview} onClose={() => setRv(null)} />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} url={shareUrl(w)} head={<AppIcon w={w} size={52} />}
        it={{ k: 'work', lab: 'THRE3RIC STORE', t: w.title, s: [S && S.name, (w.desc || '').split('\n')[0]].filter(Boolean).join(' · ').slice(0, 80), text: shareUrl(w), link: { work: w.id } }} />
    </div>
  )
}

function Review({ x, nick, star, mine, i, fresh, onRemove }: { x: Comment; nick: string; star?: number; mine: boolean; i: number; fresh?: boolean; onRemove: () => void }) {
  return (
    <div className={cx('rise rounded-card bg-deep/70 p-4 ring-1 ring-ice/[0.07]', fresh && 'cm-new')} style={{ '--d': i * 35 + 'ms' } as CSSProperties}>
      <div className="flex items-center justify-between gap-2"><b className="text-[14.5px] font-bold text-white">{nick}</b><span className="text-[12px] text-mist">{ago(x.at)}</span></div>
      {star ? <Stars v={star} size={11} className="mt-1" /> : null}
      <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-white/85">{x.t}</p>
      {mine && <button type="button" onClick={onRemove} className="press mt-2 flex items-center gap-1 rounded-ctl bg-[#FF9AA8]/10 px-2.5 py-1 text-[12.5px] font-semibold text-[#FF9AA8]"><Trash2 size={13} />지우기</button>}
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
        <div className="flex items-center justify-between rounded-btn bg-black/20 px-4 py-3 text-[14px]"><span className="opacity-75">내 D-ot</span><b className={cx('flex items-center gap-1.5', have < p && 'text-[#FF9AA8]')}><Dot size={16} />{have.toLocaleString()} → {Math.max(0, have - p).toLocaleString()}</b></div>
        {have < p && !done ? <p className="text-[13.5px] font-semibold text-[#FF9AA8]">D-ot이 {p - have} 모자라요. DKO에서 모으거나 충전해 주세요.</p> : (
          <GlassSlideToConfirm className="w-full" size="lg" fillClassName="bg-[#7DA0CA] text-[#021024]" pendingLabel="결제하는 중" successLabel="구매 완료" errorLabel="결제하지 못했어요 · 다시 밀어 주세요"
            onConfirm={async () => { await act.buy(w); setDone(true); navigator.vibrate?.([16, 40, 20]) }}>{'밀어서 ' + p + ' D-ot 결제'}</GlassSlideToConfirm>
        )}
        <GlassDialogFooter>
          <GlassDialogClose action={() => sinkDialog()}>{done ? '닫기' : '취소'}</GlassDialogClose>
          {done && <GlassDialogClose variant="solid" action={async () => { await sinkDialog(260); setTimeout(() => nav.run(w), 60) }}>바로 열기</GlassDialogClose>}
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}

/** 리뷰 · 피드백 쓰기 */
function WriteDialog({ w, kind: kind0, mine: my, onClose }: { w: Work; kind: null | 'review' | 'fb'; mine?: Comment; onClose: () => void }) {
  const uid = useStore(s => s.uid)
  const mine = (w.stars || {})[uid || ''] || 0
  // 닫히는 동안에도 내용이 그대로 있어야 창이 자연스럽게 줄어들어요 (마지막 종류를 기억)
  const last = useRef<'review' | 'fb'>('review'); if (kind0) last.current = kind0
  const kind = last.current
  const edit = kind === 'review' && !!my
  const [t, setT] = useState(''); const [fb, setFb] = useState<string | null>('idea')
  useEffect(() => { if (kind0) setT(kind0 === 'review' && my ? my.t : '') }, [kind0])
  return (
    <GlassDialog open={!!kind0} onOpenChange={o => { if (!o) onClose() }}>
      <GlassDialogContent>
        <GlassDialogTitle>{kind === 'fb' ? '피드백 남기기' : edit ? '내 리뷰 고치기' : '리뷰 쓰기'}</GlassDialogTitle>
        <GlassDialogDescription>{kind === 'fb' ? '제작자에게 바로 전달돼요. 버그라면 어떻게 하면 생기는지 적어 주세요.' : w.title + '을(를) 써 본 느낌을 크루에게 알려 주세요.'}</GlassDialogDescription>
 {kind === 'review' && <div className="flex justify-center rounded-btn bg-black/20 py-2"><StarRate value={mine} onRate={n => act.star(w, n)} size={28} /></div>}
        {kind === 'fb' && <GlassSelect label="종류" value={fb} onValueChange={setFb} options={Object.entries(FB).map(([k, v]) => ({ value: k, label: v.l }))} className="!w-full" />}
        <div className="relative"><textarea value={t} onChange={e => setT(e.target.value)} maxLength={300} rows={4} placeholder={kind === 'fb' ? '예: 소리를 끄는 버튼이 있으면 좋겠어요' : '좋았던 점, 아쉬운 점'} className="w-full resize-none rounded-btn bg-black/25 p-3.5 text-[16px] leading-relaxed text-current outline-none ring-1 ring-white/10 placeholder:opacity-40 focus:ring-2 focus:ring-[#C1E8FF]/50" /><span className={cx('pointer-events-none absolute bottom-2.5 right-3 text-[11.5px] font-bold tabular-nums transition-colors', t.length > 270 ? 'text-[#FF9AA8]' : 'opacity-40')}>{t.length}/300</span></div>
        <GlassDialogFooter>
          <GlassDialogClose action={() => sinkDialog()}>취소</GlassDialogClose>
          <GlassDialogClose variant="solid" disabled={!t.trim()} action={async () => { await new Promise(r => setTimeout(r, 140)); const p = sinkDialog(); const ok = edit ? await act.editComment(my!.id, t) : await act.comment(w, t, kind === 'fb' ? { fb: fb || 'idea' } : {}); await p; if (ok) toast(kind === 'fb' ? '피드백을 보냈어요. 고마워요!' : edit ? '리뷰를 고쳤어요' : '리뷰를 남겼어요', 'ok') }}>{kind === 'fb' ? '보내기' : edit ? '고치기' : '올리기'}</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
