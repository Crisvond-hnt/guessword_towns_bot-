import type { BotCommand } from '@towns-protocol/bot'

// Word Guessing Game Bot Commands
const commands = [
    {
        name: 'help',
        description: 'Show all available commands',
    },
    {
        name: 'create-game',
        description: 'Admin: Create a new word guessing game',
    },
    {
        name: 'set-price',
        description: 'Admin: Set the guess price in ETH',
    },
    {
        name: 'end-game',
        description: 'Admin: End the current game',
    },
    {
        name: 'game-stats',
        description: 'Show current game statistics',
    },
    {
        name: 'guess-word',
        description: 'Make a guess and pay the entry fee',
    },
    {
        name: 'current-game',
        description: 'Show current game information',
    },
    {
        name: 'my-guesses',
        description: 'Show your guesses in the current game',
    },
] as const satisfies BotCommand[]

export default commands
