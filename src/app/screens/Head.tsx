// 탭 위 큰 제목 + 계정 (GlassPopover)
import { type ReactNode } from 'react'
import { LogOut, ExternalLink, ChevronLeft, UserRound } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu'
import { logout, useStore } from '@/lib/store'
import { inDko, toDko } from '@/lib/bridge'
import { Dot } from '../ui'
import { useNav } from '../nav'

export { DKO_URL } from '@/lib/bridge'
import { DKO_URL } from '@/lib/bridge'

export default function Head({ eyebrow, title, children }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode }) {
  const me = useStore(s => s.me), mode = useStore(s => s.mode)
  const nav = useNav()
  const nick = (me && me.nick) || '크루'
  return (
    <header className="flex items-end justify-between gap-3 px-5 pb-4 pt-[calc(env(safe-area-inset-top)+22px)]">
      <div className="head-in min-w-0">
        {inDko() && <GlassButton size="sm" className="mb-2.5 rounded-ctl !pl-2 !pr-3 !text-ice" icon={<ChevronLeft />} iconPosition="start" onClick={toDko} pull={false}>DKO</GlassButton>}
        {eyebrow && <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-mist">{eyebrow}</p>}
        <h1 className="truncate text-[34px] font-black leading-[1.12] tracking-[-0.03em] text-white">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">
        {children}
        <GlassDropdownMenu over="edge">
          <GlassDropdownMenuTrigger asChild>
            <GlassButton size="md" aria-label="내 계정" className="!w-10 !px-0 rounded-btn" pull={false}>
              <span className="grid size-[30px] place-items-center rounded-ctl bg-ice text-[14px] font-black text-deep">{nick.slice(0, 1)}</span>
            </GlassButton>
          </GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="end">
            <GlassDropdownMenuItem onSelect={() => nav.setTab('me')}><UserRound size={16} />{nick} · <Dot size={14} />{((me && me.coins) || 0).toLocaleString()} D-ot</GlassDropdownMenuItem>
            <GlassDropdownMenuSeparator />
            {inDko()
              ? <GlassDropdownMenuItem onSelect={() => toDko()}><ChevronLeft size={16} />DKO로 돌아가기</GlassDropdownMenuItem>
              : <GlassDropdownMenuItem onSelect={() => window.open(DKO_URL, '_blank')}><ExternalLink size={16} />DKO 열기 · D-ot 충전</GlassDropdownMenuItem>}
            {mode !== 'demo' && !inDko() && <GlassDropdownMenuItem onSelect={() => logout()}><LogOut size={16} />로그아웃</GlassDropdownMenuItem>}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>
    </header>
  )
}
