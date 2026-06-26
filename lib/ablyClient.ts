import Ably from 'ably'

let restClient: Ably.Rest | null = null

export function getAblyRest() {
  if (restClient) return restClient
  const key = process.env.ABLY_API_KEY || ''
  restClient = new Ably.Rest({ key })
  return restClient
}
