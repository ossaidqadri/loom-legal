# Cloudstore Watcher Pooling Bug Report

## Summary

A critical bug was discovered where data from different collections was being mixed due to server-side watcher pooling in the Cloudstore library. Specifically, newly created chat items were appearing in the documents list, despite being correctly inserted into the "chats" collection.

## Environment

- Cloudstore Version: 1.0.0 (cloudstore-release)
- Client: Loom Legal UI (Next.js 16 / React 19)
- Database: cloudstore-demo-lexa
- Server URI: https://client5.otherdev.com

## Issue Description

### Symptoms

1. When creating a new chat via `cloudStore.collection("chats").insert(...)`, the chat item immediately appeared in the documents list
2. WebSocket connections confirmed data was being sent to correct collection endpoints
3. The issue occurred immediately upon insertion, not after page refresh
4. Clearing IndexedDB cache temporarily resolved the issue until new watchers were established

### Root Cause Analysis

The Cloudstore library implements server-side watcher pooling to optimize real-time subscriptions. The pooling mechanism appears to cache watchers based on query signature rather than the combination of collection name + query signature.

Two collections had identical query structures:

**Documents Watcher Query:**
```javascript
cloudStore.query
  .orderBy("updatedAt", "DESCENDING")
  .where("owner", "EQUAL", userId)
```

**Chats Watcher Query:**
```javascript
cloudStore.query
  .orderBy("updatedAt", "DESCENDING")
  .where("owner", "EQUAL", userId)
```

Because both queries had identical structures (same orderBy field, same where clause pattern), the server-side pooling mechanism was treating them as the same watcher. This caused:

1. Both watchers to receive the same pooled data stream
2. Insert operations on one collection to trigger updates on both watchers
3. Data corruption in the client-side state

### Evidence

1. WebSocket traffic showed correct collection endpoints being called for inserts
2. The bug manifested immediately (real-time), not on refresh
3. Only collections with identical query structures exhibited the issue
4. Collections with unique query structures (e.g., folders with `orderBy("timestamp.updatedAt")`) worked correctly

## Workaround Implemented

Added unique `.limit()` values to each collection query to differentiate their signatures:

```javascript
// Documents - limit 1000
const query = cloudStore.query
  .orderBy("updatedAt", "DESCENDING")
  .where("owner", "EQUAL", userId)
  .limit(1000);

// Folders - limit 999
const query = cloudStore.query
  .orderBy("timestamp.updatedAt", "DESCENDING")
  .where("permissions.owner", "EQUAL", userId)
  .limit(999);

// Chats - limit 998
const query = cloudStore.query
  .orderBy("updatedAt", "DESCENDING")
  .where("owner", "EQUAL", userId)
  .limit(998);

// Comments - limit 997
const query = cloudStore.query
  .orderBy("timestamp.createdAt", "DESCENDING")
  .limit(997);

// Analyses - limit 996
const query = cloudStore.query
  .orderBy("createdAt", "DESCENDING")
  .where("owner", "EQUAL", userId)
  .limit(996);

// SharedWithMe - limit 995
const query = cloudStore.query
  .where("sharing.isShared", "EQUAL", true)
  .orderBy("updatedAt", "DESCENDING")
  .limit(995);
```

This forces each watcher to have a unique query signature, preventing the pooling mechanism from incorrectly grouping them.

## Recommended Fix for Cloudstore Library

The watcher pooling cache key should include the collection name as part of the signature. Current behavior suggests the cache key is computed solely from query parameters:

**Current (Problematic):**
```
cacheKey = hash(query.orderBy + query.where + query.limit + ...)
```

**Recommended:**
```
cacheKey = hash(collectionName + query.orderBy + query.where + query.limit + ...)
```

This ensures that identical queries on different collections are never pooled together.

## Files Affected

- `web/src/state/collections.ts` - All watcher initialization functions modified

## Testing

After implementing the workaround:
1. Create new chat - should only appear in chats list
2. Create new document - should only appear in documents list
3. Verify no cross-contamination between any collections
4. Test with fresh IndexedDB cache (clear browser storage)

## Date

2025-11-21

## Severity

High - Data integrity issue causing incorrect data display across collections

## Status

Workaround implemented. Awaiting permanent fix in Cloudstore library.
