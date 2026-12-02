// THRE3RIC STORE
import { useEffect, useState } from 'react'
import { boot, useStore } from '@/lib/store'
import { inDko } from '@/lib/bridge'
inDko()
import { StoreAppIcon } from '@/brand/Wordmark'
import Intro from './Intro'
import Login from './Login'
import Shell from './Shell'

function wantIntro() {
  try {
    if (sessionStorage.getItem('t3-intro-seen')) return false
    if (localStorage.getItem('t3-intro') === 'once') { const d = new Date().toDateString(); if (localStorage.getItem('t3-intro-day') === d) return false; localStorage.setItem('t3-intro-day', d) }
    return true
  } catch { return true }
}

export default function App() {
  const st = useStore(s => s.boot)
  const [intro, setIntro] = useState(wantIntro)
  useEffect(() => { boot() }, [])
  return (
    <>
      {st === 'loading' && !intro && <div className="fixed inset-0 grid place-items-center bg-abyss"><span className="loading-pop"><StoreAppIcon size={84} /></span></div>}
      {st === 'out' && <Login />}
      {st === 'in' && <Shell />}
      {intro && <Intro onDone={() => { try { sessionStorage.setItem('t3-intro-seen', '1') } catch { } setIntro(false) }} />}
    </>
  )
}
