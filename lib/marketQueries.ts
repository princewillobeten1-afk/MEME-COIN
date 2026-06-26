import { useQuery } from '@tanstack/react-query'
import type { TokenOverview } from './tokenMetrics'

export type DiscoveryCatalog = {
  mostBought: TokenOverview[]
  fastestGrowing: TokenOverview[]
  whaleActivity: TokenOverview[]
  newLaunches: TokenOverview[]
  highRisk: TokenOverview[]
  hiddenGems: TokenOverview[]
}

export function useDiscoveryCatalog() {
  return useQuery({
    queryKey: ['discovery-catalog'],
    queryFn: async (): Promise<DiscoveryCatalog> => {
      const response = await fetch('/api/discovery')
      if (!response.ok) throw new Error('Unable to load discovery catalog')
      return response.json()
    },
    refetchInterval: 20_000
  })
}

export function useNarrativeThemes() {
  return useQuery({
    queryKey: ['narrative-themes'],
    queryFn: async () => {
      const response = await fetch('/api/narratives')
      if (!response.ok) throw new Error('Unable to load narrative themes')
      const payload = await response.json()
      return payload.themes ?? []
    },
    refetchInterval: 60_000
  })
}
