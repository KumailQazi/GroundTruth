import { NETWORKS, type NetworkId } from './networks'

interface JsonRpcResponse {
  result?: {
    sync_info?: {
      latest_block_height?: string
    }
    response?: {
      ResponseBase?: {
        Error?: unknown
        Data?: string | null
        Log?: string
      }
    }
  }
  error?: { message?: string }
}

function toBase64(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary)
}

function fromBase64(b64: string): string {
  const binary = atob(b64)
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

async function callRpc(
  network: NetworkId,
  method: 'abci_query' | 'status',
  params: Record<string, unknown> = {},
): Promise<JsonRpcResponse> {
  // Prefer Vercel serverless proxy (zero CORS); fall back to direct RPC in local vite dev.
  try {
    const proxyRes = await fetch('/api/rpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ network, method, params }),
    })
    if (proxyRes.ok) {
      return (await proxyRes.json()) as JsonRpcResponse
    }
  } catch {
    // Fall through to direct RPC call
  }

  const directRes = await fetch(NETWORKS[network].rpc, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  if (!directRes.ok) {
    throw new Error(`RPC HTTP ${directRes.status}`)
  }
  return (await directRes.json()) as JsonRpcResponse
}

export async function fetchRender(
  network: NetworkId,
  pkgPath: string,
  subpath = '',
): Promise<string> {
  const query = `${pkgPath}:${subpath}`
  const payload = await callRpc(network, 'abci_query', {
    path: 'vm/qrender',
    data: toBase64(query),
  })

  if (payload.error?.message) {
    throw new Error(payload.error.message)
  }

  const resp = payload.result?.response?.ResponseBase
  if (resp?.Error) {
    const raw = resp.Log || ''
    if (/InvalidPkgPathError|package not found/i.test(raw)) {
      throw new Error(
        network === 'gnoland-1'
          ? 'Mainnet package is parked in gnoland-1 inert state pending GovDAO activation.'
          : 'Package not found on this network.',
      )
    }
    throw new Error(raw.split('\n')[0] || 'Package query failed')
  }
  if (!resp?.Data) {
    throw new Error('Empty response from vm/qrender')
  }
  return fromBase64(resp.Data)
}

export async function fetchLatestHeight(network: NetworkId): Promise<number> {
  const payload = await callRpc(network, 'status')
  const raw = payload.result?.sync_info?.latest_block_height
  const parsed = raw ? Number.parseInt(raw, 10) : NaN
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error('Could not read latest block height')
  }
  return parsed
}
