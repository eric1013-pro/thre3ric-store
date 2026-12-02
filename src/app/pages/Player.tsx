// 실행기: 위에 얇은 머리(뒤로 · 앱 이름 · 사이트로 · 메뉴), 아래는 앱이 화면을 다 써요.
// 코드 앱은 다른 출처 상자(sandbox)에서, 링크 앱은 그 사이트를 그대로 안에 띄워요 (DKO 실행기와 같은 방식).
// 화면이 다시 그려져도 앱이 처음부터 다시 열리지 않게, 코드는 한 번만 상자에 넣어요.
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, Ellipsis, RotateCcw, Info, Share2, ExternalLink, Maximize2, Minimize2 } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu'
import { act, toast, useStore } from '@/lib/store'
import { stWrap, lsSave } from '@/lib/sandbox'
import type { Work } from '@/lib/core'
import { AppIcon, cx } from '../ui'
import { useNav } from '../nav'
import { shareUrl } from './AppPage'

const isWeb = (u?: string) => !!u && /^https?:\/\//i.test(u)

export default function Player({ w, onClose }: { w: Work; onClose: () => void }) {
  const nav = useNav()
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const [code, setCode] = useState<string | null>(w.kind === 'code' ? null : '')
  const [k, setK] = useState(0)
  const [ld, setLd] = useState(true)
  const [slow, setSlow] = useState(false)
  const [out, setOut] = useState(false)
  const [fs, setFs] = useState(false)
  const fr = useRef<HTMLIFrameElement>(null)
  useEffect(() => { if (w.kind === 'code') act.code(w.id).then(x => setCode(x || '<p style="color:#fff;font:16px system-ui;padding:20px">코드를 불러오지 못했어요.</p>')); act.play(w); document.documentElement.classList.add('playing'); return () => document.documentElement.classList.remove('playing') }, [])
  useEffect(() => { const f = (e: MessageEvent) => { if (!fr.current || e.source !== fr.current.contentWindow || !e.data || !e.data.__dkoLs) return; lsSave(w.id, e.data.d) }; window.addEventListener('message', f); return () => window.removeEventListener('message', f) }, [w.id])
  // 링크 앱이 오래 걸리면(그 사이트가 안에 띄우는 걸 막았을 수 있어요) 바로 가는 길을 보여 줘요
  useEffect(() => { setLd(true); setSlow(false); const a = setTimeout(() => setSlow(true), 3500), b = setTimeout(() => setLd(false), 9000); return () => { clearTimeout(a); clearTimeout(b) } }, [k, code])
  const doc = useMemo(() => (code == null || w.kind !== 'code') ? null : stWrap(code, w.id), [code, k])
  const close = () => { setOut(true); setTimeout(onClose, 380) }
  const web = w.kind !== 'code' && isWeb(w.url)
  const site = () => { if (w.url) window.open(w.url, '_blank', 'noopener') }
  return (
    <div className={cx('player fixed inset-0 z-[70] flex flex-col bg-abyss', out && 'out', fs && 'fs')} role="dialog" aria-label={w.title + ' 실행'}>
      <header className="pl-head relative z-10 flex items-center gap-2.5 bg-abyss px-3 pb-2 pt-[calc(env(safe-area-inset-top)+8px)]">
        <GlassButton size="md" aria-label="닫기" className="!w-10 !px-0 rounded-btn" icon={<ChevronLeft />} iconPosition="start" onClick={close} pull={false}>{''}</GlassButton>
        <AppIcon w={w} size={34} />
        <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[15px] font-extrabold text-white">{w.title}</b><small className="block truncate text-[11.5px] font-semibold text-mist">{(S && S.name) || 'THRE3RIC STORE'} · {web ? new URL(w.url!).host : '실행 중'}</small></span>
        {web && <GlassButton size="md" aria-label="사이트로 가기" className="!w-10 !px-0 rounded-btn" icon={<ExternalLink />} iconPosition="start" onClick={site} pull={false}>{''}</GlassButton>}
        <GlassDropdownMenu over="edge">
          <GlassDropdownMenuTrigger asChild><GlassButton size="md" aria-label="앱 메뉴" className="!w-10 !px-0 rounded-btn" icon={<Ellipsis />} iconPosition="start" pull={false}>{''}</GlassButton></GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="end">
            <GlassDropdownMenuItem onSelect={() => setFs(true)}><Maximize2 size={16} />전체 화면</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={() => setK(x => x + 1)}><RotateCcw size={16} />처음부터 다시</GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem onSelect={() => { close(); setTimeout(() => nav.openApp(w), 400) }}><Info size={16} />앱 정보 · 리뷰</GlassDropdownMenuItem>
            <GlassDropdownMenuItem onSelect={async () => { const u = shareUrl(w); try { if (navigator.share) await navigator.share({ title: w.title, url: u }); else { await navigator.clipboard.writeText(u); toast('링크를 복사했어요', 'ok') } } catch { } }}><Share2 size={16} />공유하기</GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </header>
      <div className="pl-body relative flex-1 overflow-hidden">
        {w.kind === 'code'
          ? (doc != null && <iframe key={k} ref={fr} title={w.title} srcDoc={doc} onLoad={() => setLd(false)} sandbox="allow-scripts allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay" className="absolute inset-0 size-full border-0 bg-white" />)
          : <iframe key={k} ref={fr} title={w.title} src={w.url} onLoad={() => setLd(false)} sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay; clipboard-write" className="absolute inset-0 size-full border-0 bg-white" />}
        {ld && <div className="pl-ld absolute inset-0 grid place-items-center bg-abyss">
          <div className="flex flex-col items-center gap-4">
            <AppIcon w={w} size={84} className="loading-pop" />
            <span className="text-[14px] font-semibold text-mist">{w.title} 여는 중</span>
            <span className="pl-bar h-1 w-28 overflow-hidden rounded-tag bg-white/10"><i className="block h-full w-1/3 rounded-tag bg-ice" /></span>
            {web && slow && <button type="button" onClick={site} className="rise press mt-2 flex items-center gap-1.5 rounded-btn bg-deep px-4 py-2.5 text-[13.5px] font-bold text-ice ring-1 ring-ice/15"><ExternalLink size={15} />안 열리면 사이트로 바로 가기</button>}
          </div>
        </div>}
      </div>
      {fs && <button type="button" onClick={() => setFs(false)} className="pl-fsx press absolute right-3 top-[calc(env(safe-area-inset-top)+8px)] z-20 flex h-9 items-center gap-1.5 rounded-ctl bg-[#021024]/70 px-3 text-[12.5px] font-bold text-ice ring-1 ring-ice/15 backdrop-blur-xl"><Minimize2 size={14} />나가기</button>}
    </div>
  )
}
