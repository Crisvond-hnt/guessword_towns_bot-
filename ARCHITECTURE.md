# Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     WORD GUESS GAME BOT                         │
│                    (Towns Protocol)                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────┐                           ┌──────────────┐
│  Gas Wallet  │                           │   Treasury   │
│     (EOA)    │                           │   (Smart     │
│              │                           │   Account)   │
│ Signs & Pays │                           │ Holds Funds  │
│  Gas Fees    │                           │ Prize Pools  │
└──────────────┘                           └──────────────┘
        │                                           │
        │ MUST Fund with Base ETH                  │ Receives Payments
        │                                           │ Sends Payouts
        └───────────────────┬───────────────────────┘
                            │
                            ▼
                ┌───────────────────────┐
                │   Base Mainnet        │
                │   Chain ID: 8453      │
                └───────────────────────┘
```

## Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BOT CORE                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Commands   │  │   Handlers   │  │   Storage    │        │
│  │              │  │              │  │              │        │
│  │ • create     │  │ • onSlash    │  │ • Games      │        │
│  │ • guess      │  │ • onInteract │  │ • Guesses    │        │
│  │ • stats      │  │ • onPayment  │  │ • Pending    │        │
│  │ • help       │  │              │  │              │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                      MIDDLEWARE                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Security   │  │  Validation  │  │ Rate Limit   │        │
│  │              │  │              │  │              │        │
│  │ • Admin      │  │ • Input      │  │ • 5s cool    │        │
│  │   Check      │  │   Check      │  │   down       │        │
│  │ • Payment    │  │ • Range      │  │ • Per user   │        │
│  │   Verify     │  │   Check      │  │              │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Game Creation Flow

```
Admin                Bot                    Blockchain
  │                   │                          │
  │  /create-game     │                          │
  ├──────────────────>│                          │
  │                   │                          │
  │                   │ Check Admin              │
  │                   │ (hasAdminPermission)     │
  │                   ├─────────────────────────>│
  │                   │<─────────────────────────┤
  │                   │                          │
  │                   │ Validate Word            │
  │                   │ Create Game Object       │
  │                   │ Store in Map             │
  │                   │                          │
  │  Announcement     │                          │
  │<──────────────────┤                          │
  │                   │                          │
```

### 2. Guess & Payment Flow

```
Player              Bot                    Blockchain
  │                  │                          │
  │  /guess-word     │                          │
  ├─────────────────>│                          │
  │                  │                          │
  │  Form (text)     │                          │
  │<─────────────────┤                          │
  │                  │                          │
  │  Submit "word"   │                          │
  ├─────────────────>│                          │
  │                  │                          │
  │                  │ Validate Input           │
  │                  │ Check Rate Limit         │
  │                  │                          │
  │  Payment Request │                          │
  │<─────────────────┤                          │
  │                  │                          │
  │  Approve TX      │                          │
  ├─────────────────>│                          │
  │                  │                          │
  │                  │ Send Transaction         │
  │                  ├─────────────────────────>│
  │                  │                          │
  │                  │ waitForTransactionReceipt│
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ Verify Status            │
  │                  │ Check Guess              │
  │                  │ Update Pool              │
  │                  │                          │
  │  Result          │                          │
  │<─────────────────┤                          │
  │                  │                          │
```

### 3. Winner Payout Flow

```
Winner              Bot                    Blockchain
  │                  │                          │
  │  Correct Guess   │                          │
  ├─────────────────>│                          │
  │                  │                          │
  │                  │ Calculate Split:         │
  │                  │ - Winner: 80%            │
  │                  │ - Bot: 20%               │
  │                  │                          │
  │                  │ execute() Batch TX       │
  │                  ├─────────────────────────>│
  │                  │                          │
  │                  │ Send 80% to Winner       │
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ waitForTransactionReceipt│
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ End Game                 │
  │                  │ Store Winner             │
  │                  │                          │
  │  Announcement    │                          │
  │<─────────────────┤                          │
  │                  │                          │
```

### 4. Admin End Game Flow

```
Admin               Bot                    Blockchain
  │                  │                          │
  │  /end-game       │                          │
  ├─────────────────>│                          │
  │                  │                          │
  │                  │ Check Admin              │
  │                  ├─────────────────────────>│
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ Get All Guesses          │
  │                  │ Calculate Refunds        │
  │                  │                          │
  │                  │ execute() Batch Refund   │
  │                  ├─────────────────────────>│
  │                  │                          │
  │                  │ Refund All Players       │
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ waitForTransactionReceipt│
  │                  │<─────────────────────────┤
  │                  │                          │
  │                  │ End Game                 │
  │                  │ Clear State              │
  │                  │                          │
  │  Announcement    │                          │
  │<─────────────────┤                          │
  │                  │                          │
```

## State Machine

```
                    ┌─────────────┐
                    │   NO GAME   │
                    └──────┬──────┘
                           │
                           │ /create-game
                           │ (Admin)
                           ▼
                    ┌─────────────┐
                    │    ACTIVE   │◄───┐
                    │    GAME     │    │
                    └──────┬──────┘    │
                           │           │
                ┌──────────┼──────────┐│
                │          │          ││
                │          │          ││ Wrong Guess
                │          │          ││ (Add to Pool)
                │          │          │└─────┘
                │          │          │
                │          │          │
        Correct Guess   /end-game    │
        (Winner!)       (Admin)      │
                │          │          │
                ▼          ▼          │
         ┌──────────┐ ┌──────────┐   │
         │  PAYOUT  │ │  REFUND  │   │
         │  WINNER  │ │   ALL    │   │
         └────┬─────┘ └────┬─────┘   │
              │            │          │
              │            │          │
              └────────┬───┘          │
                       │              │
                       ▼              │
                ┌─────────────┐       │
                │    ENDED    │       │
                │    GAME     │       │
                └─────────────┘       │
                       │              │
                       │              │
                       └──────────────┘
                     (Can create new)
```

## Storage Schema

```
┌─────────────────────────────────────────────────────────────┐
│                        STORAGE                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  currentGame: Map<spaceId, Game>                           │
│  ┌──────────────────────────────────────────────────┐      │
│  │ Game {                                           │      │
│  │   id: string                                     │      │
│  │   word: string (secret)                          │      │
│  │   creatorId: string                              │      │
│  │   spaceId: string                                │      │
│  │   channelId: string                              │      │
│  │   guessPrice: string                             │      │
│  │   status: 'active' | 'ended'                     │      │
│  │   winnerId?: string                              │      │
│  │   totalPool: bigint                              │      │
│  │   createdAt: Date                                │      │
│  │   endedAt?: Date                                 │      │
│  │ }                                                │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  guesses: Map<gameId, Guess[]>                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │ Guess {                                          │      │
│  │   gameId: string                                 │      │
│  │   userId: string                                 │      │
│  │   guess: string                                  │      │
│  │   txHash: string                                 │      │
│  │   timestamp: Date                                │      │
│  │ }                                                │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  pendingGuesses: Map<paymentId, PendingGuess>              │
│  ┌──────────────────────────────────────────────────┐      │
│  │ PendingGuess {                                   │      │
│  │   paymentId: string                              │      │
│  │   gameId: string                                 │      │
│  │   userId: string                                 │      │
│  │   guess: string                                  │      │
│  │   channelId: string                              │      │
│  │   spaceId: string                                │      │
│  │ }                                                │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  userLastGuess: Map<userId, timestamp>                     │
│  (Rate limiting)                                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Layer 1: Admin Permissions                                │
│  ┌──────────────────────────────────────────────────┐      │
│  │ hasAdminPermission(userId, spaceId)              │      │
│  │ → Only admins can create/end games               │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Layer 2: Payment Verification                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │ waitForTransactionReceipt(txHash)                │      │
│  │ → Verify on-chain before accepting guess         │      │
│  │ → Check receipt.status === 'success'             │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Layer 3: Input Validation                                 │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Word length: 3-20 characters                   │      │
│  │ • Characters: [a-z] only                         │      │
│  │ • Price range: 0.0001-1 ETH                      │      │
│  │ • Case-insensitive matching                      │      │
│  │ • Whitespace trimming                            │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Layer 4: Rate Limiting                                    │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • 5-second cooldown per user                     │      │
│  │ • Prevents spam and abuse                        │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Layer 5: Atomic Operations                                │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Batch payouts (all-or-nothing)                 │      │
│  │ • Batch refunds (all-or-nothing)                 │      │
│  │ • No partial failures                            │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                    TECHNOLOGY STACK                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Runtime & Language                                        │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Bun (JavaScript runtime)                       │      │
│  │ • TypeScript (strict mode)                       │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Bot Framework                                             │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • @towns-protocol/bot v0.0.453                   │      │
│  │ • @towns-protocol/web3 v0.0.453                  │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Blockchain                                                │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Viem v2.29.3 (Ethereum library)                │      │
│  │ • Base Mainnet (Chain ID: 8453)                  │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Web Server                                                │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Hono v4.7.11 (lightweight framework)           │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT OPTIONS                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Option 1: Render.com                                      │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Auto-deploy from GitHub                        │      │
│  │ • Environment variables in dashboard             │      │
│  │ • Free tier available                            │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Option 2: Railway.app                                     │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Auto-detects Bun                               │      │
│  │ • Simple deployment                              │      │
│  │ • Good for prototypes                            │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Option 3: Fly.io                                          │
│  ┌──────────────────────────────────────────────────┐      │
│  │ • Global edge deployment                         │      │
│  │ • Low latency                                    │      │
│  │ • Production-ready                               │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Performance Characteristics

```
┌─────────────────────────────────────────────────────────────┐
│                    PERFORMANCE METRICS                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Response Times                                            │
│  ┌──────────────────────────────────────────────────┐      │
│  │ Command execution:      < 100ms                  │      │
│  │ Form display:           < 200ms                  │      │
│  │ Payment verification:   2-5 seconds              │      │
│  │ Batch payout:           5-10 seconds             │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Gas Costs (Base Mainnet)                                  │
│  ┌──────────────────────────────────────────────────┐      │
│  │ Winner payout:          ~0.0001 ETH              │      │
│  │ Single refund:          ~0.0001 ETH              │      │
│  │ Batch refund (10):      ~0.0003 ETH              │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
│  Scalability                                               │
│  ┌──────────────────────────────────────────────────┐      │
│  │ Games per space:        1 active                 │      │
│  │ Players per game:       Unlimited                │      │
│  │ Guesses per player:     Unlimited                │      │
│  │ Rate limit:             5s cooldown              │      │
│  └──────────────────────────────────────────────────┘      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Design Decisions

### 1. Two-Wallet Architecture
**Why**: Separation of concerns
- Gas wallet: Transaction signing and fees
- Treasury: Prize pool management

### 2. Batch Operations
**Why**: Atomic execution and gas efficiency
- All payouts/refunds succeed or fail together
- Lower gas costs than individual transactions

### 3. On-Chain Verification
**Why**: Security and trust
- Cannot fake payments
- Blockchain is source of truth

### 4. In-Memory Storage
**Why**: Simplicity for MVP
- Fast development
- Easy to understand
- **Note**: Requires database for production

### 5. Rate Limiting
**Why**: Prevent abuse
- 5-second cooldown reasonable
- Prevents spam attacks

### 6. 80/20 Split
**Why**: Incentivize participation
- Winner gets majority
- Bot sustains operations

---

Built with ❤️ using Towns Protocol

