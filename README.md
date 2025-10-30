# Mega Alloc Checker

A simple script to check for allocation events on Ethereum for a specific address.

## Installation

```bash
npm install
```

## Usage

Check allocations for a specific Ethereum address:

```bash
npm run check 0xYourEthereumAddress
```

### Example

```bash
npm run check 0x742c3cf9af45f91b109a81efaaf11535848ff25a
```

## Output

The script will scan blocks from 21,280,000 to the current block and show:

- ❌ **"No alloc detected"** if no allocations found
- 🎉 **"ALLOCATION FOUND!"** with details if allocations exist:
  - Latest allocation amount in USDT
  - Transaction hash
  - Block number
  - Total number of allocations found

## How it works

1. Fetches the entityID for your Ethereum address from the allocation contract
2. Scans blockchain blocks in 50k chunks to find AllocationSet events
3. Filters events to show only allocations for your specific entityID
4. Displays the most recent allocation if found

## Contract

- **Address**: `0xab02bf85a7a851b6a379ea3d5bd3b9b4f5dd8461`
- **Network**: Ethereum Mainnet
- **Start Block**: 21,280,000