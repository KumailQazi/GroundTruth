export interface AdenaAccount {
  name: string
  address: string
  chainId?: string
}

interface AdenaResponse<T = unknown> {
  code?: number
  status?: string
  type?: string
  message?: string
  data?: T
}

interface AdenaProvider {
  AddEstablish: (name: string) => Promise<AdenaResponse>
  GetAccount: () => Promise<AdenaResponse<{ name: string; address: string; chainId?: string }>>
  SwitchNetwork?: (chainId: string) => Promise<AdenaResponse>
  DoContract: (params: {
    messages: Array<{
      type: '/vm.m_call'
      value: {
        caller: string
        send: string
        pkg_path: string
        func: string
        args: string[]
      }
    }>
    gasFee: number
    gasWanted: number
    memo?: string
  }) => Promise<AdenaResponse<{ hash?: string; txHash?: string }>>
}

declare global {
  interface Window {
    adena?: AdenaProvider
  }
}

export async function connectAdenaWallet(): Promise<AdenaAccount> {
  if (!window.adena) {
    throw new Error('Adena extension not detected. Install it from adena.app.')
  }
  await window.adena.AddEstablish('Groundtruth')
  const res = await window.adena.GetAccount()
  if (res.status !== 'success' || !res.data?.address) {
    throw new Error(res.message || 'Failed to read Adena account')
  }
  return {
    name: res.data.name || 'Account',
    address: res.data.address,
    chainId: res.data.chainId,
  }
}

export async function callRealmWithAdena(params: {
  caller: string
  pkgPath: string
  func: string
  args: string[]
  sendUgnot?: string
  gasFee?: number
  gasWanted?: number
}): Promise<string> {
  if (!window.adena) {
    throw new Error('Adena extension not detected.')
  }
  const res = await window.adena.DoContract({
    messages: [
      {
        type: '/vm.m_call',
        value: {
          caller: params.caller,
          send: params.sendUgnot ?? '',
          pkg_path: params.pkgPath,
          func: params.func,
          args: params.args,
        },
      },
    ],
    gasFee: params.gasFee ?? 1_000_000,
    gasWanted: params.gasWanted ?? 10_000_000,
    memo: `Groundtruth: ${params.func}`,
  })

  if (res.status && res.status !== 'success') {
    throw new Error(res.message || 'Transaction rejected or failed in Adena')
  }

  return res.data?.hash || res.data?.txHash || 'Broadcasted'
}
