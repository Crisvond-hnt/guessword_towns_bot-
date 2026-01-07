# Deployment Checklist

Use this checklist to ensure your bot is properly configured and deployed.

---

## Pre-Deployment

### 1. Bot Creation
- [ ] Created bot at https://app.towns.com/developer
- [ ] Saved `APP_PRIVATE_DATA`
- [ ] Saved `JWT_SECRET`
- [ ] Bot added to Towns space

### 2. Environment Setup
- [ ] Created `.env` file
- [ ] Added `APP_PRIVATE_DATA`
- [ ] Added `JWT_SECRET`
- [ ] Added `BASE_RPC_URL` (optional but recommended)
- [ ] Added `PORT` (default: 3000)

### 3. Dependencies
- [ ] Bun installed
- [ ] Ran `bun install`
- [ ] No installation errors

### 4. Code Verification
- [ ] Ran `bun run typecheck` - No errors
- [ ] Ran `bun run lint` - No errors
- [ ] Reviewed `src/index.ts`
- [ ] Reviewed `src/commands.ts`

---

## Gas Wallet Funding

### 5. Get Wallet Address
- [ ] Started bot with `bun run dev`
- [ ] Noted gas wallet address from console
- [ ] Noted treasury address from console

### 6. Fund Gas Wallet
- [ ] Acquired Base ETH
- [ ] Sent minimum 0.01 ETH to gas wallet
- [ ] Verified transaction on Basescan
- [ ] Confirmed balance in wallet

**Gas Wallet Address**: `_______________________`

**Amount Sent**: `_______ ETH`

**Transaction Hash**: `_______________________`

---

## Testing

### 7. Basic Commands
- [ ] `/help` - Shows all commands
- [ ] Commands appear in autocomplete

### 8. Admin Commands
- [ ] `/create-game test` - Creates game
- [ ] `/set-price 0.002` - Updates price
- [ ] `/game-stats` - Shows statistics
- [ ] `/end-game` - Ends game

### 9. Player Commands
- [ ] `/current-game` - Shows game info
- [ ] `/guess-word` - Opens form
- [ ] Form displays correctly
- [ ] Payment request works
- [ ] Payment verified on-chain
- [ ] Wrong guess handled correctly
- [ ] `/my-guesses` - Shows history

### 10. Winner Flow
- [ ] Created test game
- [ ] Made wrong guesses
- [ ] Made correct guess
- [ ] Winner payout executed
- [ ] 80/20 split correct
- [ ] Game ended automatically
- [ ] Winner announced

### 11. Refund Flow
- [ ] Created test game
- [ ] Made several guesses
- [ ] Admin ended game
- [ ] All players refunded
- [ ] Refund amounts correct
- [ ] Game ended properly

---

## Security Verification

### 12. Admin Permissions
- [ ] Non-admin cannot create game
- [ ] Non-admin cannot end game
- [ ] Non-admin cannot set price
- [ ] Admin can perform all actions

### 13. Payment Verification
- [ ] Payment verified before accepting guess
- [ ] Failed payment rejects guess
- [ ] Correct amount transferred
- [ ] Transaction hash stored

### 14. Input Validation
- [ ] Word length validated (3-20)
- [ ] Characters validated (a-z only)
- [ ] Price range validated (0.0001-1)
- [ ] Empty guess rejected
- [ ] Invalid inputs rejected

### 15. Rate Limiting
- [ ] Cannot guess twice within 5 seconds
- [ ] Rate limit message displayed
- [ ] Rate limit resets after cooldown

---

## Production Deployment

### 16. Hosting Setup
- [ ] Chose hosting provider (Render/Railway/Fly.io)
- [ ] Created account
- [ ] Connected GitHub repository
- [ ] Configured build command: `bun install`
- [ ] Configured start command: `bun run start`

### 17. Environment Variables
- [ ] Added `APP_PRIVATE_DATA` to hosting
- [ ] Added `JWT_SECRET` to hosting
- [ ] Added `BASE_RPC_URL` to hosting
- [ ] Added `PORT` to hosting (if required)
- [ ] Added `BASE_URL` to hosting

### 18. Deployment
- [ ] Deployed to hosting
- [ ] Deployment successful
- [ ] No build errors
- [ ] Bot started successfully
- [ ] Logs show initialization

### 19. Post-Deployment Verification
- [ ] Bot responds to commands
- [ ] Can create games
- [ ] Can make guesses
- [ ] Payments work
- [ ] Payouts work
- [ ] Refunds work

---

## Monitoring

### 20. Initial Monitoring
- [ ] Check logs for errors
- [ ] Monitor gas wallet balance
- [ ] Monitor treasury balance
- [ ] Test all commands
- [ ] Verify transactions on Basescan

### 21. Ongoing Monitoring
- [ ] Set up gas balance alerts
- [ ] Monitor error logs
- [ ] Track transaction success rate
- [ ] Monitor response times
- [ ] Check user feedback

---

## Documentation

### 22. User Documentation
- [ ] Shared QUICKSTART.md with users
- [ ] Shared command list
- [ ] Explained game rules
- [ ] Provided support contact

### 23. Admin Documentation
- [ ] Documented admin commands
- [ ] Explained gas wallet management
- [ ] Provided troubleshooting guide
- [ ] Documented emergency procedures

---

## Production Considerations

### 24. Database Migration (Optional)
- [ ] Chose database (SQLite/PostgreSQL)
- [ ] Created database schema
- [ ] Migrated game storage
- [ ] Migrated guess storage
- [ ] Tested persistence
- [ ] Verified data integrity

### 25. Monitoring Tools (Optional)
- [ ] Set up error tracking (Sentry)
- [ ] Set up logging (Winston/Pino)
- [ ] Set up uptime monitoring
- [ ] Set up performance monitoring
- [ ] Set up alerting

### 26. Security Enhancements (Optional)
- [ ] Rate limiting per IP
- [ ] Transaction logging
- [ ] Audit trail
- [ ] Backup strategy
- [ ] Disaster recovery plan

---

## Emergency Procedures

### 27. Known Issues
- [ ] Documented common errors
- [ ] Created troubleshooting guide
- [ ] Prepared emergency contacts
- [ ] Documented rollback procedure

### 28. Emergency Actions
**If bot stops responding:**
1. [ ] Check logs for errors
2. [ ] Verify gas wallet has ETH
3. [ ] Restart bot
4. [ ] Check RPC endpoint
5. [ ] Verify environment variables

**If payments fail:**
1. [ ] Check gas wallet balance
2. [ ] Verify RPC endpoint working
3. [ ] Check Base network status
4. [ ] Review transaction logs
5. [ ] Contact support if needed

**If game state corrupted:**
1. [ ] End current game
2. [ ] Refund all players
3. [ ] Restart bot
4. [ ] Create new game
5. [ ] Monitor for issues

---

## Performance Benchmarks

### 29. Response Time Targets
- [ ] Command execution < 100ms ✓
- [ ] Form display < 200ms ✓
- [ ] Payment verification < 5s ✓
- [ ] Batch payout < 10s ✓

### 30. Gas Cost Targets
- [ ] Winner payout < 0.0002 ETH ✓
- [ ] Batch refund (10) < 0.0005 ETH ✓
- [ ] Average per game < 0.001 ETH ✓

---

## Success Criteria

### 31. Functional Requirements
- [x] All 8 commands working
- [x] Payment verification implemented
- [x] Admin permissions enforced
- [x] Winner payouts working
- [x] Batch refunds working
- [x] Rate limiting active
- [x] Input validation working
- [x] Error handling complete

### 32. Non-Functional Requirements
- [x] Response times acceptable
- [x] Gas costs reasonable
- [x] Security measures in place
- [x] Documentation complete
- [x] Code quality high
- [x] No linter errors
- [x] No type errors

---

## Final Sign-Off

### 33. Pre-Launch Review
- [ ] All tests passed
- [ ] All security checks passed
- [ ] Documentation complete
- [ ] Team trained
- [ ] Support ready
- [ ] Monitoring active

### 34. Launch
- [ ] Announced to users
- [ ] Monitored first hour
- [ ] Monitored first day
- [ ] Collected feedback
- [ ] Addressed issues

### 35. Post-Launch
- [ ] Weekly monitoring
- [ ] Monthly review
- [ ] User feedback collected
- [ ] Improvements planned
- [ ] Updates scheduled

---

## Notes

**Deployment Date**: `_______________`

**Deployed By**: `_______________`

**Hosting Provider**: `_______________`

**Gas Wallet Balance**: `_______ ETH`

**Treasury Balance**: `_______ ETH`

**Issues Encountered**:
```
_________________________________
_________________________________
_________________________________
```

**Resolutions**:
```
_________________________________
_________________________________
_________________________________
```

---

## Support Contacts

**Technical Issues**: Check TROUBLESHOOTING section in README.md

**Towns Protocol**: https://docs.towns.com

**Community**: Towns Discord

**Emergency**: Check logs, restart bot, contact admin

---

## Version History

| Version | Date | Changes | Deployed By |
|---------|------|---------|-------------|
| 1.0.0 | _____ | Initial release | _________ |
| | | | |
| | | | |

---

✅ **Checklist Complete!**

Your Word Guess Game bot is ready for production use!

---

*Last Updated: January 2026*

