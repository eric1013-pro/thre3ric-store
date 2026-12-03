// 앱 화면 맨 위 버튼 줄: 열기/받기 · 좋아요 · 공유
// 셋 다 같은 유리 · 같은 곡률(14px)이고, 누를 때마다 각자 짧은 손맛이 있어요.
import { useRef, useState } from 'react'
import { Heart, Share2, Check, Play } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass'
import { Dot, cx } from '../ui'

const SPARK = [0, 60, 120, 180, 240, 300]

export default function ActionRow({ own, price, liked, likes, onAction, onLike, onShare }: {
  own: boolean; price: number; liked: boolean; likes: number
  onAction: () => void; onLike: () => void; onShare: () => Promise<boolean>
}) {
  const [pop, setPop] = useState(0)
  const [sent, setSent] = useState(false)
  const [go, setGo] = useState(0)
  const t = useRef(0)
  const like = () => { onLike(); if (!liked) { setPop(Date.now()); navigator.vibrate?.([6, 30, 6]) } else navigator.vibrate?.(5) }
  const share = async () => { navigator.vibrate?.(6); const ok = await onShare(); if (ok) { setSent(true); clearTimeout(t.current); t.current = window.setTimeout(() => setSent(false), 1600) } }
  const act = () => { setGo(Date.now()); navigator.vibrate?.(10); setTimeout(onAction, own ? 160 : 0) }
  return (
    <div className="relative -mt-2 flex items-center gap-2.5 px-5">
      <GlassButton material="tinted" size="lg" pull={false} className="act-main min-w-[132px] flex-1 rounded-btn bg-azure !text-white"
        icon={<span key={go} className={cx('grid place-items-center', go && 'act-kick')}>{own ? <Play className="fill-white" /> : <Dot size={18} />}</span>} iconPosition="start" onClick={act}>
        <span key={own ? 'o' : 'b'} className="act-swap">{own ? '열기' : price + ' D-ot 받기'}</span>
      </GlassButton>
      <GlassButton size="lg" aria-pressed={liked} aria-label={liked ? '좋아요 취소' : '좋아요'} onClick={like} pull={false}
        material="tinted"
        className={cx('relative !w-12 !px-0 rounded-btn transition-colors duration-300', liked ? 'bg-[#6A2150] !text-[#FFB3D1]' : 'bg-navy !text-ice')}>
        <span key={pop} className={cx('relative grid place-items-center', pop && 'hb-pop')}>
          <Heart size={21} className={cx('transition-[fill] duration-200', liked && 'fill-current')} />
          {pop ? SPARK.map(a => <i key={a} aria-hidden className="hb-spark" style={{ ['--a' as string]: a + 'deg' }} />) : null}
        </span>
      </GlassButton>
      <GlassButton material="tinted" size="lg" aria-label="공유" onClick={share} pull={false} className="!w-12 !px-0 rounded-btn bg-navy !text-ice">
        <span key={sent ? 's' : 'n'} className={cx('grid place-items-center', sent ? 'sh-ok' : 'sh-in')}>{sent ? <Check size={20} strokeWidth={2.6} /> : <Share2 size={20} />}</span>
      </GlassButton>
    </div>
  )
}
