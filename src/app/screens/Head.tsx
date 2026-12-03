// 탭 위 큰 제목 + 계정 (GlassPopover)
import { type ReactNode } from 'react'
import { LogOut, ExternalLink, ChevronLeft, UserRound } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { SqHead, SqItem, SqMenu, SqSep } from '../SqMenu'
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
    <header className="flex items-end justify-between gap-3 px-5 pb-4 pt-[calc(var(--sat)+22px)]">
      <div className="head-in min-w-0">
        {inDko() && <GlassButton material="tinted" size="sm" className="mb-2.5 rounded-ctl bg-azure !pl-2 !pr-3 !text-white shadow-[0_6px_16px_-6px_rgba(58,91,217,.9)]" icon={<ChevronLeft />} iconPosition="start" onClick={toDko} pull={false}>DKO</GlassButton>}
        {eyebrow && <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-mist">{eyebrow}</p>}
        <h1 className="truncate text-[34px] font-black leading-[1.12] tracking-[-0.03em] text-white">{title}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-2 pb-1">
        {children}
        <SqMenu label="내 계정" icon={<span className="grid size-[28px] place-items-center rounded-ctl bg-ice text-[14px] font-black text-deep">{nick.slice(0, 1)}</span>} width={248}>
          <SqHead><b className="block text-[16px] font-extrabold">{nick}</b><span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-bold text-ice"><Dot size={14} />{((me && me.coins) || 0).toLocaleString()} D-ot</span><span className="mt-0.5 block text-[11.5px] text-mist">{mode === 'demo' ? '예시 데이터로 보는 중이에요' : 'DKO 계정으로 로그인했어요'}</span></SqHead>
          <SqSep />
          <SqItem i={0} onSelect={() => nav.setTab('me')}><UserRound />마이페이지 · 내 스튜디오</SqItem>
          {inDko()
            ? <SqItem i={1} onSelect={() => toDko()}><ChevronLeft />DKO로 돌아가기</SqItem>
            : <SqItem i={1} onSelect={() => window.open(DKO_URL, '_blank')}><ExternalLink />DKO 열기 · D-ot 충전</SqItem>}
          {mode !== 'demo' && !inDko() && <SqItem i={2} danger onSelect={() => logout()}><LogOut />로그아웃</SqItem>}
        </SqMenu>
      </div>
    </header>
  )
}
