import { create } from 'zustand'

export type LiveMarketEvent = Record<string, any>

type MarketState = {
  events: LiveMarketEvent[]
  liveStatus: 'connecting' | 'live' | 'offline'
  selectedTokenMint: string | null
  pushEvent: (event: LiveMarketEvent) => void
  setLiveStatus: (status: MarketState['liveStatus']) => void
  selectToken: (mint: string | null) => void
  clearEvents: () => void
}

export const useMarketStore = create<MarketState>((set) => ({
  events: [],
  liveStatus: 'connecting',
  selectedTokenMint: null,
  pushEvent: (event) =>
    set((state) => ({
      events: [event, ...state.events].slice(0, 100),
      liveStatus: 'live'
    })),
  setLiveStatus: (liveStatus) => set({ liveStatus }),
  selectToken: (selectedTokenMint) => set({ selectedTokenMint }),
  clearEvents: () => set({ events: [] })
}))
