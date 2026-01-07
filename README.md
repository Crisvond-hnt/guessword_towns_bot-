# 🎮 Word Guess Game Bot

A Towns Protocol bot that lets admins create word-guessing games where users pay to guess and winners get 80% of the prize pool.

## Features

### Admin Commands
- `/create-game <word>` - Create a new word guessing game with a secret word
- `/set-price <amount>` - Set the guess price in ETH (default: 0.001)
- `/end-game` - End the current game and refund all players
- `/game-stats` - View detailed game statistics

### Player Commands
- `/guess-word` - Make a guess (opens interactive payment form)
- `/current-game` - View current game information
- `/my-guesses` - View your previous guesses in the current game

## How It Works

1. **Admin creates game**: `/create-game bitcoin`
   - Word is stored privately (not visible to users)
   - Game becomes active
   - Announcement sent to channel

2. **Users guess**: `/guess-word`
   - Opens interactive form with text input
   - User pays the guess price (verified on-chain)
   - Bot checks if guess is correct:
     - ✅ **Correct**: User wins 80% of prize pool, game ends
     - ❌ **Incorrect**: Money added to pool, user can try again

3. **Winner announced**:
   - Game ends immediately when someone guesses correctly
   - 80% of pool sent to winner
   - 20% kept in bot treasury
   - Winner and prize announced in channel

4. **Admin ends game** (optional):
   - If no winner, admin can end game with `/end-game`
   - All players are refunded automatically

## Setup

### Prerequisites
- [Bun](https://bun.sh) installed
- Towns Protocol bot created at https://app.towns.com/developer
- Base ETH in gas wallet for transaction fees

### Installation

1. Clone and install dependencies:
```bash
cd game26
bun install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```bash
APP_PRIVATE_DATA=<your_bot_private_data>
JWT_SECRET=<your_jwt_secret>
BASE_RPC_URL=https://base-mainnet.g.alchemy.com/v2/YOUR_KEY  # Optional but recommended
PORT=3000
```

4. **CRITICAL**: Fund your bot's gas wallet with Base ETH:
   - Get your gas wallet address: Check console output when bot starts
   - Send Base ETH to this address (needed for transaction fees)
   - Minimum recommended: 0.01 ETH

### Running the Bot

Development mode (auto-reload):
```bash
bun run dev
```

Production mode:
```bash
bun run start
```

## Architecture

### Bot Wallets (§4.1)
- **Gas Wallet** (`bot.viem.account.address`): EOA that signs transactions and pays gas fees
  - **MUST** be funded with Base ETH
- **Treasury** (`bot.appAddress`): Smart Account that holds prize pool funds
  - Automatically receives player payments
  - Sends payouts to winners

### Payment Flow (§10.5)
1. User submits guess via interactive form
2. Bot requests payment transaction
3. User approves and sends payment
4. Bot verifies transaction on-chain with `waitForTransactionReceipt`
5. Only after verification, guess is processed

### Batch Operations (§12.4)
- Winner payouts use atomic batch transactions
- Refunds (when admin ends game) use batch operations
- Ensures all-or-nothing execution

## Security Features

### Payment Verification
- **NEVER** accepts guesses without on-chain confirmation
- Uses `waitForTransactionReceipt` to verify transaction success
- Prevents fake payment attempts

### Input Validation
- Word length: 3-20 characters
- Letters only (a-z)
- Price range: 0.0001 - 1 ETH
- Case-insensitive matching

### Rate Limiting
- 5-second cooldown between guesses per user
- Prevents spam and abuse

### Admin Permissions
- Only space admins can create/end games
- Uses `hasAdminPermission` check (§13.2)

## Data Storage

**WARNING**: Current implementation uses in-memory storage (Map objects). Data is lost on bot restart.

For production deployment, migrate to persistent storage:

### SQLite Example
```typescript
import Database from 'bun:sqlite'

const db = new Database('guess-game.db')
db.run(`
  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    word TEXT,
    status TEXT,
    total_pool TEXT,
    winner_id TEXT
  )
`)
```

See §19.4 in AGENTS.md for more production considerations.

## Example Game Flow

### 1. Admin Creates Game
```
Admin: /create-game bitcoin

Bot: 🎮 New Word Game Started!
     💰 Price per guess: 0.001 ETH
     🎯 Use /guess-word to play!
     Good luck! 🍀
```

### 2. Players Guess (Wrong)
```
Player: /guess-word
[Interactive form appears]
Player: [Types "ethereum" and pays 0.001 ETH]

Bot: ❌ @alice Wrong guess!
     💰 Current pool: 0.003 ETH
     🎯 Total guesses: 3
     Try again!
```

### 3. Winner!
```
Player: /guess-word
[Interactive form appears]
Player: [Types "bitcoin" and pays 0.001 ETH]

Bot: 💰 Processing winner payout...

Bot: 🏆 WINNER!
     @bob guessed the word: bitcoin
     💰 Prize: 0.008 ETH
     📊 Total pool: 0.01 ETH
     🎯 Total guesses: 10
     🏦 Bot treasury: 0.002 ETH
     Congratulations! 🎉
```

## Testing Checklist

- [ ] Admin can create game with `/create-game`
- [ ] Non-admin cannot create game
- [ ] User can submit guess via `/guess-word`
- [ ] Payment is verified on-chain before accepting guess
- [ ] Wrong guess adds money to pool
- [ ] Correct guess triggers winner payout (80/20 split)
- [ ] Batch payout succeeds
- [ ] Admin can end game with `/end-game`
- [ ] Refunds work correctly
- [ ] Failed payment rejects guess
- [ ] Rate limiting prevents spam

## Commands Reference

| Command | Access | Description |
|---------|--------|-------------|
| `/help` | Everyone | Show all commands |
| `/create-game <word>` | Admin | Create new game |
| `/set-price <amount>` | Admin | Set guess price |
| `/end-game` | Admin | End game and refund |
| `/game-stats` | Everyone | View statistics |
| `/guess-word` | Everyone | Make a guess |
| `/current-game` | Everyone | View game info |
| `/my-guesses` | Everyone | View your guesses |

## Technical Details

### Technologies
- **Towns Protocol Bot SDK** (@towns-protocol/bot)
- **Viem** (Ethereum interactions)
- **Bun** (Runtime and package manager)
- **TypeScript** (Type safety)

### Key SDK Sections Used
- §4.1 - Bot wallet architecture
- §8.2 - Slash command handlers
- §9.1 - Interactive forms
- §10.1 - Transaction requests
- §10.5 - Payment verification
- §12.4 - Batch transactions
- §13.2 - Admin permissions
- §19.4 - Production considerations

### Network
- **Chain**: Base Mainnet
- **Chain ID**: 8453
- **Explorer**: https://basescan.org

## Troubleshooting

### "Insufficient funds for gas"
- Fund your gas wallet (`bot.viem.account.address`) with Base ETH
- Check balance in console output on startup

### "Payment verification failed"
- Ensure BASE_RPC_URL is set to a reliable RPC endpoint
- Public RPCs have rate limits - use Alchemy/Infura

### "Admin only command"
- Only space admins can create/end games
- Check your permissions in the Towns space

### "No active game"
- Create a game first with `/create-game <word>`
- Check if previous game was ended

## License

MIT

## Support

For issues or questions:
- Check AGENTS.md for SDK documentation
- Visit https://docs.towns.com/build/bots/
- Join Towns Protocol community

---

Built with ❤️ using Towns Protocol
