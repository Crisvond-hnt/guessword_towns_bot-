# Testing Guide

## Pre-Testing Checklist

- [ ] Bot deployed and running
- [ ] Gas wallet funded with Base ETH (minimum 0.01 ETH)
- [ ] Bot added to your Towns space
- [ ] You have admin permissions in the space

## Test Scenarios

### 1. Basic Command Testing

#### Test: Help Command
```
/help
```

**Expected**: Bot shows all available commands with descriptions.

**Pass Criteria**: ✅ All 8 commands listed

---

### 2. Admin Permission Testing

#### Test: Non-Admin Cannot Create Game
1. Have a non-admin user try:
   ```
   /create-game test
   ```

**Expected**: `❌ Admin only command`

**Pass Criteria**: ✅ Command rejected

#### Test: Admin Can Create Game
1. As admin, run:
   ```
   /create-game bitcoin
   ```

**Expected**: 
```
🎮 New Word Game Started!
💰 Price per guess: 0.001 ETH
🎯 Use /guess-word to play!
Good luck! 🍀
```

**Pass Criteria**: ✅ Game created successfully

---

### 3. Game Information Testing

#### Test: Current Game Info
```
/current-game
```

**Expected**: Shows prize pool (0 ETH), price per guess, total guesses (0)

**Pass Criteria**: ✅ Correct information displayed

#### Test: Game Stats
```
/game-stats
```

**Expected**: Shows status (Active), pool, guesses, unique players

**Pass Criteria**: ✅ Statistics displayed correctly

---

### 4. Guessing Flow Testing

#### Test: Submit Wrong Guess
1. User runs:
   ```
   /guess-word
   ```
2. Interactive form appears
3. User enters: `ethereum`
4. User approves payment transaction (0.001 ETH)
5. Wait for payment verification

**Expected**:
```
⏳ Verifying payment...
❌ @user Wrong guess!
💰 Current pool: 0.001 ETH
🎯 Total guesses: 1
Try again!
```

**Pass Criteria**: 
- ✅ Payment verified on-chain
- ✅ Money added to pool
- ✅ Guess recorded
- ✅ User notified

#### Test: Submit Correct Guess
1. User runs:
   ```
   /guess-word
   ```
2. User enters: `bitcoin` (the correct word)
3. User approves payment transaction

**Expected**:
```
⏳ Verifying payment...
💰 Processing winner payout...
🏆 WINNER!
@user guessed the word: bitcoin
💰 Prize: [80% of pool] ETH
📊 Total pool: [total] ETH
🎯 Total guesses: [count]
🏦 Bot treasury: [20% of pool] ETH
Congratulations! 🎉
```

**Pass Criteria**:
- ✅ Winner receives 80% of pool
- ✅ Bot keeps 20%
- ✅ Game ends automatically
- ✅ Winner announced with mention

---

### 5. Rate Limiting Testing

#### Test: Rapid Guessing Prevention
1. User submits a guess
2. Immediately try to submit another guess (within 5 seconds)

**Expected**: `⏳ Wait 5 seconds between guesses`

**Pass Criteria**: ✅ Rate limit enforced

---

### 6. Input Validation Testing

#### Test: Invalid Word Length
```
/create-game ab
```

**Expected**: `❌ Word must be 3-20 characters`

**Pass Criteria**: ✅ Validation works

#### Test: Invalid Characters
```
/create-game test123
```

**Expected**: `❌ Word must contain only letters`

**Pass Criteria**: ✅ Validation works

#### Test: Invalid Price
```
/set-price 5
```

**Expected**: `❌ Price must be between 0.0001 and 1 ETH`

**Pass Criteria**: ✅ Validation works

---

### 7. Price Setting Testing

#### Test: Change Guess Price
1. Admin runs:
   ```
   /set-price 0.005
   ```

**Expected**: `✅ Guess price updated to 0.005 ETH`

2. Check with:
   ```
   /current-game
   ```

**Pass Criteria**: ✅ Price updated correctly

---

### 8. User Guess History Testing

#### Test: View My Guesses
1. After making several guesses, run:
   ```
   /my-guesses
   ```

**Expected**: List of all guesses with timestamps and total spent

**Pass Criteria**: ✅ All guesses shown correctly

---

### 9. Admin End Game Testing

#### Test: End Game Without Winner
1. Create a game
2. Have users make some guesses (all wrong)
3. Admin runs:
   ```
   /end-game
   ```

**Expected**:
```
💰 Refunding all players...
🛑 Game Ended by Admin
The word was: [word]
💰 [count] players refunded
Total refunded: [amount] ETH
```

**Pass Criteria**:
- ✅ All players refunded
- ✅ Word revealed
- ✅ Game ended

---

### 10. Payment Verification Testing

#### Test: Failed Payment Rejection
1. User starts guess flow
2. User rejects/cancels payment transaction

**Expected**: `❌ Payment not completed`

**Pass Criteria**: ✅ Guess not accepted without payment

#### Test: On-Chain Verification
1. User submits guess with payment
2. Monitor console logs

**Expected**: Log shows payment verification with `waitForTransactionReceipt`

**Pass Criteria**: ✅ On-chain verification occurs before accepting guess

---

### 11. Edge Cases Testing

#### Test: Multiple Games Prevention
1. Create a game
2. Try to create another game without ending first

**Expected**: `❌ Game already active. End it first with /end-game`

**Pass Criteria**: ✅ Only one active game per space

#### Test: No Active Game
1. Run `/guess-word` without active game

**Expected**: `❌ No active game`

**Pass Criteria**: ✅ Proper error message

#### Test: Empty Guess
1. Start guess flow
2. Submit empty text input

**Expected**: `❌ Guess cannot be empty`

**Pass Criteria**: ✅ Validation works

---

## Performance Testing

### Test: Batch Payout (Multiple Players)
1. Create game with low price (0.0001 ETH)
2. Have 10+ users make wrong guesses
3. Have one user guess correctly

**Expected**: 
- All transactions processed in single batch
- Winner receives correct amount
- Bot keeps correct percentage

**Pass Criteria**: ✅ Batch operation succeeds

### Test: Batch Refund (Multiple Players)
1. Create game
2. Have 10+ users make wrong guesses
3. Admin ends game

**Expected**: 
- All refunds processed in single batch
- All players receive refunds

**Pass Criteria**: ✅ Batch refund succeeds

---

## Security Testing

### Test: Case Sensitivity
1. Create game: `/create-game Bitcoin`
2. User guesses: `bitcoin` (lowercase)

**Expected**: ✅ Match succeeds (case-insensitive)

### Test: Whitespace Handling
1. User enters guess with leading/trailing spaces: `  bitcoin  `

**Expected**: ✅ Spaces trimmed, match works

### Test: Payment Amount Verification
1. Monitor blockchain transactions
2. Verify exact amounts match game price

**Expected**: ✅ Correct amounts transferred

---

## Complete Test Run

### Scenario: Full Game Lifecycle

1. **Setup**
   - Admin: `/create-game blockchain`
   - Admin: `/set-price 0.002`

2. **Players Guess (Wrong)**
   - Alice: `/guess-word` → `bitcoin` → ❌
   - Bob: `/guess-word` → `ethereum` → ❌
   - Charlie: `/guess-word` → `crypto` → ❌

3. **Check Status**
   - Anyone: `/current-game`
   - Verify: Pool = 0.006 ETH, 3 guesses

4. **Winner**
   - Dave: `/guess-word` → `blockchain` → ✅
   - Verify: Dave receives 0.0048 ETH (80%)
   - Verify: Bot keeps 0.0012 ETH (20%)

5. **Verify**
   - Check transactions on Basescan
   - Verify all amounts correct
   - Verify game ended

**Pass Criteria**: ✅ Complete flow works end-to-end

---

## Monitoring Checklist

During testing, monitor:

- [ ] Console logs for errors
- [ ] Gas wallet balance (should decrease)
- [ ] Treasury balance (should increase by 20% of pools)
- [ ] Transaction confirmations on Basescan
- [ ] Response times for commands
- [ ] Payment verification times

---

## Known Limitations (In-Memory Storage)

⚠️ **WARNING**: Current implementation uses in-memory storage:

- Data lost on bot restart
- No persistence between deployments
- Not suitable for production without database migration

For production, migrate to SQLite/PostgreSQL (see AGENTS.md §19.4)

---

## Test Results Template

```
Date: ___________
Tester: ___________
Environment: [ ] Development [ ] Production

| Test | Pass | Fail | Notes |
|------|------|------|-------|
| Help command | [ ] | [ ] | |
| Admin permissions | [ ] | [ ] | |
| Create game | [ ] | [ ] | |
| Wrong guess | [ ] | [ ] | |
| Correct guess | [ ] | [ ] | |
| Winner payout | [ ] | [ ] | |
| Rate limiting | [ ] | [ ] | |
| Input validation | [ ] | [ ] | |
| End game refund | [ ] | [ ] | |
| Payment verification | [ ] | [ ] | |

Overall: [ ] PASS [ ] FAIL

Issues Found:
_________________________________
_________________________________
```

---

## Support

If tests fail:
1. Check console logs for errors
2. Verify gas wallet has sufficient ETH
3. Check BASE_RPC_URL is set correctly
4. Review AGENTS.md for SDK details
5. Check Basescan for transaction details

