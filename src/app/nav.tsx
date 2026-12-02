// 화면 이동 (탭 · 쌓이는 페이지 · 실행기 · 발표)
import { createContext, useContext } from 'react'
import type { Studio, Work } from '@/lib/core'

export type Page =
  | { k: 'app'; id: string; buy?: boolean }
  | { k: 'dev'; id: string; road?: boolean }
  | { k: 'list'; title: string; ids: string[]; rank?: boolean }
export type Tab = 'today' | 'apps' | 'games' | 'search' | 'me'
export type Nav = {
  tab: Tab
  setTab: (t: Tab) => void
  stack: Page[]
  push: (p: Page) => void
  pop: () => void
  openApp: (w: Work, o?: { buy?: boolean }) => void
  openDev: (S: Studio | string, o?: { road?: boolean }) => void
  run: (w: Work) => void
  present: (S: Studio) => void
  list: (title: string, L: Work[], rank?: boolean) => void
}
export const NavCtx = createContext<Nav>(null as any)
export const useNav = () => useContext(NavCtx)
