const RPC_URLS: Record<string, string> = {
  'onyx-1': 'https://rpc.onyx.testnets.gno.land:443',
  'gnoland-1': 'https://rpc.gno.land:443',
}

interface RpcBody {
  network?: string
  method?: string
  params?: Record<string, unknown>
}

export default async function handler(req: { method?: string; body?: RpcBody }, res: {
  status: (code: number) => { json: (data: unknown) => void }
  setHeader: (name: string, value: string) => void
}) {
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const body = req.body ?? {}
  const rpcUrl = RPC_URLS[body.network ?? 'onyx-1']
  if (!rpcUrl) {
    res.status(400).json({ error: 'Unsupported network' })
    return
  }

  const method = body.method
  if (method !== 'abci_query' && method !== 'status') {
    res.status(400).json({ error: 'Unsupported RPC method' })
    return
  }

  try {
    const upstream = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method,
        params: body.params ?? {},
      }),
    })
    const payload = await upstream.json()
    res.status(upstream.ok ? 200 : upstream.status).json(payload)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream RPC request failed'
    res.status(502).json({ error: message })
  }
}
