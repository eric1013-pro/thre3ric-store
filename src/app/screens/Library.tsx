// 내 앱: D-ot 지갑 · 내 앱(DKO와 같은 목록) · 산 앱 · 최근 실행 · 설정
import { useState } from 'react'
import { ExternalLink, LogOut } from 'lucide-react'
import { GlassButton, GlassCard } from '@/components/liquid-glass'
import { Switch } from '@/components/liquid-glass/controls/Switch'
import { logout, useStore } from '@/lib/store'
import { AppRow, Dot, Empty, SectionHead } from '../ui'
import { useNav } from '../nav'
import Head, { DKO_URL } from './Head'
import { Credit } from './Today'

export default function Library() {
  const me = useStore(s => s.me), works = useStore(s => s.works), mode = useStore(s => s.mode)
  const nav = useNav()
  const [intro, setIntro] = useState(() => localStorage.getItem('t3-intro') !== 'once')
  const mine = ((me && me.stApps) || []).map(id => works.find(w => w.id === id)).filter(Boolean) as any[]
  const bought = works.filter(w => (me && (me.owned || {})['app:' + w.id]))
  const recent = (() => { try { return JSON.parse(localStorage.getItem('t3-recent') || '[]') } catch { return [] } })().map((id: string) => works.find(w => w.id === id)).filter(Boolean).slice(0, 6)
  return (
    <>
      <Head title="내 앱" />
      <div className="relative px-5">
        <div aria-hidden className="pointer-events-none absolute inset-x-5 top-0 h-[150px] overflow-hidden rounded-[28px] bg-[#052659]">
          <span className="absolute -left-10 -top-14 size-44 rounded-full bg-[#5483B3]" /><span className="absolute right-[-30px] top-12 h-16 w-56 rounded-full bg-[#C1E8FF]" /><span className="absolute left-16 bottom-[-20px] h-14 w-48 rounded-full bg-[#7DA0CA]" />
        </div>
        <GlassCard tint={0.35} blur={2} className="relative flex h-[150px] flex-col justify-between rounded-[28px] p-5">
          <span className="text-[13px] font-bold opacity-75">내 D-ot</span>
          <span className="flex items-center gap-2 text-[40px] font-black leading-none tracking-[-0.03em] tabular-nums"><Dot size={30} />{((me && me.coins) || 0).toLocaleString()}</span>
          <span className="text-[12.5px] font-semibold opacity-70">D-ot은 DKO에서 모으고 충전해요 · 유료 앱을 살 때 써요</span>
        </GlassCard>
      </div>
      <section className="mt-9">
        <SectionHead t="내 앱" sub="DKO 전체 앱에도 같이 보여요" />
        {mine.length ? mine.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />) : <Empty t="아직 담은 앱이 없어요" sub="앱 화면의 [⋯] → [내 앱에 추가]로 담아 두면 여기와 DKO에서 바로 열려요." />}
      </section>
      {recent.length > 0 && <section className="mt-8"><SectionHead t="최근 연 앱" />{recent.map((w: any, i: number) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>}
      {bought.length > 0 && <section className="mt-8"><SectionHead t="산 앱" />{bought.map((w, i) => <AppRow key={w.id} w={w} i={i} onOpen={nav.openApp} onRun={nav.run} />)}</section>}
      <section className="mt-10 px-5">
        <h2 className="mb-3 text-[20px] font-extrabold text-white">설정</h2>
        <div className="flex flex-col gap-4 rounded-[24px] bg-deep/70 p-4 ring-1 ring-ice/[0.07]">
          <Switch label="열 때마다 인트로 보기" description="끄면 하루에 처음 열 때만 보여요" checked={intro} color="#7DA0CA" onChange={v => { setIntro(v); try { localStorage.setItem('t3-intro', v ? 'always' : 'once') } catch { } }} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <GlassButton size="lg" icon={<ExternalLink />} iconPosition="start" onClick={() => window.open(DKO_URL, '_blank')}>DKO 열기</GlassButton>
          <GlassButton size="lg" icon={<LogOut />} iconPosition="start" onClick={() => logout()}>로그아웃</GlassButton>
        </div>
        {mode === 'demo' && <p className="mt-3 text-center text-[12px] text-mist/70">지금은 예시 데이터로 보고 있어요 (주소의 ?demo)</p>}
      </section>
      <Credit />
    </>
  )
}
