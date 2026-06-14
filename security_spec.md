# Data Security Specifications & Zero-Trust Verification

## 1. Data Invariants
- Private user profile details in `/users/{userId}/private/info` can ONLY be read or written by the authenticated user whose `uid` equals the `{userId}` URI parameter.
- Public user profile statistics in `/users/{userId}/public/stats` can only be read by signed-in users, but can ONLY be written by the authenticated user whose `uid` matches the `{userId}`.
- Sadhana daily habit documents in `/users/{userId}/sadhana/{sadhanaId}` can only be read or written by the owner of the workspace (`userId` matched).
- Japa history logs in `/users/{userId}/japaHistory/{logId}` can only be read or written by the owner (`userId` matched).
- Modifying security fields or setting custom/non-verified roles is not permitted. 

## 2. The "Dirty Dozen" Malicious Payloads (Vulnerability Spec)
Below are 12 payload requests designed to bypass our security constraints and verified to return `PERMISSION_DENIED`:

### P1: Spoofing User profile to write PII of another user
- **Action**: Write to `/users/victimUser_123/private/info`
- **Request Auth**: `{ uid: "attacker_666", token: { email: "attacker@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED`

### P2: Spoofing User profile to read PII of another user
- **Action**: Read `/users/victimUser_123/private/info`
- **Request Auth**: `{ uid: "attacker_666", token: { email: "attacker@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED`

### P3: Forbidding Unverified Email Addresses from creating accounts
- **Action**: Create `/users/newb_456/private/info`
- **Request Auth**: `{ uid: "newb_456", token: { email: "fake@gmail.com", email_verified: false } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Strictly require `email_verified == true`)

### P4: Attacker writes massive junk string as document ID (ID Poisoning Guard)
- **Action**: Create `/users/victimUser_123/sadhana/LOOOONG_1024_BYTE_POISON_JUNK_ID_STRING`
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "victim@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Document ID length fails validation check)

### P5: Attacker attempts to modify stats of someone else
- **Action**: Write to `/users/victimUser_123/public/stats`
- **Request Auth**: `{ uid: "attacker_666", token: { email: "attacker@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED`

### P6: Client submits unverified timestamp for sadhana synchronization
- **Action**: Create `/users/victimUser_123/sadhana/sadhana-1` with payload: `{ id: "sadhana-1", name: "Dhyana", category: "Dhyana", progress: 5, target: 10, unit: "minutes", completed: false, userId: "victimUser_123", updatedAt: "2010-01-01T00:00:00.000Z" }`
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "victim@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Must use `request.time` server timestamp)

### P7: Attacker attempts to forge the userId field within a Sadhana Item
- **Action**: Create `/users/victimUser_123/sadhana/s_1` with payload: `{ id: "s_1", name: "Japa", category: "Japa", progress: 0, target: 10, unit: "beads", completed: false, userId: "attacker_666" }`
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "victim@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Data field `userId` must strictly equal `request.auth.uid`)

### P8: Attacker attempts to alter the category field to a non-existent category enum
- **Action**: Create `/users/victimUser_123/sadhana/s_1` with payload: `{ id: "s_1", name: "Hacking", category: "DestroyWorld", progress: 0, target: 10, unit: "clicks", completed: false, userId: "victimUser_123" }`
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "victim@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Category enum violates type constraints)

### P9: Shadow update injecting "ghost" parameters to bypass points calculation
- **Action**: Update `/users/victimUser_123/public/stats` with payload: `{ streakCount: 5, totalPoints: 1000000, completedMalas: 200, currentBeads: 0, userId: "victimUser_123", hackingPoints: 500000 }`
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "victim@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED` (Strict schema and `affectedKeys` mismatch)

### P10: Attacker tries to read all SADHANA history of another user without matching their UID
- **Action**: List `/users/victimUser_123/sadhana`
- **Request Auth**: `{ uid: "attacker_666", token: { email: "attacker@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED`

### P11: Write PII details with an invalid schema (Missing email_verified validation)
- **Action**: Create `/users/victimUser_123/private/info` with payload: `{ email: "attacker@gmail.com" }` without verified email
- **Request Auth**: `{ uid: "victimUser_123", token: { email: "attacker@gmail.com", email_verified: false } }`
- **Expected Outcome**: `PERMISSION_DENIED`

### P12: Attempting custom claims escalation
- **Action**: Inject custom admin parameters in public user profile details
- **Request Auth**: `{ uid: "attacker_666", token: { email: "attacker@gmail.com", email_verified: true } }`
- **Expected Outcome**: `PERMISSION_DENIED`
