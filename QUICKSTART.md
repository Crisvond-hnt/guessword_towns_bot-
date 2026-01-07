# Quick Start Guide

Get your Word Guess Game bot running in 5 minutes!

## Prerequisites

- [Bun](https://bun.sh) installed
- Towns Protocol account
- Base ETH for gas fees

---

## Step 1: Create Bot (2 minutes)

1. Visit https://app.towns.com/developer
2. Click "Create Bot"
3. Copy your `APP_PRIVATE_DATA` and `JWT_SECRET`

---

## Step 2: Configure Bot (1 minute)

Create `.env` file:

```bash
APP_PRIVATE_DATA=your_app_private_data_here
JWT_SECRET=your_jwt_secret_here
BASE_RPC_URL=https://mainnet.base.org
PORT=3000
```

---

## Step 3: Install & Run (1 minute)

```bash
# Install dependencies
bun install

# Start bot
bun run dev
```

Look for this output:
```
🎮 Word Guess Game Bot initialized!
💰 Gas Wallet: 0xYourGasWalletAddress
🏦 Treasury: 0xYourTreasuryAddress
```

---

## Step 4: Fund Gas Wallet (1 minute)

**CRITICAL**: Send Base ETH to your gas wallet address.

- **Minimum**: 0.01 ETH
- **Recommended**: 0.05 ETH

Get Base ETH from:
- Coinbase (direct to Base)
- Bridge from Ethereum
- Crypto exchanges

---

## Step 5: Test Bot (30 seconds)

In your Towns space:

```
/help
```

You should see all commands!

---

## First Game

### As Admin:

```
/create-game bitcoin
```

### As Player:

```
/guess-word
```

Enter your guess and approve the payment!

---

## Commands Cheat Sheet

### Admin
- `/create-game <word>` - Start new game
- `/set-price <amount>` - Change guess price
- `/end-game` - End and refund
- `/game-stats` - View statistics

### Players
- `/guess-word` - Make a guess
- `/current-game` - View game info
- `/my-guesses` - Your guess history

---

## Troubleshooting

### Bot not responding?
- Check `.env` file has correct credentials
- Verify bot is running (`bun run dev`)
- Check console for errors

### "Insufficient funds for gas"?
- Fund your gas wallet with Base ETH
- Address shown when bot starts

### Commands not showing?
- Wait 2-3 minutes for Towns to sync
- Restart bot: `Ctrl+C` then `bun run dev`

---

## Next Steps

1. ✅ Read [README.md](README.md) for full documentation
2. ✅ Check [SETUP.md](SETUP.md) for deployment
3. ✅ Review [TESTING.md](TESTING.md) for test scenarios
4. ✅ See [IMPLEMENTATION.md](IMPLEMENTATION.md) for technical details

---

## Support

- **Documentation**: [AGENTS.md](AGENTS.md)
- **Towns Docs**: https://docs.towns.com
- **Issues**: Check console logs

---

## Production Deployment

For production, you need:

1. **Persistent Storage**: Migrate from in-memory to database
2. **Monitoring**: Track gas balance and errors
3. **Hosting**: Deploy to Render, Railway, or Fly.io

See [SETUP.md](SETUP.md) for detailed deployment instructions.

---

🎉 **You're ready to play!**

Create your first game and start guessing! 🎮

