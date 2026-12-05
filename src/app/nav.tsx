// 화면 이동: 두 세계(STORE · SPACE) × 탭 × 쌓이는 페이지
import { createContext, useContext } from 'react'
import type { Studio, Work } from '@/lib/core'

export type StoreTab = 'today' | 'apps' | 'games' | 'search'
export type SpaceTab = 'home' | 'works' | 'road' | 'team'
export type Page =
  | { k: 'app'; id: string; buy?: boolean }
  | { k: 'dev'; id: string; sec?: 'road' | 'news' }
  | { k: 'list'; title: string; ids: string[]; rank?: boolean }
  | { k: 'edit'; id?: string; step?: number }
  | { k: 'news' }
  | { k: 'studio'; fresh?: boolean }
export type Nav = {
  tab: StoreTab; stab: SpaceTab
  setTab: (t: StoreTab) => void
  setSTab: (t: SpaceTab) => void
  stack: Page[]
  push: (p: Page) => void
  pop: () => void
  openApp: (w: Work, o?: { buy?: boolean }) => void
  openDev: (S: Studio | string, o?: { sec?: 'road' | 'news' }) => void
  run: (w: Work) => void
  preview: (w: Work & { _code?: string }) => void
  list: (title: string, L: Work[], rank?: boolean) => void
  edit: (id?: string, step?: number) => void
  goSpace: (t?: SpaceTab) => void
  goStore: () => void
}
export const NavCtx = createContext<Nav>(null as any)
export const useNav = () => useContext(NavCtx)
export const PageBack = createContext<() => void>(() => {})
export const usePageBack = () => useContext(PageBack)
