// 실행기: 앱과 분리된 상자(sandbox · 다른 출처)에서 돌아가요.
// 화면이 다시 그려져도 앱이 처음부터 다시 열리지 않게, 코드를 한 번만 상자에 넣어요 (DKO에서 고친 "가끔 새로고침" 문제).
import { useEffect, useMemo, useRef, useState } from 'react'
import { Ellipsis, RotateCcw, Info, Share2, X } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu'
import { act, toast } from '@/lib/store'
import { stWrap, lsSave } from '@/lib/sandbox'
import type { Work } from '@/lib/core'
import { AppIcon } from '../ui'
import { useNav } from '../nav'
import { shareUrl } from './AppPage'

export default function Player({ w, onClose }: { w: Work; onClose: () => void }) {
  const nav = useNav()
  const [code, setCode] = useState<string | null>(w.kind === 'code' ? null : '')
  const [k, setK] = useState(0)
  const [ld, setLd] = useState(true)
  const [out, setOut] = useState(false)
  const fr = useRef<HTMLIFrameElement>(null)
  useEffect(() => { if (w.kind === 'code') act.code(w.id).then(x => setCode(x || '<p style="color:#fff;font:16px system-ui;padding:20px">코드를 불러오지 못했어요.</p>')); act.play(w); document.documentElement.classList.add('playing'); return () => document.documentElement.classList.remove('playing') }, [])
  useEffect(() => { const f = (e: MessageEvent) => { if (!fr.current || e.source !== fr.current.contentWindow || !e.data || !e.data.__dkoLs) return; lsSave(w.id, e.data.d) }; window.addEventListener('message', f); return () => window.removeEventListener('message', f) }, [w.id])
  // 코드는 한 번만 감싸요: 다시 그려질 때마다 srcdoc이 바뀌면 iframe이 새로고침돼요
  const doc = useMemo(() => (code == null || w.kind !== 'code') ? null : stWrap(code, w.id), [code, k])
  const close = () => { setOut(true); setTimeout(onClose, 380) }
  return (
    <div className={'player fixed inset-0 z-[70] flex flex-col bg-abyss' + (out ? ' out' : '')} role="dialog" aria-label={w.title}>
      <div className="relative flex-1 overflow-hidden">
        {w.kind === 'code'
          ? (doc != null && <iframe key={k} ref={fr} title={w.title} srcDoc={doc} onLoad={() => setLd(false)} sandbox="allow-scripts allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay" className="absolute inset-0 size-full border-0 bg-white" />)
          : <iframe key={k} ref={fr} title={w.title} src={w.url} onLoad={() => setLd(false)} sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" className="absolute inset-0 size-full border-0 bg-white" />}
        {ld && <div className="absolute inset-0 grid place-items-center bg-abyss"><div className="flex flex-col items-center gap-4"><AppIcon w={w} size={84} className="loading-pop" /><span className="text-[14px] font-semibold text-mist">{w.title} 여는 중</span></div></div>}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-[calc(env(safe-area-inset-top)+8px)]">
        <GlassButton size="md" aria-label="닫기" className="pointer-events-auto !w-10 !px-0 rounded-[14px]" icon={<X />} iconPosition="start" onClick={close} pull={false}>{''}</GlassButton>
        <span className="pointer-events-auto">
          <GlassDropdownMenu over="edge">
            <GlassDropdownMenuTrigger aria-label="앱 메뉴" className="!h-10 !w-[54px] !px-0"><Ellipsis /></GlassDropdownMenuTrigger>
            <GlassDropdownMenuContent align="end">
              <GlassDropdownMenuItem onSelect={() => { setLd(true); setK(x => x + 1) }}><RotateCcw size={16} />처음부터 다시</GlassDropdownMenuItem>
              <GlassDropdownMenuItem onSelect={() => { close(); setTimeout(() => nav.openApp(w), 400) }}><Info size={16} />앱 정보 · 리뷰</GlassDropdownMenuItem>
              <GlassDropdownMenuItem onSelect={async () => { const u = shareUrl(w); try { if (navigator.share) await navigator.share({ title: w.title, url: u }); else { await navigator.clipboard.writeText(u); toast('링크를 복사했어요', 'ok') } } catch { } }}><Share2 size={16} />공유하기</GlassDropdownMenuItem>
            </GlassDropdownMenuContent>
          </GlassDropdownMenu>
        </span>
      </div>
    </div>
  )
}
