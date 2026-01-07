# Setup Guide

## Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
# Towns Protocol Bot Credentials
# Get these from https://app.towns.com/developer
APP_PRIVATE_DATA=your_app_private_data_here
JWT_SECRET=your_jwt_secret_here

# Base RPC URL (Optional but recommended)
# Use Alchemy, Infura, or other provider for better reliability
# Public RPC: https://mainnet.base.org
BASE_RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Server Port
PORT=3000

# Base URL (for production deployment)
BASE_URL=https://your-bot-domain.com
```

## Getting Started

### 1. Create Bot at Towns Protocol

1. Visit https://app.towns.com/developer
2. Create a new bot
3. Save your `APP_PRIVATE_DATA` and `JWT_SECRET`

### 2. Install Dependencies

```bash
bun install
```

### 3. Configure Environment

Create `.env` file with your credentials (see above).

### 4. Fund Gas Wallet

**CRITICAL**: Your bot needs Base ETH to pay for transaction fees.

1. Start the bot once to see your gas wallet address:
   ```bash
   bun run dev
   ```

2. Look for this line in the console:
   ```
   💰 Gas Wallet: 0x...
   ```

3. Send Base ETH to this address:
   - Minimum: 0.01 ETH
   - Recommended: 0.05+ ETH for production

4. You can get Base ETH from:
   - Coinbase (direct to Base)
   - Bridge from Ethereum mainnet
   - Centralized exchanges

### 5. Run the Bot

Development mode (auto-reload):
```bash
bun run dev
```

Production mode:
```bash
bun run start
```

## Deployment

### Render.com

1. Create new Web Service
2. Connect your GitHub repository
3. Configure:
   - **Build Command**: `bun install`
   - **Start Command**: `bun run start`
4. Add environment variables in Render dashboard
5. Deploy!

### Railway.app

1. Create new project
2. Connect GitHub repository
3. Add environment variables
4. Railway auto-detects Bun and deploys

### Fly.io

1. Install flyctl: `curl -L https://fly.io/install.sh | sh`
2. Login: `fly auth login`
3. Launch: `fly launch`
4. Set secrets: `fly secrets set APP_PRIVATE_DATA=... JWT_SECRET=...`
5. Deploy: `fly deploy`

## Verification

After deployment, verify your bot is working:

1. Check the logs for:
   ```
   🎮 Word Guess Game Bot initialized!
   💰 Gas Wallet: 0x...
   🏦 Treasury: 0x...
   ```

2. In your Towns space, try:
   ```
   /help
   ```

3. Admin should see all commands available

4. Create a test game:
   ```
   /create-game test
   ```

## Troubleshooting

### Bot not responding
- Check logs for errors
- Verify APP_PRIVATE_DATA and JWT_SECRET are correct
- Ensure webhook URL is set correctly in Developer Portal

### "Insufficient funds for gas"
- Fund your gas wallet with Base ETH
- Check balance: Your gas wallet address is shown on startup

### "Payment verification failed"
- Set BASE_RPC_URL to a reliable RPC provider
- Public RPCs have rate limits

### Commands not showing up
- Wait a few minutes for Towns to sync
- Restart the bot
- Check that commands are defined in `src/commands.ts`

## Production Considerations

### 1. Use Persistent Storage

Current implementation uses in-memory storage. For production:

```typescript
import Database from 'bun:sqlite'

const db = new Database('guess-game.db')
// Migrate Map storage to database
```

### 2. Add Monitoring

- Log important events
- Track errors
- Monitor gas wallet balance
- Set up alerts for low balance

### 3. Rate Limiting

Already implemented:
- 5-second cooldown between guesses
- Prevents spam and abuse

### 4. Security

- Input validation on all user inputs
- On-chain payment verification
- Admin permission checks
- Safe batch operations

### 5. Backup

- Backup game data regularly
- Store transaction hashes
- Keep audit trail

## Support

- Documentation: https://docs.towns.com/build/bots/
- AGENTS.md: Complete SDK reference
- Towns Discord: Community support

