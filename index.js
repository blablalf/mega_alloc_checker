import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

// Configuration
const CONTRACT_ADDRESS = '0xab02bf85a7a851b6a379ea3d5bd3b9b4f5dd8461';
const USER_ADDRESS = process.argv[2];
const START_BLOCK = 21280000n;

if (!USER_ADDRESS) {
  console.error('❌ Please provide an address: node index.js 0xYourAddress');
  process.exit(1);
}

console.log(`🔍 Checking allocations for address: ${USER_ADDRESS}`);

// Create client
const client = createPublicClient({
  chain: mainnet,
  transport: http('https://ethereum-rpc.publicnode.com')
});

// Contract ABI
const CONTRACT_ABI = [
  {
    type: 'event',
    name: 'AllocationSet',
    inputs: [
      { name: 'entityID', type: 'bytes16', indexed: true },
      { name: 'acceptedAmountUSDT', type: 'uint256', indexed: false },
    ],
  },
  {
    type: 'function',
    name: 'entityByAddress',
    inputs: [{ name: '', type: 'address' }],
    outputs: [{ name: '', type: 'bytes16' }],
    stateMutability: 'view',
  },
];

async function checkAllocations() {
  try {
    // Get current block
    const currentBlock = await client.getBlockNumber();
    console.log(`📦 Current block: ${currentBlock}`);
    
    // Get entityID for the user address
    console.log('📡 Fetching entityID...');
    const entityID = await client.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'entityByAddress',
      args: [USER_ADDRESS],
    });
    console.log(`✅ EntityID: ${entityID}`);

    // Scan in chunks to avoid RPC limits (50k blocks max)
    console.log(`🔄 Scanning blocks ${START_BLOCK} to ${currentBlock}...`);
    
    const allLogs = [];
    const CHUNK_SIZE = 50000n;
    
    for (let fromBlock = START_BLOCK; fromBlock <= currentBlock; fromBlock += CHUNK_SIZE) {
      const toBlock = fromBlock + CHUNK_SIZE - 1n > currentBlock ? currentBlock : fromBlock + CHUNK_SIZE - 1n;
      
      console.log(`   📦 Scanning ${fromBlock} to ${toBlock}...`);
      
      const logs = await client.getLogs({
        address: CONTRACT_ADDRESS,
        event: {
          type: 'event',
          name: 'AllocationSet',
          inputs: [
            { name: 'entityID', type: 'bytes16', indexed: true },
            { name: 'acceptedAmountUSDT', type: 'uint256', indexed: false },
          ],
        },
        fromBlock,
        toBlock,
      });
      
      allLogs.push(...logs);
    }

    console.log(`📋 Found ${allLogs.length} total AllocationSet events`);

    // Filter events for our entityID
    const userAllocations = allLogs.filter(log => 
      log.args.entityID.toLowerCase() === entityID.toLowerCase()
    );

    if (userAllocations.length === 0) {
      console.log('❌ No alloc detected');
    } else {
      // Show the latest allocation
      const latestAlloc = userAllocations[userAllocations.length - 1];
      const amountUSDT = Number(latestAlloc.args.acceptedAmountUSDT) / 1e6;
      
      console.log('🎉 ALLOCATION FOUND!');
      console.log(`💰 Latest amount: ${amountUSDT.toLocaleString()} USDT`);
      console.log(`🔗 Transaction: ${latestAlloc.transactionHash}`);
      console.log(`📦 Block: ${latestAlloc.blockNumber}`);
      console.log(`📊 Total allocations found: ${userAllocations.length}`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

// Run the check
checkAllocations();