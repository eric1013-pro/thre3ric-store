// 실행기: 위에 얇은 머리(닫기 · 앱 이름 · 사이트로 · 메뉴), 아래는 앱이 화면을 다 써요.
// 코드 앱은 다른 출처 상자(sandbox)에서, 링크 앱은 그 사이트를 그대로 안에 띄워요 (DKO 실행기와 같은 방식).
// SPACE의 미리 실행(_code: 아직 안 올린 코드)도 같은 상자에서 돌아요. 미리 실행은 실행 수에 안 들어가요.
import { useEffect, useMemo, useRef, useState } from 'react'
import { act, toast, useStore } from '@/lib/store'
import { stWrap, lsSave } from '@/lib/sandbox'
import type { Work } from '@/lib/core'
import { AppIcon, cx } from '../kit'
import { Ic } from '../icons'
import { MenuButton, MenuItem, MenuSep } from '../morph'
import { useNav } from '../nav'
import { shareUrl } from './AppPage'

const isWeb = (u?: string) => !!u && /^https?:\/\//i.test(u)

export default function Player({ w, onClose }: { w: Work & { _code?: string }; onClose: () => void }) {
  const nav = useNav()
  const studios = useStore(s => s.studios)
  const S = studios.find(x => x.id === w.studio)
  const draft = w._code != null || w.id === 'draft'
  const [code, setCode] = useState<string | null>(w.kind === 'code' ? (w._code != null ? w._code : null) : '')
  const [k, setK] = useState(0), [ld, setLd] = useState(true), [slow, setSlow] = useState(false), [out, setOut] = useState(false), [fs, setFs] = useState(false)
  const fr = useRef<HTMLIFrameElement>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (w.kind === 'code' && w._code == null) act.code(w.id).then(x => setCode(x || '<p style="color:#fff;font:16px system-ui;padding:20px">코드를 불러오지 못했어요.</p>'))
    if (!draft) act.play(w)
    document.documentElement.classList.add('playing'); return () => document.documentElement.classList.remove('playing')
  }, [])
  useEffect(() => { const f = (e: MessageEvent) => { if (!fr.current || e.source !== fr.current.contentWindow || !e.data || !e.data.__dkoLs) return; if (!draft) lsSave(w.id, e.data.d) }; window.addEventListener('message', f); return () => window.removeEventListener('message', f) }, [w.id])
  // 링크 앱이 오래 걸리면(그 사이트가 안에 띄우는 걸 막았을 수 있어요) 바로 가는 길을 보여 줘요
  useEffect(() => { setLd(true); setSlow(false); const a = setTimeout(() => setSlow(true), 3500), b = setTimeout(() => setLd(false), 9000); return () => { clearTimeout(a); clearTimeout(b) } }, [k, code])
  useEffect(() => { const f = () => { if (!document.fullscreenElement) setFs(false) }; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f) }, [])
  const doc = useMemo(() => (code == null || w.kind !== 'code') ? null : stWrap(code, draft ? 'draft' : w.id), [code, k])
  const close = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); setOut(true); setTimeout(onClose, 380) }
  const web = w.kind !== 'code' && isWeb(w.url)
  const site = () => { if (w.url) window.open(w.url, '_blank', 'noopener') }
  // 전체 화면: 기기가 지원하면 진짜 전체 화면, 아니면 머리 막대를 접어요
  const full = async () => { setFs(true); try { await box.current?.requestFullscreen?.({ navigationUI: 'hide' } as any) } catch { } }
  const exitFull = () => { setFs(false); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}) }
  const reload = () => { setK(x => x + 1); toast('새로고침했어요') }
  return (
    <div ref={box} className={cx('player fixed inset-0 z-[70] flex flex-col bg-bg', out && 'out', fs && 'fs')} role="dialog" aria-label={w.title + ' 실행'}>
      <header className="pl-head relative z-10 flex items-center gap-2.5 bg-bg px-3 pb-2 pt-[calc(var(--sat)+8px)]">
        <button type="button" aria-label="닫기" onClick={close} className="ibtn btn-glass"><Ic n="chevD" s={21} w={2.3} /></button>
        <AppIcon w={w} size={34} />
        <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[15px] font-extrabold text-tx">{w.title}</b><small className="block truncate text-[11.5px] font-semibold text-tx2">{draft ? '미리 실행 · 아직 공개 전' : ((S && S.name) || 'E3 STORE') + ' · ' + (web ? new URL(w.url!).host : '실행 중')}</small></span>
        {web && <button type="button" aria-label="사이트로 가기" onClick={site} className="ibtn btn-glass"><Ic n="external" s={19} /></button>}
        <button type="button" aria-label="새로고침" onClick={reload} className="ibtn btn-glass"><Ic n="refresh" s={19} /></button>
        <MenuButton label="앱 메뉴">
          <MenuItem i={0} icon="expand" onSelect={full}>전체 화면</MenuItem>
          <MenuItem i={1} icon="refresh" onSelect={reload}>새로고침</MenuItem>
          {!draft && <><MenuSep />
            <MenuItem i={2} icon="info" onSelect={() => { close(); setTimeout(() => nav.openApp(w), 400) }}>앱 정보 · 리뷰</MenuItem>
            <MenuItem i={3} icon="share" onSelect={async () => { const u = shareUrl(w); try { if (navigator.share) await navigator.share({ title: w.title, url: u }); else { await navigator.clipboard.writeText(u); toast('링크를 복사했어요', 'ok') } } catch { } }}>공유하기</MenuItem></>}
        </MenuButton>
      </header>
      <div className="pl-body relative flex-1 overflow-hidden">
        {w.kind === 'code'
          ? (doc != null && <iframe key={k} ref={fr} title={w.title} srcDoc={doc} onLoad={() => setLd(false)} sandbox="allow-scripts allow-pointer-lock allow-popups allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay" className="absolute inset-0 size-full border-0 bg-white" />)
          : <iframe key={k} ref={fr} title={w.title} src={w.url} onLoad={() => setLd(false)} sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms" referrerPolicy="no-referrer" allow="fullscreen; gamepad; autoplay; clipboard-write" className="absolute inset-0 size-full border-0 bg-white" />}
        {ld && <div className="absolute inset-0 grid place-items-center bg-bg">
          <div className="flex flex-col items-center gap-4">
            <AppIcon w={w} size={84} className="loading-pop" />
            <span className="text-[14px] font-semibold text-tx2">{w.title} 여는 중</span>
            <span className="pl-bar h-1 w-28 overflow-hidden rounded-tag bg-fill"><i className="block h-full w-1/3 rounded-tag bg-acc" /></span>
            {web && slow && <button type="button" onClick={site} className="btn sm btn-glass rise mt-2"><Ic n="external" s={15} />안 열리면 사이트로 바로 가기</button>}
          </div>
        </div>}
      </div>
      {fs && <button type="button" onClick={exitFull} className="btn sm btn-glass swap-in absolute right-3 top-[calc(var(--sat)+8px)] z-20"><Ic n="shrink" s={14} />나가기</button>}
    </div>
  )
}
