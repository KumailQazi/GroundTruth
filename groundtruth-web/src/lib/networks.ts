export type NetworkId = 'onyx-1' | 'gnoland-1'

export interface NetworkConfig {
  id: NetworkId
  label: string
  chainId: string
  rpc: string
  gnowebBase: string
  statusNote: string
}

export const DEPLOYER_ADDR = 'g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76'

export const REALM_PATHS = {
  attest: `gno.land/p/${DEPLOYER_ADDR}/groundtruth/attest`,
  groundtruth: `gno.land/r/${DEPLOYER_ADDR}/groundtruth/v1`,
  coldchain: `gno.land/r/${DEPLOYER_ADDR}/coldchain/v1`,
} as const

export const MAINNET_ADD_TXS = [
  {
    pkg: 'p/attest',
    path: REALM_PATHS.attest,
    height: '2341859',
    txHash: 'HS1fBqqqyksXef+/z/slp/jTc7bfz9VkiEDBRr9ufaw=',
  },
  {
    pkg: 'r/groundtruth/v1',
    path: REALM_PATHS.groundtruth,
    height: '2341864',
    txHash: 'i6InmSOC++lA+OJbK6mg/Wq6xBW7Rc8IrLPp4wr7Dtw=',
  },
  {
    pkg: 'r/coldchain/v1',
    path: REALM_PATHS.coldchain,
    height: '2341868',
    txHash: 'qatbdGP1/6oDE1GlwiDE+IXNPC81Io0GXvAs1QZ2JNM=',
  },
] as const

export const NETWORKS: Record<NetworkId, NetworkConfig> = {
  'onyx-1': {
    id: 'onyx-1',
    label: 'onyx-1 (Live Demo)',
    chainId: 'onyx-1',
    rpc: 'https://rpc.onyx.testnets.gno.land:443',
    gnowebBase: 'https://onyx.testnets.gno.land',
    statusNote: 'Live & seeded with cold-insulin-01, 3 witnesses, PAID_SELLER, REFUNDED_BUYER, and SLASHED.',
  },
  'gnoland-1': {
    id: 'gnoland-1',
    label: 'gnoland-1 (Mainnet)',
    chainId: 'gnoland-1',
    rpc: 'https://rpc.gno.land:443',
    gnowebBase: 'https://gno.land',
    statusNote: 'All 3 MsgAddPackage TXs confirmed (heights 2341859, 2341864, 2341868); parked inert pending GovDAO activation.',
  },
}
