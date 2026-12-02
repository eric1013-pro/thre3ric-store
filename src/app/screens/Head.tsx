// 탭 위 큰 제목 + 계정 (GlassPopover)
import { type ReactNode } from 'react'
import { LogOut, ExternalLink } from 'lucide-react'
import { GlassPopover, GlassPopoverClose, GlassPopoverContent, GlassPopoverDescription, GlassPopoverTitle, GlassPopoverTrigger } from '@/components/liquid-glass/glass-popover'
import { logout, useStore } from '@/lib/store'
import { Dot } from '../ui'

export const DKO_URL = 'https://overwatche3-6508d.web.app'

export default function Head({ eyebrow, title, children }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode }) {
  const me = useStore(s => s.me), mode = useStore(s => s.mode)
  const nick = (me && me.nick) || '크루'
  return (
    <header className="flex items-end justify-between gap-3 px-5 pb-4 pt-[calc(env(safe-area-inset-top)+22px)]">
      <div className="head-in min-w-0">
        {eyebrow && <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-mist">{eyebrow}</p>}
        <h1 className="truncate text-[34px] font-black leading-[1.12] tracking-[-0.03em] text-white">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">
        {children}
        <GlassPopover from="top">
          <GlassPopoverTrigger aria-label="내 계정" className="!h-10 !w-10 !px-0">
            <span className="grid size-8 place-items-center rounded-[11px] bg-ice text-[15px] font-black text-deep">{nick.slice(0, 1)}</span>
          </GlassPopoverTrigger>
          <GlassPopoverContent over="edge" side="bottom" align="end" className="w-72">
            <GlassPopoverTitle>{nick}</GlassPopoverTitle>
            <GlassPopoverDescription>
              <span className="mt-1 flex items-center gap-1.5 text-[15px] font-bold"><Dot size={17} />{(me && me.coins) || 0} D-ot</span>
              <span className="mt-1 block text-[12.5px] opacity-70">{mode === 'demo' ? '예시 데이터로 보는 중이에요' : 'DKO 계정으로 로그인했어요'}</span>
            </GlassPopoverDescription>
            <div className="mt-3 flex flex-col gap-1.5">
              <GlassPopoverClose onClick={() => window.open(DKO_URL, '_blank')}><ExternalLink size={16} />DKO 열기 · D-ot 충전</GlassPopoverClose>
              <GlassPopoverClose onClick={() => logout()}><LogOut size={16} />로그아웃</GlassPopoverClose>
            </div>
          </GlassPopoverContent>
        </GlassPopover>
      </div>
    </header>
  )
}
