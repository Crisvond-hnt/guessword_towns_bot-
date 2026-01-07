import { makeTownsBot } from '@towns-protocol/bot'
import { parseEther, formatEther } from 'viem'
import { waitForTransactionReceipt } from 'viem/actions'
import { execute } from 'viem/experimental/erc7821'
import commands from './commands'

// ==================== DATA STRUCTURES ====================
// WARNING: In-memory storage - data lost on restart
// Production: Use SQLite/PostgreSQL (§19.4)

interface Game {
    id: string
    word: string // Secret word (case-insensitive)
    creatorId: string
    spaceId: string
    channelId: string
    guessPrice: string // In ETH
    status: 'active' | 'ended'
    winnerId?: string
    totalPool: bigint
    createdAt: Date
    endedAt?: Date
}

interface Guess {
    gameId: string
    userId: string
    guess: string
    txHash: string
    timestamp: Date
}

interface PendingGuess {
    paymentId: string
    gameId: string
    userId: string
    guess: string
    channelId: string
    spaceId: string
}

// Storage
const currentGame = new Map<string, Game>() // spaceId -> active game
const guesses = new Map<string, Guess[]>() // gameId -> guesses[]
const pendingGuesses = new Map<string, PendingGuess>() // paymentId -> pending guess
const userLastGuess = new Map<string, number>() // userId -> timestamp (rate limiting)

// ==================== BOT INITIALIZATION ====================

const bot = await makeTownsBot(process.env.APP_PRIVATE_DATA!, process.env.JWT_SECRET!, {
    commands,
    baseRpcUrl: process.env.BASE_RPC_URL,
})

console.log('🎮 Word Guess Game Bot initialized!')
console.log(`💰 Gas Wallet: ${bot.viem.account.address}`)
console.log(`🏦 Treasury: ${bot.appAddress}`)

// ==================== COMMAND HANDLERS ====================

// /help - Show all commands
bot.onSlashCommand('help', async (handler, { channelId }) => {
    await handler.sendMessage(
        channelId,
        '**🎮 Word Guess Game Bot**\n\n' +
            '**Admin Commands:**\n' +
            '• `/create-game <word>` - Create a new game\n' +
            '• `/set-price <amount>` - Set guess price in ETH\n' +
            '• `/end-game` - End current game and refund\n' +
            '• `/game-stats` - View game statistics\n\n' +
            '**Player Commands:**\n' +
            '• `/guess-word` - Make a guess (pay to play)\n' +
            '• `/current-game` - View game info\n' +
            '• `/my-guesses` - View your guesses\n\n' +
            '**How to Play:**\n' +
            '1. Admin creates a game with a secret word\n' +
            '2. Players pay to guess the word\n' +
            '3. First correct guess wins 80% of the pool!\n' +
            '4. Bot keeps 20% as treasury\n\n' +
            'Good luck! 🍀',
    )
})

// /create-game <word> - Admin creates game (§13.2)
bot.onSlashCommand('create-game', async (handler, event) => {
    // 1. Check admin permission (§13.2)
    const isAdmin = await handler.hasAdminPermission(event.userId, event.spaceId)
    if (!isAdmin) {
        await handler.sendMessage(event.channelId, '❌ Admin only command')
        return
    }

    // 2. Check if game already active
    const existing = currentGame.get(event.spaceId)
    if (existing?.status === 'active') {
        await handler.sendMessage(
            event.channelId,
            '❌ Game already active. End it first with `/end-game`',
        )
        return
    }

    // 3. Get word from args
    const word = event.args.join(' ').toLowerCase().trim()
    if (!word) {
        await handler.sendMessage(event.channelId, '❌ Usage: `/create-game <word>`')
        return
    }

    // 4. Validate word
    if (word.length < 3 || word.length > 20) {
        await handler.sendMessage(event.channelId, '❌ Word must be 3-20 characters')
        return
    }

    if (!/^[a-z]+$/.test(word)) {
        await handler.sendMessage(event.channelId, '❌ Word must contain only letters')
        return
    }

    // 5. Create game
    const gameId = `game-${Date.now()}`
    const game: Game = {
        id: gameId,
        word,
        creatorId: event.userId,
        spaceId: event.spaceId,
        channelId: event.channelId,
        guessPrice: '0.00001', // Default
        status: 'active',
        totalPool: 0n,
        createdAt: new Date(),
    }

    currentGame.set(event.spaceId, game)
    guesses.set(gameId, [])

    // 6. Announce
    await handler.sendMessage(
        event.channelId,
        '🎮 **New Word Game Started!**\n\n' +
            `💰 Price per guess: ${game.guessPrice} ETH\n` +
            `🎯 Use \`/guess-word\` to play!\n` +
            `📊 Use \`/current-game\` for info\n\n` +
            'Good luck! 🍀',
    )

    console.log(`✅ Game created: ${gameId} | Word: ${word} | Creator: ${event.userId}`)
})

// /set-price <amount> - Admin sets guess price
bot.onSlashCommand('set-price', async (handler, event) => {
    // Check admin
    const isAdmin = await handler.hasAdminPermission(event.userId, event.spaceId)
    if (!isAdmin) {
        await handler.sendMessage(event.channelId, '❌ Admin only command')
        return
    }

    const game = currentGame.get(event.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(event.channelId, '❌ No active game')
        return
    }

    const priceInput = event.args[0]
    if (!priceInput) {
        await handler.sendMessage(event.channelId, '❌ Usage: `/set-price <amount>`')
        return
    }

    const price = parseFloat(priceInput)
    if (isNaN(price) || price < 0.0001 || price > 1) {
        await handler.sendMessage(event.channelId, '❌ Price must be between 0.0001 and 1 ETH')
        return
    }

    game.guessPrice = price.toString()
    await handler.sendMessage(
        event.channelId,
        `✅ Guess price updated to ${game.guessPrice} ETH`,
    )
})

// /game-stats - Show game statistics
bot.onSlashCommand('game-stats', async (handler, event) => {
    const game = currentGame.get(event.spaceId)
    if (!game) {
        await handler.sendMessage(event.channelId, '❌ No game found in this space')
        return
    }

    const gameGuesses = guesses.get(game.id) || []
    const uniquePlayers = new Set(gameGuesses.map((g) => g.userId)).size

    await handler.sendMessage(
        event.channelId,
        `📊 **Game Statistics**\n\n` +
            `🎯 Status: ${game.status === 'active' ? '🟢 Active' : '🔴 Ended'}\n` +
            `💰 Prize Pool: ${formatEther(game.totalPool)} ETH\n` +
            `🎲 Total Guesses: ${gameGuesses.length}\n` +
            `👥 Unique Players: ${uniquePlayers}\n` +
            `💵 Price per Guess: ${game.guessPrice} ETH\n` +
            `📅 Created: ${game.createdAt.toLocaleString()}\n` +
            (game.winnerId ? `🏆 Winner: <@${game.winnerId}>` : ''),
        game.winnerId ? { mentions: [{ userId: game.winnerId, displayName: 'Winner' }] } : {},
    )
})

// /current-game - Show current game info
bot.onSlashCommand('current-game', async (handler, event) => {
    const game = currentGame.get(event.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(event.channelId, '❌ No active game')
        return
    }

    const gameGuesses = guesses.get(game.id) || []
    const uniquePlayers = new Set(gameGuesses.map((g) => g.userId)).size

    await handler.sendMessage(
        event.channelId,
        '🎮 **Current Game**\n\n' +
            `💰 Prize Pool: ${formatEther(game.totalPool)} ETH\n` +
            `💵 Price per Guess: ${game.guessPrice} ETH\n` +
            `🎲 Total Guesses: ${gameGuesses.length}\n` +
            `👥 Players: ${uniquePlayers}\n` +
            `🏆 Winner gets 80% of pool!\n\n` +
            'Use `/guess-word` to play!',
    )
})

// /my-guesses - Show user's guesses
bot.onSlashCommand('my-guesses', async (handler, event) => {
    const game = currentGame.get(event.spaceId)
    if (!game) {
        await handler.sendMessage(event.channelId, '❌ No game found in this space')
        return
    }

    const gameGuesses = guesses.get(game.id) || []
    const userGuesses = gameGuesses.filter((g) => g.userId === event.userId)

    if (userGuesses.length === 0) {
        await handler.sendMessage(event.channelId, '❌ You have not made any guesses yet')
        return
    }

    const guessList = userGuesses
        .map((g, i) => `${i + 1}. **${g.guess}** - ${g.timestamp.toLocaleTimeString()}`)
        .join('\n')

    await handler.sendMessage(
        event.channelId,
        `📝 **Your Guesses**\n\n${guessList}\n\n` +
            `Total spent: ${formatEther(parseEther(game.guessPrice) * BigInt(userGuesses.length))} ETH`,
    )
})

// /guess-word - User makes a guess (§9.1)
bot.onSlashCommand('guess-word', async (handler, event) => {
    // 1. Check active game
    const game = currentGame.get(event.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(event.channelId, '❌ No active game')
        return
    }

    // 2. Rate limiting (§19.4)
    const lastGuess = userLastGuess.get(event.userId)
    if (lastGuess && Date.now() - lastGuess < 5000) {
        await handler.sendMessage(event.channelId, '⏳ Wait 5 seconds between guesses')
        return
    }

    // 3. Send interactive form (§9.1)
    await handler.sendInteractionRequest(event.channelId, {
        type: 'form',
        id: 'guess-form',
        components: [
            { id: 'guess', type: 'textInput', placeholder: 'Enter your guess...' },
            { id: 'submit', type: 'button', label: `Pay ${game.guessPrice} ETH & Guess` },
        ],
        recipient: event.userId,
    })
})

// ==================== INTERACTION HANDLERS ====================

// Handle form submission (guess input)
bot.onInteractionResponse(async (handler, event) => {
    if (event.response.payload.content?.case !== 'form') return

    const form = event.response.payload.content.value
    if (form.requestId !== 'guess-form') return

    // Extract guess
    let guess = ''
    for (const c of form.components) {
        if (c.component.case === 'textInput' && c.id === 'guess') {
            guess = c.component.value.value.toLowerCase().trim()
        }
    }

    if (!guess) {
        await handler.sendMessage(event.channelId, '❌ Guess cannot be empty')
        return
    }

    // Validate guess
    if (guess.length < 3 || guess.length > 20) {
        await handler.sendMessage(event.channelId, '❌ Guess must be 3-20 characters')
        return
    }

    if (!/^[a-z]+$/.test(guess)) {
        await handler.sendMessage(event.channelId, '❌ Guess must contain only letters')
        return
    }

    // Get game
    const game = currentGame.get(event.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(event.channelId, '❌ Game ended')
        return
    }

    // Send payment request (§10.1)
    const paymentId = `payment-${event.userId}-${Date.now()}`
    await handler.sendInteractionRequest(event.channelId, {
        type: 'transaction',
        id: paymentId,
        title: 'Pay to Guess',
        subtitle: `${game.guessPrice} ETH`,
        tx: {
            chainId: '8453',
            to: bot.appAddress,
            value: parseEther(game.guessPrice).toString(),
            data: '0x',
            signerWallet: undefined,
        },
        recipient: event.userId,
    })

    // Store pending guess
    pendingGuesses.set(paymentId, {
        paymentId,
        gameId: game.id,
        userId: event.userId,
        guess,
        channelId: event.channelId,
        spaceId: event.spaceId,
    })

    console.log(`📝 Pending guess: ${guess} | User: ${event.userId} | Payment: ${paymentId}`)
})

// Handle payment verification and guess processing (§10.5)
bot.onInteractionResponse(async (handler, event) => {
    if (event.response.payload.content?.case !== 'transaction') return

    const tx = event.response.payload.content.value
    const pending = pendingGuesses.get(tx.requestId)

    if (!pending) return

    if (!tx.txHash) {
        await handler.sendMessage(pending.channelId, '❌ Payment not completed')
        pendingGuesses.delete(tx.requestId)
        return
    }

    // CRITICAL: Verify payment (§10.5)
    await handler.sendMessage(pending.channelId, '⏳ Verifying payment...')

    try {
        const receipt = await waitForTransactionReceipt(bot.viem, {
            hash: tx.txHash as `0x${string}`,
        })

        if (receipt.status !== 'success') {
            await handler.sendMessage(pending.channelId, '❌ Payment failed on-chain')
            pendingGuesses.delete(tx.requestId)
            return
        }
    } catch (error) {
        console.error('Payment verification error:', error)
        await handler.sendMessage(pending.channelId, '❌ Payment verification failed')
        pendingGuesses.delete(tx.requestId)
        return
    }

    // Payment verified - process guess
    const game = currentGame.get(pending.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(pending.channelId, '❌ Game ended')
        pendingGuesses.delete(tx.requestId)
        return
    }

    // Store guess
    const gameGuesses = guesses.get(game.id) || []
    gameGuesses.push({
        gameId: game.id,
        userId: pending.userId,
        guess: pending.guess,
        txHash: tx.txHash,
        timestamp: new Date(),
    })
    guesses.set(game.id, gameGuesses)

    // Update pool
    game.totalPool += parseEther(game.guessPrice)

    // Update rate limit
    userLastGuess.set(pending.userId, Date.now())

    console.log(
        `✅ Guess processed: ${pending.guess} | Correct: ${pending.guess === game.word} | Pool: ${formatEther(game.totalPool)} ETH`,
    )

    // Check if correct
    if (pending.guess === game.word) {
        // WINNER! (§12.4)
        game.status = 'ended'
        game.winnerId = pending.userId
        game.endedAt = new Date()

        // Calculate prizes (80/20 split)
        const winnerShare = (game.totalPool * 80n) / 100n
        const botShare = game.totalPool - winnerShare

        console.log(
            `🏆 WINNER! ${pending.userId} | Prize: ${formatEther(winnerShare)} ETH | Bot: ${formatEther(botShare)} ETH`,
        )

        // Batch payout (§12.4)
        try {
            await handler.sendMessage(pending.channelId, '💰 Processing winner payout...')

            const hash = await execute(bot.viem, {
                address: bot.appAddress,
                account: bot.viem.account,
                calls: [
                    {
                        to: pending.userId as `0x${string}`,
                        value: winnerShare,
                    },
                ],
            })

            // Wait for payout confirmation
            await waitForTransactionReceipt(bot.viem, { hash })

            // Announce winner
            await handler.sendMessage(
                pending.channelId,
                '🏆 **WINNER!**\n\n' +
                    `<@${pending.userId}> guessed the word: **${game.word}**\n\n` +
                    `💰 Prize: ${formatEther(winnerShare)} ETH\n` +
                    `📊 Total pool: ${formatEther(game.totalPool)} ETH\n` +
                    `🎯 Total guesses: ${gameGuesses.length}\n` +
                    `🏦 Bot treasury: ${formatEther(botShare)} ETH\n\n` +
                    'Congratulations! 🎉',
                {
                    mentions: [{ userId: pending.userId, displayName: 'Winner' }],
                },
            )

            console.log(`✅ Winner payout complete: ${hash}`)
        } catch (error) {
            console.error('Payout error:', error)
            await handler.sendMessage(
                pending.channelId,
                '❌ Error processing payout. Please contact admin.',
            )
        }
    } else {
        // Wrong guess
        await handler.sendMessage(
            pending.channelId,
            `❌ <@${pending.userId}> Wrong guess!\n\n` +
                `💰 Current pool: ${formatEther(game.totalPool)} ETH\n` +
                `🎯 Total guesses: ${gameGuesses.length}\n\n` +
                'Try again!',
            {
                mentions: [{ userId: pending.userId, displayName: 'User' }],
            },
        )
    }

    pendingGuesses.delete(tx.requestId)
})

// /end-game - Admin ends game and refunds (§12.4)
bot.onSlashCommand('end-game', async (handler, event) => {
    // Check admin
    const isAdmin = await handler.hasAdminPermission(event.userId, event.spaceId)
    if (!isAdmin) {
        await handler.sendMessage(event.channelId, '❌ Admin only command')
        return
    }

    const game = currentGame.get(event.spaceId)
    if (!game || game.status !== 'active') {
        await handler.sendMessage(event.channelId, '❌ No active game')
        return
    }

    // End game
    game.status = 'ended'
    game.endedAt = new Date()

    const gameGuesses = guesses.get(game.id) || []

    if (gameGuesses.length === 0) {
        await handler.sendMessage(
            event.channelId,
            `🛑 **Game Ended**\n\nThe word was: **${game.word}**\n\nNo guesses were made.`,
        )
        return
    }

    // Refund all players (batch operation §12.4)
    await handler.sendMessage(event.channelId, '💰 Refunding all players...')

    try {
        const refundCalls = gameGuesses.map((g) => ({
            to: g.userId as `0x${string}`,
            value: parseEther(game.guessPrice),
        }))

        const hash = await execute(bot.viem, {
            address: bot.appAddress,
            account: bot.viem.account,
            calls: refundCalls,
        })

        await waitForTransactionReceipt(bot.viem, { hash })

        await handler.sendMessage(
            event.channelId,
            '🛑 **Game Ended by Admin**\n\n' +
                `The word was: **${game.word}**\n` +
                `💰 ${gameGuesses.length} players refunded\n` +
                `Total refunded: ${formatEther(game.totalPool)} ETH`,
        )

        console.log(`✅ Game ended and refunded: ${hash}`)
    } catch (error) {
        console.error('Refund error:', error)
        await handler.sendMessage(event.channelId, '❌ Error processing refunds. Please try again.')
    }
})

// ==================== START BOT ====================

const app = bot.start()
export default app
