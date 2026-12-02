// 인트로: 팔레트 알약이 쌓이고 → 유리 렌즈가 가로질러 굴절시키고 → THRE3RIC STORE 글자가 한 자씩 서요
import { useEffect, useRef, useState } from 'react'
import { GlassCard } from '@/components/liquid-glass'
import { Wordmark } from '@/brand/Wordmark'

const PILLS = ['#052659', '#5483B3', '#7DA0CA', '#C1E8FF', '#021024']

export default function Intro({ onDone }: { onDone: () => void }) {
  const [out, setOut] = useState(false)
  const done = useRef(false)
  const finish = () => { if (done.current) return; done.current = true; setOut(true); setTimeout(onDone, 620) }
  useEffect(() => { const t = setTimeout(finish, 3350); return () => clearTimeout(t) }, [])
  return (
    <div className={'intro fixed inset-0 z-[100] overflow-hidden bg-abyss' + (out ? ' out' : '')} onClick={finish} role="presentation">
      <div className="intro-stack absolute left-1/2 top-[42%] w-[78vw] max-w-[420px] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
        {PILLS.map((c, i) => (
          <div key={i} className="intro-pill relative h-[84px] w-full rounded-full" style={{ background: c, marginTop: i ? -38 : 0, zIndex: i, ['--i' as string]: i, boxShadow: '0 -10px 30px rgba(2,16,36,.45)' }}>
            <span className="absolute left-7 top-4 font-mono text-[11px] font-semibold tracking-wider" style={{ color: i < 2 || i === 4 ? 'rgba(193,232,255,.7)' : 'rgba(5,38,89,.7)' }}>{c.toUpperCase()}</span>
          </div>
        ))}
      </div>
      <GlassCard live blur={0} tint={0.12} className="intro-lens absolute left-0 top-[42%] h-[150px] w-[132px] -translate-y-1/2 rounded-[66px]" aria-hidden="true"><span /></GlassCard>
      <div className="intro-mark absolute inset-x-0 top-[71%] flex flex-col items-center gap-3">
        <Wordmark height={34} animate className="max-w-[86vw]" />
        <p className="intro-sub text-[12px] font-semibold tracking-[0.32em] text-mist">CREW APPS · GAMES · ROADMAPS</p>
      </div>
      <p className="intro-skip absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+22px)] text-center text-[12px] text-mist/60">눌러서 건너뛰기</p>
    </div>
  )
}
