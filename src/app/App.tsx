// 빌드 확인용 임시 화면 (곧 진짜 스토어로 바뀌어요)
import { useState } from 'react'
import { GlassButton, GlassTabs, GlassCard, GlassSlideToConfirm } from '@/components/liquid-glass'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuTrigger } from '@/components/liquid-glass/glass-dropdown-menu'
import { GlassPopover, GlassPopoverContent, GlassPopoverTitle, GlassPopoverTrigger } from '@/components/liquid-glass/glass-popover'
import { GlassSearch } from '@/components/liquid-glass/glass-search'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { Wordmark } from '@/brand/Wordmark'

export default function App() {
  const [t, setT] = useState('a'); const [s, setS] = useState<string | null>('x'); const [on, setOn] = useState(true)
  return (
    <div className="min-h-dvh bg-abyss p-6 text-white flex flex-col gap-6">
      <Wordmark height={30} />
      <div className="relative h-24 rounded-3xl bg-steel"><div className="absolute left-4 top-4 h-16 w-40 rounded-2xl bg-ice" /></div>
      <GlassTabs aria-label="t" value={t} onValueChange={setT} options={[{ value: 'a', label: '투데이' }, { value: 'b', label: '앱' }, { value: 'c', label: '게임' }]} />
      <GlassButton>받기</GlassButton>
      <GlassSelect label="정렬" value={s} onValueChange={setS} options={[{ value: 'x', label: '추천순' }, { value: 'y', label: '최신순' }]} />
      <GlassDropdownMenu over="center"><GlassDropdownMenuTrigger>더 보기</GlassDropdownMenuTrigger><GlassDropdownMenuContent><GlassDropdownMenuItem onSelect={() => {}}>공유</GlassDropdownMenuItem></GlassDropdownMenuContent></GlassDropdownMenu>
      <GlassPopover><GlassPopoverTrigger>정보</GlassPopoverTrigger><GlassPopoverContent><GlassPopoverTitle>안녕</GlassPopoverTitle></GlassPopoverContent></GlassPopover>
      <GlassSearch label="검색" placeholder="검색" layers={[{ value: 'apps', label: '앱', items: [{ value: 'a', label: '에임 연습장' }] }]} onAction={() => {}} />
      <Switch label="무료만" checked={on} onChange={setOn} />
      <GlassCard className="p-5">카드</GlassCard>
      <GlassSlideToConfirm onConfirm={() => new Promise(r => setTimeout(r, 800))} pendingLabel="결제 중" successLabel="완료">밀어서 결제</GlassSlideToConfirm>
    </div>
  )
}
